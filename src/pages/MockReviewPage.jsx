import { ArrowLeft, CheckCircle2, Clock3, Target, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { loadMockBank } from '../data/mockBanks';
import { SUBJECTS, SUBJECT_ORDER } from '../data/seed';
import { REVIEW_MISTAKE_TYPES } from '../utils/mockEngine';

const outcomeStyles = {
  correct: 'border-emerald-100 bg-emerald-50 text-emerald-800',
  incorrect: 'border-rose-100 bg-rose-50 text-rose-700',
  skipped: 'border-slate-200 bg-slate-50 text-slate-500',
};

const reviewNavStyles = {
  correct: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  incorrect: 'border-rose-100 bg-rose-50 text-rose-700',
  skipped: 'border-slate-200 bg-white text-slate-500',
};

const MockReviewPage = () => {
  const { mockId } = useParams();
  const navigate = useNavigate();
  const { state, actions } = useAppContext();
  const mock = state.mocks.find((item) => item.id === mockId);
  const attempt = state.mockAttempts[mockId];
  const [questionBank, setQuestionBank] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubject, setActiveSubject] = useState('All');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  useEffect(() => {
    if (!mock) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      const bank = await loadMockBank(mock.questionBankKey);
      if (!cancelled) {
        setQuestionBank(bank);
        setLoading(false);
      }
    };

    load().catch(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [mock]);

  useEffect(() => {
    if (mock?.status !== 'Taken') {
      navigate('/mocks', { replace: true });
    }
  }, [mock?.status, navigate]);

  const displayedIndexes = useMemo(
    () =>
      questionBank.reduce((acc, question, index) => {
        if (activeSubject === 'All' || question.subject === activeSubject) {
          acc.push(index);
        }
        return acc;
      }, []),
    [activeSubject, questionBank],
  );

  useEffect(() => {
    if (!displayedIndexes.includes(currentQuestionIndex) && displayedIndexes.length > 0) {
      setCurrentQuestionIndex(displayedIndexes[0]);
    }
  }, [currentQuestionIndex, displayedIndexes]);

  if (!mock) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-3xl text-slate-800">Mock not found</h1>
        <Link className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white" to="/mocks">
          <ArrowLeft className="h-4 w-4" />
          Back to mocks
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="card-surface p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Loading review</div>
        <div className="mt-3 text-2xl text-slate-800">Opening your answer review...</div>
      </div>
    );
  }

  if (!attempt?.results) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-3xl text-slate-800">Review mode is not ready for this mock yet</h1>
        <p className="mt-3 max-w-2xl text-slate-500">
          The score for this mock was entered manually, so there is no in-app answer sheet to replay. The tracker row is still available for notes and score edits.
        </p>
        <Link className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white" to="/mocks">
          <ArrowLeft className="h-4 w-4" />
          Back to mocks
        </Link>
      </div>
    );
  }

  const currentQuestion = questionBank[currentQuestionIndex];
  const currentOutcome = attempt.results.questionOutcomes[currentQuestion.id];
  const selectedAnswer = currentOutcome?.selectedAnswer;
  const currentMistakeTag = attempt.mistakeTags?.[currentQuestion.id] || REVIEW_MISTAKE_TYPES[0];
  const subjectFilterCounts = SUBJECT_ORDER.reduce((acc, subject) => {
    acc[subject] = questionBank.filter((question) => question.subject === subject).length;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <header className="card-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <Link className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800" to="/mocks">
              <ArrowLeft className="h-4 w-4" />
              Back to mock tracker
            </Link>
            <h1 className="mt-3 text-3xl text-slate-800">{mock.examName} review</h1>
            <p className="mt-2 max-w-3xl text-slate-500">
              Your score is saved. Now it is just you, the paper, and the few lessons worth carrying into the next one.
            </p>
          </div>
          {attempt.autoSubmitted ? (
            <div className="rounded-[22px] border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Time ended, so the mock was submitted automatically.
            </div>
          ) : null}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-[22px] border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Total score</div>
            <div className="mt-2 text-2xl text-slate-800">
              {attempt.results.totalScore} / {attempt.results.maxScore}
            </div>
          </div>
          <div className="rounded-[22px] border border-blue-100 bg-blue-50 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Physics</div>
            <div className="mt-2 text-2xl text-slate-800">{attempt.results.subjectScores.Physics}</div>
          </div>
          <div className="rounded-[22px] border border-violet-100 bg-violet-50 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700">Maths</div>
            <div className="mt-2 text-2xl text-slate-800">{attempt.results.subjectScores.Maths}</div>
          </div>
          <div className="rounded-[22px] border border-emerald-100 bg-emerald-50 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Chemistry</div>
            <div className="mt-2 text-2xl text-slate-800">{attempt.results.subjectScores.Chemistry}</div>
          </div>
          <div className="rounded-[22px] border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Accuracy</div>
            <div className="mt-2 text-2xl text-slate-800">{attempt.results.accuracy}%</div>
          </div>
          <div className="rounded-[22px] border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Attempted / skipped</div>
            <div className="mt-2 text-2xl text-slate-800">
              {attempt.results.attemptedCount} / {attempt.results.skippedCount}
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_280px]">
        <aside className="card-surface p-4 xl:sticky xl:top-8 xl:h-[calc(100vh-6rem)] xl:overflow-auto">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg text-slate-800">Review grid</h2>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {activeSubject === 'All' ? 'All subjects' : activeSubject}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {displayedIndexes.map((index) => {
              const question = questionBank[index];
              const outcome = attempt.results.questionOutcomes[question.id]?.outcome || 'skipped';
              return (
                <button
                  key={question.id}
                  className={`rounded-2xl border px-0 py-3 text-sm font-semibold transition ${reviewNavStyles[outcome]} ${
                    index === currentQuestionIndex ? 'ring-2 ring-slate-900/15' : ''
                  }`}
                  onClick={() => setCurrentQuestionIndex(index)}
                  type="button"
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </aside>

        <section className="card-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Question {currentQuestionIndex + 1} of {questionBank.length}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span
                  className="subject-badge"
                  style={{
                    backgroundColor: SUBJECTS[currentQuestion.subject].soft,
                    color: SUBJECTS[currentQuestion.subject].color,
                    border: `1px solid ${SUBJECTS[currentQuestion.subject].color}22`,
                  }}
                >
                  {currentQuestion.subject}
                </span>
                <span className="pill border-slate-200 bg-slate-50 text-slate-600">{currentQuestion.topic}</span>
                <span className={`pill ${outcomeStyles[currentOutcome.outcome]}`}>
                  {currentOutcome.outcome}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-5">
            <p className="text-lg leading-8 text-slate-800">{currentQuestion.question}</p>
          </div>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((option, optionIndex) => {
              const isCorrect = optionIndex === currentQuestion.correctAnswer;
              const isChosen = optionIndex === selectedAnswer;
              const className = isCorrect
                ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
                : isChosen
                  ? 'border-rose-100 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-700';

              return (
                <div key={`${currentQuestion.id}-${optionIndex}`} className={`rounded-[22px] border px-4 py-4 ${className}`}>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/20 text-sm font-semibold">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="leading-7">{option}</div>
                      {isCorrect ? <div className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]">Correct answer</div> : null}
                      {!isCorrect && isChosen ? <div className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]">Your answer</div> : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Explanation</div>
            <p className="mt-3 text-base leading-7 text-slate-700">{currentQuestion.explanation || 'No explanation saved for this one yet.'}</p>
          </div>

          {currentOutcome.outcome !== 'correct' ? (
            <label className="mt-6 block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Mistake tag</span>
              <select
                className="subtle-input"
                onChange={(event) =>
                  actions.updateMockReviewTag(
                    mockId,
                    questionBank,
                    currentQuestion.id,
                    event.target.value,
                  )
                }
                value={currentMistakeTag}
              >
                {REVIEW_MISTAKE_TYPES.map((mistakeType) => (
                  <option key={mistakeType}>{mistakeType}</option>
                ))}
              </select>
            </label>
          ) : null}
        </section>

        <aside className="card-surface p-4 xl:sticky xl:top-8 xl:h-[calc(100vh-6rem)] xl:overflow-auto">
          <div className="rounded-[22px] border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Review summary</div>
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {attempt.results.correctCount} correct
              </div>
              <div className="flex items-center gap-2">
                <TriangleAlert className="h-4 w-4 text-rose-400" />
                {attempt.results.incorrectCount} incorrect
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-slate-400" />
                {attempt.results.skippedCount} skipped
              </div>
              <div className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-amber-500" />
                {Math.ceil(attempt.results.timeSpentSeconds / 60)} min spent
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Subject selector</div>
            <div className="mt-3 space-y-2">
              {['All', ...SUBJECT_ORDER].map((subject) => (
                <button
                  key={subject}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                    activeSubject === subject
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                  onClick={() => setActiveSubject(subject)}
                  type="button"
                >
                  <span>{subject}</span>
                  <span>{subject === 'All' ? questionBank.length : subjectFilterCounts[subject]}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default MockReviewPage;
