import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Target, Users } from 'lucide-react';
import { api } from '../../api/client.js';
import { useSocket } from '../../context/SocketContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import Async from '../../components/ui/Async.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { fmtDateTime, toneForPercent } from '../../utils/format.js';

export default function QuizAnalyticsPage() {
  const { id } = useParams();
  const { socket, connected } = useSocket();
  const report = useFetch(() => api.get(`/analytics/quizzes/${id}`), [id]);

  useEffect(() => {
    if (!socket) return undefined;
    const onAttemptSubmitted = (payload) => {
      if (String(payload?.quizId) === String(id)) {
        report.reload();
      }
    };
    socket.on('attempt:submitted', onAttemptSubmitted);
    socket.on('attempt:opened', onAttemptSubmitted);
    socket.on('connect', report.reload);
    if (socket.connected) report.reload();
    return () => {
      socket.off('attempt:submitted', onAttemptSubmitted);
      socket.off('attempt:opened', onAttemptSubmitted);
      socket.off('connect', report.reload);
    };
  }, [socket, id, report.reload]);

  return (
    <Async state={report}>
      {({ quiz, stats, attempts, inProgress }) => (
        <>
          <PageHeader title={quiz.title} subtitle="Results and student attempts for this quiz.">
            <Link to="/teacher/quizzes" className="btn btn-ghost"><ArrowLeft size={17} /> All quizzes</Link>
          </PageHeader>

          <div className="stack">
            <section className="card" aria-label="Live classroom">
              <div className="row-wrap spread">
                <h2>Live classroom</h2>
                <span className={connected ? 'badge badge-good' : 'badge badge-muted'}>{connected ? 'Live updates on' : 'Reconnecting…'}</span>
              </div>
              <h3 style={{ margin: '1rem 0 .4rem' }}>In progress ({inProgress.length})</h3>
              {inProgress.length ? <ul>{inProgress.map((a) => (
                <li key={a.id}><strong>{a.student}</strong> · Started {fmtDateTime(a.startedAt)}</li>
              ))}</ul> : <p className="muted">No unfinished attempts for this quiz.</p>}
            </section>
            <div className="grid grid-4">
              <StatCard icon={Users} label="Attempts" value={stats.attempts} />
              <StatCard icon={Target} label="Average" value={stats.average} suffix="%" decimals={1} tone="warn" />
              <StatCard icon={Award} label="Pass rate" value={stats.passRate} suffix="%" tone="good" />
              <StatCard icon={Award} label="Highest score" value={stats.highest} suffix="%" tone="good" />
            </div>

            <div className="card table-wrap">
              <div className="card-title"><h3>Attempts</h3></div>
              {attempts.length === 0 ? (
                <p className="muted">No one has taken this quiz yet.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Score</th>
                      <th>Submitted</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.student}</strong></td>
                        <td className="num">
                          {a.score}/{a.totalMarks}{' '}
                          <span className={`badge badge-${toneForPercent(a.percentage)}`} style={{ marginLeft: 8 }}>
                            {Math.round(a.percentage)}%
                          </span>
                        </td>
                        <td className="muted">{fmtDateTime(a.submittedAt)}</td>
                        <td>
                          <Link to={`/results/${a.id}`} className="btn btn-soft btn-sm">Open</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </Async>
  );
}
