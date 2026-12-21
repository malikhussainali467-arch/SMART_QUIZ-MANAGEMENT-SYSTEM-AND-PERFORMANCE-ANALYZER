import { createHash, randomUUID } from 'node:crypto';
import { UniqueConstraintError } from 'sequelize';
import { ChatTurn } from '../models/ChatTurn.js';
import { Quiz } from '../models/Quiz.js';
import { Subject } from '../models/Subject.js';
import { Attempt } from '../models/Attempt.js';
import { chatReply } from '../services/edunexChat.js';
import { asyncHandler, HttpError } from '../utils/helpers.js';

function ownerOf(req) {
  if (req.user) return 'user:' + req.user.id;
  const key = req.body?.guestKey;
  if (!key) return null;
  if (typeof key !== 'string' || !/^[0-9a-f]{64}$/.test(key)) throw new HttpError(400, 'Invalid chat session.');
  return 'guest:' + createHash('sha256').update(key).digest('hex');
}
const recent = (owner) => ChatTurn.findOne({ where: { owner }, order: [['id', 'DESC']] });

export const chatHistory = asyncHandler(async (req, res) => {
  const owner = ownerOf(req);
  const turns = owner ? await ChatTurn.findAll({
    where: { owner }, attributes: ['question', 'reply'], order: [['id', 'DESC']], limit: 50,
  }) : [];
  res.json({ turns: turns.reverse() });
});

async function resolveReply(question, previous, user) {
  const answer = chatReply(question, previous, user?.role);
  if (answer.lookup === 'catalog') {
    const quizzes = await Quiz.findAll({ where: { isPublished: true }, attributes: ['title'], order: [['title', 'ASC']] });
    answer.reply = quizzes.length ? 'Published quizzes: ' + quizzes.map(q => q.title).join('; ') + '. Open Quizzes to choose one.' : 'There are no published quizzes yet. A teacher can publish one from Quizzes.';
  } else if (answer.lookup === 'subjectsList') {
    const subjects = await Subject.findAll({ attributes: ['name'], order: [['name', 'ASC']] });
    answer.reply = subjects.length ? 'The subjects in this installation are ' + subjects.map(s => s.name).join('; ') + '.' : 'There are no subjects yet. A teacher can add one under Subjects & topics.';
  } else if (answer.lookup === 'lastScore' && user) {
    const attempt = await Attempt.findOne({ user: user.id, status: 'submitted' }).sort({ submittedAt: -1 });
    answer.reply = attempt ? `Your latest submitted quiz was ${attempt.title}. You earned ${attempt.score}/${attempt.totalMarks} marks (${attempt.percentage}%). Open History for the answer review.` : 'Your account has no submitted attempts yet. Complete a published quiz to see your first score.';
  }
  return answer;
}

export const replyToFaq = asyncHandler(async (req, res) => {
  const { message, requestId = randomUUID(), topic } = req.body || {};
  if (typeof message !== 'string' || !message.trim() || message.length > 400) throw new HttpError(400, 'Enter a question of 1 to 400 characters.');
  if (typeof requestId !== 'string' || !/^[\w-]{1,80}$/.test(requestId)) throw new HttpError(400, 'Invalid message ID.');
  const session = ownerOf(req);
  const owner = session || 'anonymous:' + randomUUID();
  const question = message.trim();
  const where = { owner, requestId };
  let turn = await ChatTurn.findOne({ where });
  if (!turn) {
    const last = session && await recent(owner);
    const answer = await resolveReply(question, last ? last.topic : topic, req.user);
    try {
      turn = await ChatTurn.create({ ...where, question, reply: answer.reply, topic: answer.topic });
    } catch (error) {
      if (!(error instanceof UniqueConstraintError)) throw error;
      turn = await ChatTurn.findOne({ where });
    }
  }
  if (turn.question !== question) throw new HttpError(409, 'This message ID was already used.');
  res.json({ author: 'EDUNEX', reply: turn.reply, topic: turn.topic });
});
