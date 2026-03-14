import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Fragment, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { MISTAKE_TYPES, formatLongDate } from '../utils/selectors';

const pieColors = {
  'Concept gap': '#60a5fa',
  'Calculation mistake': '#c084fc',
  'Time pressure': '#f59e0b',
  'Careless mistake': '#fb7185',
};

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-amber-300 focus:ring-4 focus:ring-amber-100';

const deltaTone = (delta) =>
  delta >= 0
    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
    : 'bg-rose-50 text-rose-600 border-rose-100';

const MocksPage = () => {
  const { state, mockTrendData, mistakeBreakdown, actions } = useAppContext();
  const navigate = useNavigate();
  const [expandedMockId, setExpandedMockId] = useState(null);

  const deltaCards = useMemo(
    () =>
      mockTrendData.slice(1).map((entry) => ({
        exam: entry.exam,
        delta: entry.delta,
      })),
    [mockTrendData],
  );

  return (
    <div className="space-y-8">
      <section className="card-surface p-6 sm:p-8">
        <h1 className="text-4xl text-slate-800">Mock tracker</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-500">
          Every mock is just feedback with better lighting. Expand any row to fill in scores, pacing, and what the paper taught you.
        </p>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[1080px] w-full text-left text-sm">
            <thead className="bg-slate-50/90 text-slate-500">
              <tr>
                {['Exam', 'Date', 'Score', 'Physics', 'Maths', 'Chemistry', '%ile', 'Time', 'Finished?', 'Mistake type', 'Notes'].map((heading) => (
                  <th key={heading} className="px-4 py-4 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.mocks.map((mock) => {
                const attempt = state.mockAttempts[mock.id];
                const inProgress = Boolean(attempt && !attempt.submittedAt);
                const hasReview = Boolean(attempt?.submittedAt);
                const summary = attempt?.results;

                return (
                  <Fragment key={mock.id}>
                    <tr
                      className="cursor-pointer border-t border-slate-100 bg-white/95 transition hover:bg-amber-50/40"
                      onClick={() => setExpandedMockId((current) => (current === mock.id ? null : mock.id))}
                    >
                      <td className="px-4 py-4 font-medium text-slate-800">{mock.examName}</td>
                      <td className="px-4 py-4 text-slate-500">{formatLongDate(mock.date)}</td>
                      <td className="px-4 py-4 text-slate-700">
                        {mock.status === 'Taken' ? (
                          `${mock.totalScore}${mock.maxScore ? ` / ${mock.maxScore}` : ''}`
                        ) : (
                          <button
                            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                            onClick={(event) => {
                              event.stopPropagation();
                              actions.startMockAttempt(mock.id, mock.questionBankKey);
                              navigate(`/mocks/${mock.id}/take`);
                            }}
                            type="button"
                          >
                            {inProgress ? 'Resume mock →' : 'Start mock →'}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-700">{mock.physics || '—'}</td>
                      <td className="px-4 py-4 text-slate-700">{mock.maths || '—'}</td>
                      <td className="px-4 py-4 text-slate-700">{mock.chemistry || '—'}</td>
                      <td className="px-4 py-4 text-slate-700">{mock.percentile || '—'}</td>
                      <td className="px-4 py-4 text-slate-700">
                        {mock.timeTaken_mins ? `${mock.timeTaken_mins} min` : inProgress ? 'Running' : '—'}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {mock.status === 'Taken'
                          ? mock.finishedPaper
                            ? 'Yes'
                            : 'Submitted'
                          : inProgress
                            ? 'In progress'
                            : 'Not yet'}
                      </td>
                      <td className="px-4 py-4 text-slate-700">{mock.mistakeType}</td>
                      <td className="max-w-52 px-4 py-4 text-slate-500">
                        {mock.keyMistakes
                          ? `${mock.keyMistakes.slice(0, 52)}${mock.keyMistakes.length > 52 ? '...' : ''}`
                          : hasReview
                            ? 'Open review for explanations and tags'
                            : 'Tap to add notes'}
                      </td>
                    </tr>

                    {expandedMockId === mock.id ? (
                      <tr className="border-t border-slate-100 bg-slate-50/60">
                        <td className="px-4 py-5" colSpan={11}>
                          {summary ? (
                            <div className="mb-4 grid gap-3 md:grid-cols-4">
                              <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-3">
                                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Accuracy</div>
                                <div className="mt-2 text-xl text-slate-800">{mock.accuracy}%</div>
                              </div>
                              <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-3">
                                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Attempted</div>
                                <div className="mt-2 text-xl text-slate-800">{mock.questionsAttempted}</div>
                              </div>
                              <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-3">
                                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Skipped</div>
                                <div className="mt-2 text-xl text-slate-800">{mock.questionsSkipped}</div>
                              </div>
                              <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-3">
                                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Review mode</div>
                                <Link
                                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-800 underline decoration-slate-300 underline-offset-4"
                                  onClick={(event) => event.stopPropagation()}
                                  to={`/mocks/${mock.id}/review`}
                                >
                                  Open answers →
                                </Link>
                              </div>
                            </div>
                          ) : null}

                          <div className="grid gap-4 xl:grid-cols-4">
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Status</span>
                            <select
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { status: event.target.value })}
                              value={mock.status}
                            >
                              <option>Pending</option>
                              <option>In Progress</option>
                              <option>Taken</option>
                            </select>
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Total score</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { totalScore: event.target.value })}
                              placeholder="e.g. 142"
                              value={mock.totalScore}
                            />
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Max score</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { maxScore: event.target.value })}
                              placeholder="e.g. 300"
                              value={mock.maxScore}
                            />
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Percentile</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { percentile: event.target.value })}
                              placeholder="e.g. 96.4"
                              value={mock.percentile}
                            />
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Physics</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { physics: event.target.value })}
                              value={mock.physics}
                            />
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Maths</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { maths: event.target.value })}
                              value={mock.maths}
                            />
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Chemistry</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { chemistry: event.target.value })}
                              value={mock.chemistry}
                            />
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Time taken</span>
                            <input
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { timeTaken_mins: event.target.value })}
                              placeholder="minutes"
                              value={mock.timeTaken_mins}
                            />
                          </label>
                        </div>

                        <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr_1fr_1.4fr]">
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Finished paper?</span>
                            <select
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { finishedPaper: event.target.value === 'Yes' })}
                              value={mock.finishedPaper ? 'Yes' : 'No'}
                            >
                              <option>No</option>
                              <option>Yes</option>
                            </select>
                          </label>
                          <label>
                            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Dominant mistake type</span>
                            <select
                              className={inputClass}
                              onChange={(event) => actions.updateMock(mock.id, { mistakeType: event.target.value })}
                              value={mock.mistakeType}
                            >
                              {MISTAKE_TYPES.map((type) => (
                                <option key={type}>{type}</option>
                              ))}
                            </select>
                          </label>
                          {['Physics', 'Maths', 'Chemistry'].map((subject) => (
                            <label key={`${mock.id}-${subject}`}>
                              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{subject} mistake type</span>
                              <select
                                className={inputClass}
                                onChange={(event) =>
                                  actions.updateMock(mock.id, {
                                    subjectMistakes: {
                                      ...mock.subjectMistakes,
                                      [subject]: event.target.value,
                                    },
                                  })
                                }
                                value={mock.subjectMistakes?.[subject] || mock.mistakeType}
                              >
                                {MISTAKE_TYPES.map((type) => (
                                  <option key={`${subject}-${type}`}>{type}</option>
                                ))}
                              </select>
                            </label>
                          ))}
                        </div>

                        <label className="mt-4 block">
                          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Key notes</span>
                          <textarea
                            className={`${inputClass} min-h-28 resize-none`}
                            onChange={(event) => actions.updateMock(mock.id, { keyMistakes: event.target.value })}
                            placeholder="What did this mock teach you?"
                            value={mock.keyMistakes}
                          />
                        </label>

                        <div className="mt-4 flex flex-wrap gap-3">
                          {mock.status !== 'Taken' ? (
                            <button
                              className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                              onClick={(event) => {
                                event.stopPropagation();
                                actions.startMockAttempt(mock.id, mock.questionBankKey);
                                navigate(`/mocks/${mock.id}/take`);
                              }}
                              type="button"
                            >
                              {inProgress ? 'Resume in-app mock' : 'Start in-app mock'}
                            </button>
                          ) : null}
                          {hasReview ? (
                            <Link
                              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                              onClick={(event) => event.stopPropagation()}
                              to={`/mocks/${mock.id}/review`}
                            >
                              Review answers →
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="chart-frame">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="section-title">Score trend</h2>
              <p className="mt-1 text-sm text-slate-500">Total and subject lines move together so the pattern is easier to spot.</p>
            </div>
          </div>

          {mockTrendData.length > 0 ? (
            <>
              <div className="mt-6 h-80 w-full">
                <ResponsiveContainer>
                  <LineChart data={mockTrendData}>
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip />
                    <Legend />
                    <Line dataKey="total" name="Total" stroke="#0f172a" strokeWidth={3} type="monotone" />
                    <Line dataKey="physics" name="Physics" stroke="#3B82F6" strokeWidth={2} type="monotone" />
                    <Line dataKey="maths" name="Maths" stroke="#8B5CF6" strokeWidth={2} type="monotone" />
                    <Line dataKey="chemistry" name="Chemistry" stroke="#10B981" strokeWidth={2} type="monotone" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {deltaCards.map((item) => (
                  <div key={item.exam} className={`rounded-full border px-4 py-2 text-sm font-semibold ${deltaTone(item.delta)}`}>
                    {item.delta >= 0 ? `+${item.delta}` : item.delta} from last mock · {item.exam}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-[24px] bg-slate-50 p-6 text-sm leading-7 text-slate-500">
              Your first taken mock will turn this into a trend line. Until then, the table is ready whenever you are.
            </div>
          )}
        </div>

        <div className="chart-frame">
          <h2 className="section-title">Mistake type summary</h2>
          <p className="mt-1 text-sm text-slate-500">Patterns soften when they are visible. This donut keeps the tone gentle.</p>
          {mistakeBreakdown.some((item) => item.value > 0) ? (
            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={mistakeBreakdown}
                    dataKey="value"
                    innerRadius={62}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {mistakeBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={pieColors[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-6 rounded-[24px] bg-slate-50 p-6 text-sm leading-7 text-slate-500">
              Once a mock is marked as taken, this chart will start turning rough edges into useful insight.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MocksPage;
