# Smart Quiz Management System (EDUNEX)

## Run the project

Install Node.js 24 LTS (24.13 or later in the 24.x series) with npm. Extract the ZIP, open the smart-quiz folder in a terminal, and run:

```sh
npm install
npm run dev
```

Open http://localhost:5000. The first installation needs internet access. The root install also installs the React dependencies. The dev command compiles the frontend and starts the Node server, which serves both the site and API. Stop it with Ctrl+C. To see frontend source edits while it is running, restart the dev command or use the optional Vite dev server with `npm run client:dev` on port 5173 (default API port 5000).

The supplied SQLite database lives in data/quiz.sqlite and persists between runs. For a different port, copy .env.example to .env and set PORT. Demo accounts are also available as one-click buttons on the login screen.

| Role | Email | Password |
| --- | --- | --- |
| Teacher | teacher@quiz.com | teacher123 |
| Student | student@quiz.com | student123 |

## Demonstrate the client–server model

1. In a normal browser window, choose **Try as teacher**. In **Quizzes**, open **Live classroom & results** for a published quiz. Keep the report visible.
2. In a private window or a different browser, choose **Try as student**. Under **Quizzes**, start or retake that same quiz. The teacher sees the student's unfinished attempt appear automatically.
3. Answer every question, submit and confirm. The teacher sees the student leave the in-progress list and a graded row appear under Attempts. The student sees the answer review and can revisit it from History.

The student browser sends the quiz ID to Express. The server creates or resumes the attempt in SQLite and returns questions with their options. On submission, the server validates completeness, grades the selections and saves the result. Socket.IO notifies authenticated teacher clients when an attempt opens or is submitted. The report fetches the current database snapshot on load, on those events and after reconnecting. “In progress” includes unfinished attempts even when a student has closed the browser.

| Part | Source |
| --- | --- |
| Student quiz player | client/src/pages/student/TakeQuizPage.jsx |
| Teacher live report | client/src/pages/teacher/QuizAnalyticsPage.jsx |
| Start and submission endpoints | server/src/controllers/attemptController.js |
| Grading and report data | server/src/services/ |
| Teacher event delivery | server/src/socket/index.js |

## EDUNEX chat

Open EDUNEX chat and choose a question. Show More FAQs cycles through four sets of three questions. The selected question appears immediately, followed by the saved reply after a 1.5-second pause (or when the server responds, if slower). You can also type a question such as “How can I prepare for a quiz?”, “Which quizzes are available?”, “What was my last score?” or “What is 20% of 75?” The local Node server matches EDUNEX workflows, study advice and selected computing concepts, performs basic arithmetic, and reads published titles, subject names and your own latest submitted score from SQLite. Ambiguous requests may prompt a clarification. Questions outside its built-in knowledge receive a scope response.

Every successful chat request commits the submitted question, exact returned answer, topic and timestamps to **data/quiz.sqlite**, table **chat_turns**. The latest 50 pairs reload for the signed-in account or the current guest session. Older rows remain in SQLite. An account’s history requires that account’s login. Guest access uses a random key in tab session storage. To inspect the saved pairs locally, open the database with a SQLite viewer and run:

```sql
SELECT id, question, reply, createdAt FROM chat_turns ORDER BY id DESC;
```

The chat uses local code and does not call an AI service. To preserve existing application data when upgrading, stop the old server, back up its data/quiz.sqlite and copy that database into the extracted project's data directory before startup. EDUNEX creates the chat table automatically.

## Other commands

- `npm run build` compiles the React site to client/dist.
- `npm start` serves the compiled site and API.
- `npm test` runs the chatbot and client tests.
