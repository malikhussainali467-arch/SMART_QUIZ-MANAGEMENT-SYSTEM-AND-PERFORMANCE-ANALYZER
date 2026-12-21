import assert from 'node:assert/strict';
import test from 'node:test';
import { chatReply } from '../src/services/edunexChat.js';

const cases = {
  overview: 'What is EDUNEX?', signup: 'How do I create a teacher account?',
  login: 'I cannot sign in', password: 'What are the password rules?',
  reset: 'I forgot my password', demo: 'Do you have demo credentials?',
  logout: 'How do I switch accounts?', dashboard: 'Where is my student dashboard?',
  browse: 'How do I browse quizzes?', missing: 'Why is my quiz not showing?',
  start: 'I want to take a quiz', time: 'Is there a time limit for quizzes?',
  resume: 'What if I refresh the page?', flag: 'Can I bookmark a question?',
  navigation: 'Can I change my answer?', keys: 'Which keyboard shortcuts can I use?',
  blocked: 'Why can’t I submit my quiz?', submit: 'How do I turn in my quiz?',
  retake: 'Can I try the quiz again?', grading: 'Do I get negative marks for a wrong answer?',
  pass: 'What is the pass percentage?', history: 'Where can I see my results?',
  review: 'When can I see the correct answers?', teacher: 'What can teachers do?',
  subject: 'How do I edit a subject?', topic: 'How can I add a topic?',
  deleteTopic: 'Can I remove a topic?', bank: 'How do I filter questions?',
  question: 'How do I create a multiple choice question?', options: 'How many options are available?',
  build: 'Can you help me create a quiz?', publish: 'How can I hide a quiz?',
  deleteQuiz: 'Can I remove a quiz?', classroom: 'Who is taking the quiz?',
  analytics: 'What is the pass rate?', socket: 'How do real time updates work?',
  running: 'How do I install EDUNEX?', data: 'Where is data stored?',
  contact: 'How do I report a bug?', help: 'What can you help me with?',
};
for (const [id, question] of Object.entries(cases)) {
  test(id, () => {
    const first = chatReply(question);
    assert.equal(first.topic, id);
    assert.equal(first.author, 'EDUNEX');
    const next = chatReply('Tell me more', first.topic);
    assert.equal(next.topic, id);
    assert.notEqual(next.reply, first.reply);
  });
}
test('scope, subject changes and short follow-ups', () => {
  for (const q of ['Who won the football match?', 'How do I start a car?', 'What is the weather?', 'Where is my pizza?', 'Can I publish a novel?']) {
    assert.match(chatReply(q, 'start').reply, /rephrase/);
  }
  assert.equal(chatReply('Can I retake it?', 'start').topic, 'retake');
  assert.equal(chatReply('How do I publish it?', 'build').topic, 'publish');
  assert.equal(chatReply('Where are my results?', 'signup').topic, 'history');
  assert.match(chatReply('More?', '__proto__').reply, /Which part/);
  assert.equal(chatReply('Hi!').author, 'EDUNEX');
  assert.match(chatReply('thanks', 'start').reply, /welcome/);
});
test('reported preparation prompts, role ambiguity and other local answers', () => {
  assert.match(chatReply('preparing quiz').reply, /Review.*topics/);
  assert.equal(chatReply('how can i prepare for a quiz').topic, 'prepare');
  assert.equal(chatReply('preparing quiz', null, 'teacher').topic, 'build');
  assert.equal(chatReply('Prepare a quiz for my students').topic, 'build');
  assert.equal(chatReply('Tell me more', 'prepare').topic, 'prepare');
  assert.equal(chatReply('Which quizzes can I take today?').topic, 'catalog');
  assert.equal(chatReply('What subjects are available?').topic, 'subjectsList');
  assert.equal(chatReply('What was my last score?').topic, 'lastScore');
  assert.match(chatReply('What is 20% of 75?').reply, /15/);
  assert.match(chatReply('Calculate 6 times 7').reply, /42/);
  assert.match(chatReply('What is a queue?').reply, /earliest/);
});
