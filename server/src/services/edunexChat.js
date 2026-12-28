// Each entry contains example phrases, a concise answer and one follow-up.
const topics = {
  prepare: ['prepare for quiz|quiz preparation|study for a quiz|study tips|preparing quiz|practice for exam|revise for a test', 'Before starting, open Quizzes and check the subject, question count and pass mark. Review that subject’s topics, then try explaining each one without looking at your notes. Use History to revisit questions you missed on earlier attempts.', 'For a short study session, spend five minutes listing key ideas, ten minutes practising the hardest topic and five minutes reviewing mistakes. Then open Quizzes and select Start quiz or Retake.'],
  improve: ['improve score|do better next time|failed my quiz|keep getting answers wrong', 'Open your last attempt in History. For each missed question, explain why your choice was wrong and why the correct one fits. Practise the weakest topic before retaking the quiz.', 'Compare the two answer reviews. Look for errors that repeat in the same topic, even if your overall percentage improves.'],
  catalog: ['list published quizzes|what quizzes are available|show quiz titles', 'Open Quizzes to browse published titles.', 'Use the subject filter or search by title.'],
  subjectsList: ['list subjects|which subjects are available|what subjects do you have', 'Open Subjects & topics to browse subjects.', 'In the student Quizzes screen, select a subject to filter published quizzes.'],
  lastScore: ['my latest score|what was my last score|what did i get on my last quiz', 'Sign in with your student account and ask for your latest score. I can then check your submitted attempts.', 'You can also open History to compare earlier attempts.'],
  mcq: ['what is an mcq|define multiple choice|what does mcq mean', 'MCQ means multiple-choice question. In EDUNEX you pick one option, and the server compares it with the correct option when you submit.', 'For example, a question might ask which number is even and offer 3, 4 and 7. You would select 4.'],
  stack: ['what is a stack|explain stacks|define stack', 'A stack removes the most recently added item first. Think of stacking plates: the last plate you put on top is the first one you lift off.', 'Push adds an item to the top. Pop removes the top item.'],
  queue: ['what is a queue|define queue|explain queues', 'A queue removes the earliest added item first, like people waiting in line.', 'Enqueue adds an item at the back. Dequeue removes the item at the front.'],
  sql: ['what is sql|explain sql|what does sql stand for', 'SQL stands for Structured Query Language. It lets you read and update data in relational databases.', 'For example, SELECT title FROM quizzes reads the title column from the quizzes table.'],
  array: ['explain arrays|what is an array|define array', 'An array is an ordered collection whose elements can be accessed by index. For example, the first element of [5, 8, 12] has index 0 in JavaScript.', 'Reading a known index in a conventional array takes constant time.'],
  network: ['what is a computer network|define network|explain computer networks', 'A computer network connects devices so they can exchange data. In EDUNEX, a browser sends requests to a server and receives quiz data in response.', 'When browser and server are on the same laptop, localhost refers to that laptop.'],
  chatStorage: ['where are chat messages saved|is chat history saved|where are my questions and replies stored', 'EDUNEX saves each question and its reply together in the chat_turns table in its SQLite database. Opening chat restores the most recent 50 exchanges for your account or guest session.', 'Signed-in history follows your account. Guest history uses a private key kept in this browser tab’s session storage.'],
  overview: ['what is edunex|what is this website|what does edunex do|about edunex', 'EDUNEX is a quiz management system. Students take quizzes and review results. Teachers build quizzes and monitor attempts.', 'To explore it, open the login screen and choose Try as student or Try as teacher.'],
  help: ['help|help me|what can you do|what can i ask|what can you help with', 'I can guide you through accounts, taking quizzes, results, the question bank, teacher reports and running EDUNEX. What are you trying to do?', 'For example, ask “Why can’t I submit?”, “Can I retake a quiz?” or “How do I create a question?”'],
  signup: ['sign up|register|create account|register as teacher|register as student|create teacher account|create student account', 'Open Sign Up, choose your role, then enter your first name, last name, @gmail.com address and a new EDUNEX password. Confirm the password and submit the form.', 'Choose the teacher role to manage content or the student role to take quizzes. The password checklist updates as you type.'],
  password: ['password requirements|password rules|why is my password rejected|choose password|how long password|weak password', 'Use at least 12 characters, with uppercase and lowercase letters and a special character. Enter the same password in both fields.', 'The eye button lets you check what you entered before submitting.'],
  reset: ['forgot password|forgot my edunex password|forgotten password|reset password|recover account|change password', 'EDUNEX has no self-service password reset screen. Use Contact us to ask the person managing your installation for help.', 'Include your account email and a description of the problem. Keep your password out of the message.'],
  login: ['login|sign in|log in|cannot login|cannot sign in|invalid credentials|wrong password', 'Open Log in and enter your account email and password. If login fails, check the spelling of the email and the capitalization of the password.', 'For a classroom demonstration, the login page also has Try as student and Try as teacher buttons.'],
  demo: ['demo|demo account|demo credentials|try as teacher|try as student|demo password|demo login', 'On the login page, choose Try as student or Try as teacher. EDUNEX signs you in to that demonstration account.', 'For a two-person demo on one laptop, use a regular window for one role and a private window for the other.'],
  logout: ['logout|log out|sign out|switch accounts|switch role', 'Open the sidebar and select Log out. You can then sign in to another account.', 'On a small screen, use the menu button to open the sidebar first.'],
  dashboard: ['dashboard|student dashboard|my progress|track performance', 'Your student Dashboard shows your average score, quizzes finished, quizzes passed and recent results.', 'Look under Continue where you left off for unfinished work. History lists completed attempts.'],
  browse: ['find quizzes|browse quiz|available quizzes|search quizzes|filter quizzes', 'Open Quizzes from the student sidebar. Search by quiz title or choose a subject to narrow the list.', 'Each quiz card shows its question count and pass percentage.'],
  start: ['start quiz|take quiz|begin quiz|start test|join quiz', 'Open Quizzes, choose a published quiz and press Start quiz, then Begin now.', 'A quiz you have already completed offers Retake. An unfinished attempt offers Resume.'],
  missing: ['quiz missing|cannot find quiz|cannot see quiz|quiz not showing|quiz unavailable|no quizzes found', 'Clear the quiz search and select All subjects. If the quiz is still missing, ask the teacher whether it is published.', 'A teacher can check the Published switch beside the quiz in the teacher’s Quizzes screen.'],
  time: ['time limit|quiz timed|is there a time limit for quizzes|timer|timed quiz|quiz duration|how long quiz|how much time|run out of time', 'EDUNEX quizzes are untimed. You can revisit questions before you submit.', 'Use Flag for later on a difficult question, then return through the question navigator.'],
  resume: ['resume|resume quiz|save progress|save answers automatically|leave quiz and come back|continue unfinished quiz|refresh page|close browser|lost answers|switch devices|are answers saved', 'Open the same quiz and choose Resume. EDUNEX stores the unfinished attempt on the server and saves selected answers in the browser.', 'Use the same browser profile on the same device. Clearing browser storage can remove locally saved selections and flags.'],
  flag: ['flag|flag for later|mark question for review|bookmark question|unflag question', 'In the quiz player, choose Flag for later. Use the question navigator to return to the flagged question.', 'Press Flagged again to remove the flag. Flagging a question still leaves you free to change its answer.'],
  navigation: ['skip question|next question|previous question|go back|change answer|jump to question', 'Use Next, Previous or a numbered button to move between questions. Select a different option to change your answer before submission.', 'You can skip a question temporarily, but every question needs an answer before submission.'],
  keys: ['keyboard|keyboard shortcuts|arrow keys|use keyboard|shortcut keys', 'In the quiz player, press a letter A–F or a number 1–6 for an available option. Left and right arrow keys move between questions.', 'Keyboard answer shortcuts pause while the chat dialog is open.'],
  blocked: ['cannot submit|submit button not working|why cannot submit quiz|unanswered questions|incomplete quiz|submit disabled|finish quiz incomplete', 'Every question needs an answer. Open the submission prompt and choose Go to question to jump to the first unanswered item.', 'Answer the remaining items, then choose Submit quiz and confirm with Submit now.'],
  submit: ['submit|submit quiz|finish quiz|send answers|turn in quiz', 'After answering every question, choose Submit quiz or Finish quiz, then Submit now to confirm.', 'The server grades your choices and opens your result. To make another attempt, return to Quizzes and choose Retake.'],
  retake: ['retake|retake quiz|try quiz again|repeat test|how many attempts|attempt limit|take quiz twice', 'You can retake a published quiz as often as you like. Open Quizzes, choose Retake and then Begin now.', 'Each submitted attempt has its own result in History.'],
  grading: ['grading|how graded|how is my score calculated|negative marking|negative marks wrong answer|partial credit|wrong answer marks|how are marks calculated', 'A correct option earns the question’s full marks. An incorrect option earns zero. Your percentage is earned marks divided by available marks, multiplied by 100.', 'Questions can have different mark values, so two correct answers need not be worth the same number of marks.'],
  pass: ['pass mark|passing score|pass percentage|how do i pass|passing grade', 'The teacher sets a pass percentage for each quiz. You pass when your percentage reaches or exceeds that value.', 'Students can see the pass percentage on the quiz card before starting. Teachers can edit it in the quiz form.'],
  history: ['results|see quiz results|find my results|my marks|my score|where are my results|history|past attempts|previous results|what did i score', 'Open History in the student sidebar and select a completed attempt to see your marks and percentage.', 'Your Dashboard also shows recent results. The full answer review is inside each result.'],
  review: ['correct answers|answer review|see mistakes|review wrong answers|answer explanations|why was my answer wrong', 'Open a completed attempt from History, then scroll to Answer review to compare your choice with the correct option.', 'An explanation appears when the teacher has added one to the question.'],
  teacher: ['teacher tools|teacher dashboard|what can teachers do|teacher features', 'The teacher sidebar has Subjects & topics, Question bank and Quizzes. Start with a subject and topic, add questions, then build a quiz.', 'Once students start a published quiz, open Live classroom & results beside it to monitor attempts.'],
  subject: ['add subject|create subject|edit subject|manage subjects|subject color', 'Open Subjects & topics as a teacher. Add a subject or use the edit icon on an existing subject to change its name, description or colour.', 'Each subject groups related topics. Use Add a topic on the subject card to organize your questions.'],
  topic: ['add topic|create topic|organize topics|what is topic', 'Open Subjects & topics, find the subject card, enter the topic name in Add a topic and use the adjacent add button.', 'When creating a question, choose its topic from the list grouped by subject.'],
  deleteTopic: ['delete topic|delete subject|remove subject|remove topic', 'In Subjects & topics, use the delete control beside the topic or subject. Move or remove its questions first if EDUNEX blocks deletion.', 'Use the Question bank filters to find questions assigned to that subject or topic.'],
  bank: ['question bank|find question|filter questions|search question bank|difficulty filter', 'Open Question bank as a teacher. Search by question text or filter by subject, topic and difficulty.', 'Select a subject first to enable the topic filter.'],
  question: ['create question|add question|edit question|make mcq|create multiple choice question', 'In Question bank, add a question or edit an existing one. Choose its topic, difficulty and marks, enter the question and options, select the correct option and save.', 'You can also add an explanation that students see after submission.'],
  options: ['answer options|how many options|number of choices|add option|remove option|multiple correct answers|question types', 'EDUNEX uses single-answer multiple-choice questions. The question editor supports two to six options, with one marked correct.', 'Use the radio button beside the correct option. The add and remove controls change the number of choices.'],
  build: ['create quiz|build quiz|make quiz|new quiz|edit quiz|add questions to quiz', 'Open Quizzes as a teacher and choose New quiz, or select the edit icon for an existing quiz. Set the title, subject and pass mark, choose questions and save.', 'The question picker lets you filter by question or topic. Enable Published when students should see the quiz.'],
  publish: ['publish|publish quiz|unpublish quiz|hide quiz|make quiz visible|quiz draft', 'In the teacher’s Quizzes list, use the Published switch. Turn it on to make the quiz available to students or off to hide it.', 'You can also set Published while creating or editing the quiz.'],
  deleteQuiz: ['delete quiz|remove quiz|what happens if i delete a quiz', 'Use the delete icon beside the quiz in the teacher’s Quizzes screen and confirm. Students keep their past results.', 'If you only want to hide the quiz from students, turn off Published instead.'],
  classroom: ['live classroom|monitor students|watch attempts|who is taking quiz|in progress|live results|classroom monitor', 'Open Quizzes as a teacher and choose Live classroom & results. In progress lists unfinished attempts. A submission moves the attempt into the graded table automatically.', 'An unfinished attempt can stay listed after the student closes the browser. The list shows attempt status, not physical attendance.'],
  analytics: ['quiz report|analytics|average score|pass rate|highest score|teacher results', 'Open Live classroom & results beside a quiz. Its report shows submitted attempts, average percentage, pass rate and highest score.', 'Choose Open on a submitted row to inspect that student’s result.'],
  socket: ['client server|socket|real time updates|how live updates work|how does the architecture work', 'The student browser sends quiz requests to the Node server. The server saves attempts in SQLite and sends Socket.IO events to teacher browsers, which refresh their report.', 'To demonstrate it, keep a teacher report open while a student starts and submits the same quiz in a second browser session.'],
  running: ['run project|start server|install edunex|npm install|npm run dev|localhost|run on laptop', 'Extract the project, open its folder in a terminal with Node.js 24 LTS installed, run npm install, then npm run dev. Open http://localhost:5000.', 'The initial install needs internet access. After installation, the application and chatbot run on the local server.'],
  data: ['database|sqlite|where is data stored|data persistence|where are results saved', 'EDUNEX keeps accounts, quizzes and submitted attempts in data/quiz.sqlite. They survive an ordinary server restart.', 'Unsubmitted selections and flags are stored separately in the browser profile used for that attempt.'],
  contact: ['contact|contact support|send feedback|report problem|report bug|contact us', 'Open Contact us, enter your contact details, choose a subject, describe the issue and submit the form.', 'The message must contain 10 to 1,000 characters. Include the screen name and what happened so the team can understand the issue.'],
};

const stop = new Set('a an the i my me we our you your is are was were be been it this that some of to in for on with at as do does did can could would should how what where when why which please kindly tell show about edunex and from there any out want like need see view access get if also still really possible use using would just'.split(' '));
const synonyms = {
  quizzes: 'quiz', tests: 'quiz', test: 'quiz', exam: 'quiz', exams: 'quiz', quizz: 'quiz',
  students: 'student', teachers: 'teacher', instructor: 'teacher', questions: 'question', answers: 'answer',
  scores: 'score', grades: 'score', marks: 'mark', results: 'result', attempts: 'attempt', options: 'option',
  subjects: 'subject', topics: 'topic', accounts: 'account', creating: 'create', submiting: 'submit',
  submitting: 'submit', taking: 'take', restarting: 'restart',
  cant: 'cannot', unable: 'cannot', not: 'cannot', forgotten: 'forgot', signin: 'login', signup: 'register',
  registering: 'register', passwd: 'password', pasword: 'password',
  losing: 'lost', changing: 'change', published: 'publish', bookmarking: 'bookmark', bookmarks: 'bookmark',
};
function normalize(text) {
  return text.toLowerCase().replace(/[’']/g, '').replace(/\bcan\s+not\b/g, 'cannot')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
function keywords(text) {
  return new Set(normalize(text).split(' ').filter(word => word && !stop.has(word)).map(word => synonyms[word] || word));
}
const examples = Object.entries(topics).flatMap(([id, [phrases]]) =>
  phrases.split('|').map(phrase => ({ id, phrase, words: keywords(phrase) }))
);
function matchIntent(text) {
  // Prefer a full phrase, then compare meaningful words in either order.
  const exact = examples.find(ex => ex.phrase === text);
  if (exact) return exact.id;
  const words = keywords(text);
  const scores = new Map();
  for (const example of examples) {
    const overlap = [...words].filter(word => example.words.has(word)).length;
    if (!overlap || (overlap === 1 && words.size > 1)) continue;
    // A specific two-word phrase inside a longer question is stronger evidence
    // than its proportion of the total sentence (e.g. "keyboard shortcuts").
    if (example.words.size >= 2 && example.phrase.includes(' ') &&
        (' ' + text + ' ').includes(' ' + example.phrase + ' ')) {
      scores.set(example.id, Math.max(scores.get(example.id) || 0, 0.84 + Math.min(example.words.size, 5) * 0.02));
    }
    const coverage = overlap / words.size;
    const score = 2 * overlap / (words.size + example.words.size);
    if (coverage < 0.65 || score < 0.73) continue;
    scores.set(example.id, Math.max(scores.get(example.id) || 0, score));
  }
  const ranked = [...scores].sort((a, b) => b[1] - a[1]);
  if (!ranked.length || (ranked[1] && ranked[0][1] - ranked[1][1] < 0.04)) return null;
  return ranked[0][0];
}
function calculate(message) {
  const query = message.toLowerCase().trim().replace(/^(?:what is|what's|calculate|work out)\s+/, '').replace(/[?!.]+$/, '');
  const percent = query.match(/^(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)$/);
  if (percent) return percent[1] + '% of ' + percent[2] + ' is ' + Number((Number(percent[1]) * Number(percent[2]) / 100).toFixed(8)) + '.';
  const parts = query.match(/^(-?\d+(?:\.\d+)?)\s*([+*/×÷-]|plus|minus|times|divided by)\s*(-?\d+(?:\.\d+)?)$/);
  if (!parts) return null;
  const [, left, op, right] = parts;
  const a = Number(left), b = Number(right);
  const divide = ['/', '÷', 'divided by'].includes(op);
  if (divide && b === 0) return 'Division by zero is undefined.';
  const value = divide ? a / b : ['+', 'plus'].includes(op) ? a + b : ['-', 'minus'].includes(op) ? a - b : a * b;
  return left + ' ' + op + ' ' + right + ' = ' + Number(value.toFixed(8)) + '.';
}
const followup = /^(?:please )?(?:tell me more|more(?: details)?|explain(?: more)?|and then|then what|what next|how so|how|why|what about that)(?: please)?$/;
const fallback = 'I don’t have a reliable answer to that question. Could you rephrase it or name the EDUNEX screen you’re using? You can also use Contact us for help.';
export function chatReply(message, previous, role) {
  const text = normalize(message);
  const current = Object.hasOwn(topics, previous) ? previous : null;
  const answer = (reply, topic = null) => ({ author: 'EDUNEX', reply, topic });
  if (/^(hi|hello|hey|salam|assalamu alaikum|good morning|good evening)( edunex)?$/.test(text))
    return answer('Hello! What would you like to do in EDUNEX?', current);
  if (/^(thanks|thank you|thank you so much|thank you edunex|ok thanks)$/.test(text))
    return answer('You’re welcome. Feel free to ask another EDUNEX question.', current);
  if (/^(bye|goodbye)$/.test(text)) return answer('Goodbye, and good luck with your quizzes!');
  if (followup.test(text)) return current ? answer(topics[current][2], current) : answer('Which part of EDUNEX would you like more detail about?');
  const query = text.replace(/^(?:hi|hello|hey) (?:edunex )?/, '');
  // Resolve short references only when the preceding subject makes them clear.
  const previousQuiz = ['start', 'submit', 'resume', 'retake', 'time', 'navigation'].includes(current);
  const previousTeacherQuiz = ['build', 'publish', 'deleteQuiz'].includes(current);
  const expanded = (previousQuiz || previousTeacherQuiz) ? query.replace(/\b(it|that one)\b/g, 'quiz') : query;
  const calculation = calculate(message);
  if (calculation) return answer(calculation);

  const quizWords = /\b(quiz(?:zes)?|tests?|exams?)\b/;
  const preparing = /\b(prepar(?:e|ing|ation)|study(?:ing)?|revis(?:e|ing|ion)|practi[cs](?:e|ing))\b/;
  if (quizWords.test(query) && preparing.test(query)) {
    const student = /\b(for (?:a |an |the |my )?(?:quiz|test|exam)|student studying|study|studying|revise|practice)\b/.test(query);
    const creating = /\b(for (?:my |the )?(?:students|class)|as a teacher|to publish|for pupils)\b/.test(query);
    if (creating || (role === 'teacher' && !student)) return answer(topics.build[1], 'build');
    const clarification = !student && !role ? ' If you mean preparing a quiz for students, go to the teacher’s Quizzes screen and choose New quiz.' : '';
    return answer(topics.prepare[1] + clarification, 'prepare');
  }
  if (/\b(my|i)\b/.test(query) && /\b(last|latest|most recent)\b/.test(query) && /\b(mark|marks|score|scored|result|grade|get)\b/.test(query)) return { ...answer(topics.lastScore[1], 'lastScore'), lookup: 'lastScore' };
  if (/\b(subjects|courses)\b/.test(query) && /\b(list|available|offer|offered|which|what|show)\b/.test(query) && !/\b(create|add|edit|delete)\b/.test(query)) return { ...answer(topics.subjectsList[1], 'subjectsList'), lookup: 'subjectsList' };
  if (quizWords.test(query) && /\b(list|titles|which quizzes|what quizzes)\b/.test(query) && !/\b(filter|create|edit|delete)\b/.test(query)) return { ...answer(topics.catalog[1], 'catalog'), lookup: 'catalog' };
  const id = matchIntent(expanded);
  if (id) return { ...answer(topics[id][1], id), lookup: id };
  if (/^(quiz|question|account|teacher|student|password|result)$/.test(query))
    return answer('What would you like to do? For example, ask “How do I create a quiz?”, “Where are my results?” or “How do I reset my password?”');
  if (quizWords.test(query)) return answer('Which part of the quiz do you mean: studying for it, building it as a teacher, taking it, or checking the result?');
  if (/\b(password|account|login)\b/.test(query)) return answer('Are you registering, having trouble signing in, or trying to recover your password?');
  if (/\b(question bank|topics?|subjects?)\b/.test(query)) return answer('Are you looking for available subjects, trying to add a topic, or editing a question in the Question bank?');
  return answer(fallback);
}
