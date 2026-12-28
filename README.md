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

## Account email

New students and teachers must sign up with an address ending in `@gmail.com` and a separate EDUNEX password. The form and API share the same format check. EDUNEX does not verify mailbox ownership or sign in through Google. Existing accounts, including both demo logins, still use their original addresses.

Run `node --test server/tests/auth.test.js` to test registration and login using temporary in-memory data.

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
- `npm test` runs the authentication, chatbot, contact and client tests.

## Contact Us email

Students and teachers can open **Contact us** in the sidebar. Visitors can use the link on the login page. Enter a working reply address, especially when using a demo account. The address is provided by the sender and is not proof of identity.

1. Create a sending key at https://resend.com/api-keys. For a classroom test, use the email address associated with that Resend account as the receiving inbox.
2. In Railway, open the EDUNEX project, select the **edunex** service, then **Variables**. Add `RESEND_API_KEY` and `CONTACT_TO` (one receiving email address). Keep the key private. For local testing put these two settings in the root `.env` and restart the server.
3. The default sender, `onboarding@resend.dev`, is for testing with your own Resend inbox. For public use verify a sending domain at https://resend.com/domains and set `CONTACT_FROM` to a plain address on that domain. Keep the existing DB_STORAGE setting and volume. Never put credentials into the React app or Git.
4. Deploy this version to Railway. For a CLI deployment from the extracted project root, run `railway link`, select EDUNEX, production and edunex, confirm with `railway status`, then run `railway up --service edunex`.
5. Visit /contact, choose **Report a problem**, and submit a test using a real reply address. Look for the same reference number in the receiving inbox and check the Reply address. Check spam and the Resend email log if needed.

The server first saves each report in SQLite. With email enabled it submits a plain text notification over HTTPS to the configured inbox. The notification includes the form contents, authenticated role or visitor label, timestamp and reference. Email acceptance means Resend accepted the request. Delivery can still fail later. Check the provider log for the final outcome.

If the request fails, EDUNEX retries after 1, 5, 15, 60 and 180 minutes, using the same delivery key. The queue survives restarts on the persistent volume. Without email settings, the page shows that the report was saved only. Old, demo and save-only reports are never emailed automatically. No public endpoint exposes these records.

Inspect delivery state privately in SQLite using this query. The reference matches the receipt on the website.

```sql
SELECT upper(substr(m.id, 1, 8)) AS reference, m.subject, m.created_at,
       CASE WHEN e.provider_id IS NOT NULL THEN 'accepted'
            WHEN e.next_attempt IS NOT NULL THEN 'queued'
            WHEN e.message_id IS NULL THEN 'saved only'
            ELSE 'retries exhausted' END AS email_status
FROM contact_messages AS m
LEFT JOIN contact_emails AS e ON e.message_id = m.id
ORDER BY m.created_at DESC;
```

Run `node --test server/tests/contact.test.js` for the contact API tests. The tests use in-memory SQLite and simulate the email provider without contacting a real mailbox.
