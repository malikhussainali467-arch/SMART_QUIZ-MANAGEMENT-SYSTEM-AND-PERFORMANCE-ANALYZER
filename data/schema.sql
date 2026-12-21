-- ============================================================
-- EDUNEX: Quiz Management System (Mids Version) Schema
-- SQLite Database: data/quiz.sqlite
-- Use DB Browser for SQLite to open data/quiz.sqlite and run queries.
-- ============================================================

-- 1. Users (Students and Teachers)
SELECT id, name, email, role, createdAt
FROM users
ORDER BY role, name;

-- 2. Subjects and topics
SELECT 
  s.name AS Subject,
  t.name AS Topic
FROM topics t
JOIN subjects s ON t.subjectId = s.id
ORDER BY s.name, t.name;

-- 3. Question banks mcq based
SELECT 
  q.text AS Question,
  s.name AS Subject,
  t.name AS Topic,
  q.difficulty AS Level,
  q.marks AS Marks,
  q.options AS Options_JSON,
  q.correctIndex AS Correct_Option_Index
FROM questions q
JOIN subjects s ON q.subjectId = s.id
JOIN topics t ON q.topicId = t.id
ORDER BY s.name, t.name;
-- 5. Quizzes
SELECT 
  q.title AS Quiz_Title,
  s.name AS Subject,
  q.passPercent AS Pass_Percent,
  CASE WHEN q.isPublished = 1 THEN 'Published' ELSE 'Draft' END AS Status
FROM quizzes q
JOIN subjects s ON q.subjectId = s.id;
-- 6. Quiz Attempts & Results
SELECT 
  u.name AS Student_Name,
  a.title AS Quiz_Title,
  a.score AS Score,
  a.totalMarks AS Total_Marks,
  ROUND(a.percentage, 1) || '%' AS Percentage,
  CASE WHEN a.percentage >= a.passPercent THEN 'Passed' ELSE 'Failed' END AS Result,
  a.submittedAt AS Submitted_Date
FROM attempts a
JOIN users u ON a.userId = u.id
WHERE a.status = 'submitted'
ORDER BY a.submittedAt DESC;