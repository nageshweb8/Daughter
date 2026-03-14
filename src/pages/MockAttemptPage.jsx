import { ArrowLeft, CheckCircle2, Clock3, Flag, Layers2, PlayCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { loadMockBank } from '../data/mockBanks';
import { SUBJECTS, SUBJECT_ORDER } from '../data/seed';
import {
  MOCK_DURATION_SECONDS,
  formatSecondsAsClock,
  getAttemptRemainingSeconds,
  getQuestionIndexesForSubject,
  getQuestionStatus,
} from '../utils/mockEngine';

const navStatusClasses = {
  unanswered: 'border-slate-200 bg-white text-slate-500',
  answered: 'border-blue-100 bg-blue-50 text-blue-700',
  review: 'border-amber-100 bg-amber-50 text-amber-700',
};

const optionTone = (selected, subject) =>
  selected
    ? {
        backgroundColor: `${SUBJECTS[subject].soft}`,
        borderColor: `${SUBJECTS[subject].color}55`,
        color: SUBJECTS[subject].color,
      }
    : undefined;

const MockAttemptPage = () => {
  const { mockId } = useParams();
  const navigate = useNavigate();
  const { state, actions } = useAppContext();
  const mock = state.mocks.find((item) => item.id === mockId);
  const attempt = state.mockAttempts[mockId];
  const [questionBank, setQuestionBank] = useState([]);
  const [activeSubject, setActiveSubject] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    if (!mock) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const bank = await loadMockBank(mock.questionBankKey);
        if (!cancelled) {
          setQuestionBank(bank);
          setLoading(false);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError('I could not load this mock paper right now.');
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [mock]);

  useEffect(() => {
    if (!mock) {
      return;
    }

    if (mock.status !== 'Taken' && !attempt) {
      actions.startMockAttempt(mock.id, mock.questionBankKey);
    }
  }, [actions, attempt, mock]);

  useEffect(() => {
    if (attempt?.submittedAt) {
      navigate(`/mocks/${mockId}/review`, { replace: true });
    }
  }, [attempt?.submittedAt, mockId, navigate]);

  useEffect(() => {
    if (!attempt?.submittedAt) {
      const interval = window.setInterval(() => setNow(Date.now()), 1000);
      return () => window.clearInterval(interval);
    }

    return undefined;
  }, [attempt?.submittedAt]);

  const remainingSeconds = attempt
    ? getAttemptRemainingSeconds(attempt, now)
    : MOCK_DURATION_SECONDS;
  const currentQuestionIndex = attempt?.currentQuestionIndex || 0;
  const currentQuestion = questionBank[currentQuestionIndex];
  const subjectIndexes = useMemo(
    () => getQuestionIndexesForSubject(questionBank, activeSubject),
    [activeSubject, questionBank],
  );
  const subjectCounts = useMemo(
    () =>
      SUBJECT_ORDER.reduce((acc, subject) => {
        acc[subject] = questionBank.filter((question) => question.subject === subject).length;
        return acc;
      }, {}),
    [questionBank],
  );
  const answeredCount = Object.keys(attempt?.answers || {}).length;
  const reviewCount = attempt?.markedForReviewIds?.length || 0;

  useEffect(() => {
    if (!questionBank.length || !attempt || attempt.submittedAt || autoSubmittedRef.current) {
      return;
    }

    if (remainingSeconds === 0) {
      autoSubmittedRef.current = true;
      actions.submitMockAttempt(mockId, questionBank, { autoSubmitted: true });
      toast('Time is up — your mock has been saved for review.', {
        icon: '⏰',
      });
    }
  }, [actions, attempt, mockId, questionBank, remainingSeconds]);

  const jumpToQuestion = (index) => {
    actions.setMockCurrentQuestion(mockId, index);
  };

  const selectSubject = (subject) => {
    setActiveSubject(subject);
    const indexes = getQuestionIndexesForSubject(questionBank, subject);
    if (indexes.length > 0) {
      jumpToQuestion(indexes[0]);
    }
  };

  const goToSiblingQuestion = (offset) => {
    if (!questionBank.length) {
      return;
    }

    const pool = subjectIndexes.length > 0 ? subjectIndexes : questionBank.map((_, index) => index);
    const currentPoolIndex = pool.indexOf(currentQuestionIndex);
    const safeIndex = currentPoolIndex === -1 ? 0 : currentPoolIndex;
    const nextPoolIndex = Math.min(Math.max(0, safeIndex + offset), pool.length - 1);
    jumpToQuestion(pool[nextPoolIndex]);
  };

  const handleSubmit = (auto = false) => {
    if (!questionBank.length) {
      return;
    }

    if (
      auto ||
      window.confirm('Submit this mock now? You can still review every question right after.')
    ) {
      actions.submitMockAttempt(mockId, questionBank, { autoSubmitted: auto });
      if (!auto) {
        toast.success('Mock saved for review.');
      }
    }
  };

  if (!mock) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-3xl text-slate-800">Mock not found</h1>
        <p className="mt-3 text-slate-500">This mock link does not match anything in your tracker.</p>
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
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Loading mock paper</div>
        <div className="mt-3 text-2xl text-slate-800">Bringing the question paper into place...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-3xl text-slate-800">{error}</h1>
        <Link className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white" to="/mocks">
          <ArrowLeft className="h-4 w-4" />
          Back to mocks
        </Link>
      </div>
    );
  }

  if (mock.status === 'Taken' && !attempt?.submittedAt) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-3xl text-slate-800">This mock already has a recorded score</h1>
        <p className="mt-3 max-w-2xl text-slate-500">
          Review mode is available for mocks taken inside the app. For this one, the tracker row is still here for manual notes and score updates.
        </p>
        <Link className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white" to="/mocks">
          <ArrowLeft className="h-4 w-4" />
          Back to mocks
        </Link>
      </div>
    );
  }

  if (!attempt || !currentQuestion) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-3xl text-slate-800">Getting the mock ready</h1>
        <p className="mt-3 text-slate-500">One quick moment while the answer sheet settles into place.</p>
      </div>
    );
  }

  const selectedAnswer = attempt.answers[currentQuestion.id];

  return (
    <div className="space-y-4">
      <header className="card-surface sticky top-3 z-20 p-4 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-2">
            <Link className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800" to="/mocks">
              <ArrowLeft className="h-4 w-4" />
              Back to mock tracker
            </Link>
            <h1 className="text-3xl text-slate-800">{mock.examName}</h1>
            <div className="flex flex-wrap gap-2 text-sm text-slate-500">
              <span className="pill border-slate-200 bg-slate-50 text-slate-600">
                {questionBank.length} questions
              </span>
              <span className="pill border-slate-200 bg-slate-50 text-slate-600">
                180 minutes
              </span>
              <span className="pill border-slate-200 bg-slate-50 text-slate-600">
                Answered {answeredCount}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-[22px] border border-amber-100 bg-amber-50 px-5 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Remaining time</div>
              <div className="mt-1 text-2xl font-semibold text-slate-800">{formatSecondsAsClock(remainingSeconds)}</div>
            </div>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              onClick={() => handleSubmit(false)}
              type="button"
            >
              <CheckCircle2 className="h-4 w-4" />
              Submit test
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_280px]">
        <aside className="card-surface order-2 p-4 xl:order-1 xl:sticky xl:top-32 xl:h-[calc(100vh-10rem)] xl:overflow-auto">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg text-slate-800">Question grid</h2>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {activeSubject === 'All' ? 'All subjects' : activeSubject}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {(subjectIndexes.length ? subjectIndexes : questionBank.map((_, index) => index)).map((index) => {
              const question = questionBank[index];
              const status = getQuestionStatus(attempt, question.id);
              const current = index === currentQuestionIndex;
              return (
                <button
                  key={question.id}
                  className={`rounded-2xl border px-0 py-3 text-sm font-semibold transition ${navStatusClasses[status]} ${
                    current ? 'ring-2 ring-slate-900/20' : ''
                  }`}
                  onClick={() => jumpToQuestion(index)}
                  type="button"
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-5 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-white ring-1 ring-slate-200" />
              Unanswered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-blue-100 ring-1 ring-blue-200" />
              Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-100 ring-1 ring-amber-200" />
              Marked for review
            </div>
          </div>
        </aside>

        <section className="card-surface order-1 p-5 sm:p-6 xl:order-2">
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
              </div>
            </div>
            <button
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                attempt.markedForReviewIds.includes(currentQuestion.id)
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
              onClick={() => actions.toggleMockQuestionReview(mockId, currentQuestion.id)}
              type="button"
            >
              <Flag className="h-4 w-4" />
              {attempt.markedForReviewIds.includes(currentQuestion.id)
                ? 'Marked for review'
                : 'Mark for review'}
            </button>
          </div>

          <div className="mt-6 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-5">
            <p className="text-lg leading-8 text-slate-800">{currentQuestion.question}</p>
          </div>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((option, optionIndex) => {
              const selected = selectedAnswer === optionIndex;
              return (
                <button
                  key={`${currentQuestion.id}-${optionIndex}`}
                  className="flex w-full items-start gap-4 rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left text-slate-700 transition hover:border-slate-300"
                  onClick={() => actions.answerMockQuestion(mockId, currentQuestion.id, optionIndex)}
                  style={optionTone(selected, currentQuestion.subject)}
                  type="button"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/20 text-sm font-semibold">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="leading-7">{option}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-3">
              <button
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => actions.clearMockAnswer(mockId, currentQuestion.id)}
                type="button"
              >
                Clear answer
              </button>
              <button
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => goToSiblingQuestion(-1)}
                type="button"
              >
                Previous
              </button>
              <button
                className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={() => goToSiblingQuestion(1)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <aside className="card-surface order-3 p-4 sm:p-5 xl:sticky xl:top-32 xl:h-[calc(100vh-10rem)] xl:overflow-auto">
          <div className="rounded-[22px] border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Exam rhythm</div>
            <div className="mt-3 flex items-center gap-2 text-slate-700">
              <Clock3 className="h-4 w-4 text-amber-500" />
              <span>{formatSecondsAsClock(remainingSeconds)} left</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-slate-700">
              <PlayCircle className="h-4 w-4 text-emerald-500" />
              <span>{answeredCount} answered</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-slate-700">
              <Layers2 className="h-4 w-4 text-violet-500" />
              <span>{reviewCount} marked for review</span>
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
                  onClick={() => selectSubject(subject)}
                  type="button"
                >
                  <span>{subject}</span>
                  <span>{subject === 'All' ? questionBank.length : subjectCounts[subject]}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default MockAttemptPage;
