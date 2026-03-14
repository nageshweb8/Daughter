import { SUBJECT_ORDER } from '../data/seed';

export const MOCK_DURATION_MINUTES = 180;
export const MOCK_DURATION_SECONDS = MOCK_DURATION_MINUTES * 60;
export const MARKS_PER_CORRECT = 4;
export const MARKS_PER_INCORRECT = -1;

export const REVIEW_MISTAKE_TYPES = [
  'Concept gap',
  'Calculation mistake',
  'Time pressure',
  'Careless mistake',
];

export const LEGACY_MISTAKE_TYPE_MAP = {
  'Silly error': 'Careless mistake',
  'Not covered': 'Concept gap',
};

export const normalizeMistakeType = (mistakeType) => {
  if (!mistakeType) {
    return REVIEW_MISTAKE_TYPES[0];
  }

  return LEGACY_MISTAKE_TYPE_MAP[mistakeType] || mistakeType;
};

export const createMockAttempt = ({ mockId, questionBankKey }) => ({
  mockId,
  questionBankKey,
  startedAt: new Date().toISOString(),
  durationSeconds: MOCK_DURATION_SECONDS,
  currentQuestionIndex: 0,
  answers: {},
  markedForReviewIds: [],
  submittedAt: null,
  autoSubmitted: false,
  mistakeTags: {},
  results: null,
});

export const getAttemptRemainingSeconds = (attempt, now = Date.now()) => {
  if (!attempt) {
    return MOCK_DURATION_SECONDS;
  }

  if (attempt.submittedAt) {
    return 0;
  }

  const startedAt = Date.parse(attempt.startedAt);
  if (Number.isNaN(startedAt)) {
    return attempt.durationSeconds || MOCK_DURATION_SECONDS;
  }

  const elapsed = Math.floor((now - startedAt) / 1000);
  return Math.max(0, (attempt.durationSeconds || MOCK_DURATION_SECONDS) - elapsed);
};

export const formatSecondsAsClock = (seconds) => {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((unit) => `${unit}`.padStart(2, '0'))
    .join(':');
};

const isCalculationHeavy = (question) =>
  question.subject === 'Maths' ||
  /calculate|evaluate|find|equivalent|resistance|current|work|power|torque|determinant|integral|acceleration|emf|field/i.test(
    question.question,
  );

const getDefaultMistakeType = (question, attempt, selectedAnswer) => {
  if (selectedAnswer === undefined || selectedAnswer === null) {
    return 'Time pressure';
  }

  if ((attempt.markedForReviewIds || []).includes(question.id)) {
    return 'Careless mistake';
  }

  if (isCalculationHeavy(question)) {
    return 'Calculation mistake';
  }

  return 'Concept gap';
};

const pickDominantMistakeType = (counts) =>
  REVIEW_MISTAKE_TYPES.reduce(
    (best, type) =>
      counts[type] > best.count
        ? { type, count: counts[type] }
        : best,
    { type: REVIEW_MISTAKE_TYPES[0], count: -1 },
  ).type;

export const summarizeMockAttempt = (
  questionBank,
  attempt,
  submittedAtIso = new Date().toISOString(),
) => {
  const answers = attempt.answers || {};
  const mistakeTags = { ...(attempt.mistakeTags || {}) };
  const questionOutcomes = {};
  const subjectScores = {
    Physics: 0,
    Maths: 0,
    Chemistry: 0,
  };
  const subjectCorrectCounts = {
    Physics: 0,
    Maths: 0,
    Chemistry: 0,
  };
  const subjectAttemptCounts = {
    Physics: 0,
    Maths: 0,
    Chemistry: 0,
  };
  const mistakeCounts = REVIEW_MISTAKE_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {});
  const subjectMistakeCounts = SUBJECT_ORDER.reduce((acc, subject) => {
    acc[subject] = REVIEW_MISTAKE_TYPES.reduce((inner, type) => {
      inner[type] = 0;
      return inner;
    }, {});
    return acc;
  }, {});

  let attemptedCount = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let skippedCount = 0;
  let totalScore = 0;

  questionBank.forEach((question) => {
    const selectedAnswer = answers[question.id];

    if (selectedAnswer === undefined || selectedAnswer === null) {
      skippedCount += 1;
      const tag = normalizeMistakeType(
        mistakeTags[question.id] || getDefaultMistakeType(question, attempt, selectedAnswer),
      );
      mistakeTags[question.id] = tag;
      mistakeCounts[tag] += 1;
      subjectMistakeCounts[question.subject][tag] += 1;
      questionOutcomes[question.id] = {
        outcome: 'skipped',
        selectedAnswer: null,
        correctAnswer: question.correctAnswer,
      };
      return;
    }

    attemptedCount += 1;
    subjectAttemptCounts[question.subject] += 1;

    if (selectedAnswer === question.correctAnswer) {
      correctCount += 1;
      totalScore += MARKS_PER_CORRECT;
      subjectScores[question.subject] += MARKS_PER_CORRECT;
      subjectCorrectCounts[question.subject] += 1;
      questionOutcomes[question.id] = {
        outcome: 'correct',
        selectedAnswer,
        correctAnswer: question.correctAnswer,
      };
      return;
    }

    incorrectCount += 1;
    totalScore += MARKS_PER_INCORRECT;
    subjectScores[question.subject] += MARKS_PER_INCORRECT;
    const tag = normalizeMistakeType(
      mistakeTags[question.id] || getDefaultMistakeType(question, attempt, selectedAnswer),
    );
    mistakeTags[question.id] = tag;
    mistakeCounts[tag] += 1;
    subjectMistakeCounts[question.subject][tag] += 1;
    questionOutcomes[question.id] = {
      outcome: 'incorrect',
      selectedAnswer,
      correctAnswer: question.correctAnswer,
    };
  });

  const dominantMistakeType = pickDominantMistakeType(mistakeCounts);
  const subjectMistakes = SUBJECT_ORDER.reduce((acc, subject) => {
    acc[subject] = pickDominantMistakeType(subjectMistakeCounts[subject]);
    return acc;
  }, {});

  const submittedAtMs = Date.parse(submittedAtIso);
  const startedAtMs = Date.parse(attempt.startedAt);
  const rawTimeSpentSeconds =
    Number.isNaN(startedAtMs) || Number.isNaN(submittedAtMs)
      ? attempt.durationSeconds || MOCK_DURATION_SECONDS
      : Math.floor((submittedAtMs - startedAtMs) / 1000);
  const timeSpentSeconds = Math.min(
    attempt.durationSeconds || MOCK_DURATION_SECONDS,
    Math.max(0, rawTimeSpentSeconds),
  );
  const accuracy =
    attemptedCount > 0
      ? Number(((correctCount / attemptedCount) * 100).toFixed(1))
      : 0;

  return {
    submittedAt: submittedAtIso,
    mistakeTags,
    dominantMistakeType,
    subjectMistakes,
    results: {
      totalScore,
      maxScore: questionBank.length * MARKS_PER_CORRECT,
      subjectScores,
      correctCount,
      incorrectCount,
      attemptedCount,
      skippedCount,
      accuracy,
      timeSpentSeconds,
      finishedPaper: skippedCount === 0,
      questionOutcomes,
      subjectCorrectCounts,
      subjectAttemptCounts,
    },
    mockPatch: {
      totalScore: `${totalScore}`,
      maxScore: `${questionBank.length * MARKS_PER_CORRECT}`,
      physics: `${subjectScores.Physics}`,
      maths: `${subjectScores.Maths}`,
      chemistry: `${subjectScores.Chemistry}`,
      timeTaken_mins: `${Math.max(1, Math.ceil(timeSpentSeconds / 60))}`,
      finishedPaper: skippedCount === 0,
      mistakeType: dominantMistakeType,
      subjectMistakes,
      accuracy,
      questionsAttempted: attemptedCount,
      questionsSkipped: skippedCount,
      status: 'Taken',
    },
  };
};

export const getQuestionIndexesForSubject = (questionBank, subject = 'All') =>
  questionBank.reduce((acc, question, index) => {
    if (subject === 'All' || question.subject === subject) {
      acc.push(index);
    }
    return acc;
  }, []);

export const getQuestionStatus = (attempt, questionId) => {
  const answers = attempt?.answers || {};
  const reviewIds = new Set(attempt?.markedForReviewIds || []);

  if (reviewIds.has(questionId)) {
    return 'review';
  }

  if (answers[questionId] !== undefined && answers[questionId] !== null) {
    return 'answered';
  }

  return 'unanswered';
};
