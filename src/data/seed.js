import { addDays, formatISO, startOfDay } from 'date-fns';

export const SUBJECTS = {
  Physics: {
    key: 'Physics',
    color: '#3B82F6',
    soft: '#dbeafe',
    topics: [
      'Laws of motion',
      'Work energy power',
      'Rotational motion',
      'Gravitation',
      'Thermodynamics',
      'Kinetic theory',
      'Electrostatics',
      'Capacitors',
      'Current electricity',
      'Magnetic effects',
      'EMI',
      'AC circuits',
      'Ray optics',
      'Wave optics',
      'Modern physics',
    ],
  },
  Maths: {
    key: 'Maths',
    color: '#8B5CF6',
    soft: '#ede9fe',
    topics: [
      'Limits',
      'Derivatives',
      'Integration',
      'Coordinate geometry - circles',
      'Coordinate geometry - conics',
      'P&C',
      'Probability',
      'Complex numbers',
      'Vectors & 3D',
      'Matrices & determinants',
      'Sequences & series',
    ],
  },
  Chemistry: {
    key: 'Chemistry',
    color: '#10B981',
    soft: '#d1fae5',
    topics: [
      'Organic reactions & mechanisms',
      'Named reactions',
      'Inorganic - p block',
      'Inorganic - d block',
      'Coordination compounds',
      'Electrochemistry',
      'Thermodynamics (Chem)',
      'Chemical equilibrium',
      'Solutions & kinetics',
    ],
  },
};

export const SUBJECT_ORDER = ['Physics', 'Maths', 'Chemistry'];

const dadNotes = {
  1: "Every expert was once a beginner. Today you begin. I'm proud of you already.",
  3: "You've shown up 3 days straight. That's the hardest part done.",
  5: "Five days in. Look back at Day 1 — you've already covered so much.",
  7: "One week done. I see how hard you're working. It's all building up.",
  10: "Halfway through the sprint. The effort is there — now trust the process.",
  12: "First big mock tomorrow. Go in curious, not nervous. It's information, not judgment.",
  15: 'The final stretch. Everything you have studied is in your head. Believe that.',
  18: 'Two days to exam. You are ready. Rest well tonight.',
  19: "Tomorrow is the day. I'll be thinking of you every minute. You've got this. 💙",
  20: 'Exam day. Walk in calm. Walk out proud — whatever happens. I love you.',
  21: 'JEE is behind you. New exams, new chances. You have so many doors ahead.',
  30: "You're in the middle of it all. Keep going. I'm right here.",
  38: 'EAPCET — this is YOUR exam. State board syllabus, your preparation. Strongest ground.',
  48: 'Final days. You have come 48 days from Day 1. That person is remarkable.',
  50: 'Done. Whatever the results — you showed up every day for 50 days. That is who you are.',
};

const slot = (subject, topic, duration_hrs, notes = '') => ({
  subject,
  topic,
  duration_hrs,
  status: 'Pending',
  notes,
});

const phase1 = [
  ['Study', 'Momentum day', [slot('Physics', 'Laws of motion', 2), slot('Maths', 'Limits', 2), slot('Chemistry', 'Organic reactions & mechanisms', 1.5)]],
  ['Study', 'Core concepts', [slot('Physics', 'Work energy power', 2), slot('Maths', 'Derivatives', 2), slot('Chemistry', 'Named reactions', 1.5)]],
  ['Study', 'Show-up and settle in', [slot('Physics', 'Rotational motion', 2), slot('Maths', 'Integration', 2), slot('Chemistry', 'Inorganic - p block', 1.5)]],
  ['Study', 'Strengthen the basics', [slot('Physics', 'Gravitation', 2), slot('Maths', 'Coordinate geometry - circles', 2), slot('Chemistry', 'Inorganic - d block', 1.5)]],
  ['Revision', 'Wrap the first lap', [slot('Physics', 'Thermodynamics', 1.5), slot('Maths', 'Coordinate geometry - conics', 2), slot('Chemistry', 'Coordination compounds', 1.5)]],
  ['Mock', 'JEE mock + review', [slot('Physics', 'JEE Full Mock 1', 3), slot('Physics', 'Review the paper calmly', 1.5), slot('Chemistry', 'Formula cards + reset', 1)]],
  ['Study', 'Restart with clarity', [slot('Physics', 'Kinetic theory', 1.5), slot('Maths', 'P&C', 2), slot('Chemistry', 'Electrochemistry', 1.5)]],
  ['Study', 'Steady build', [slot('Physics', 'Electrostatics', 2), slot('Maths', 'Probability', 2), slot('Chemistry', 'Thermodynamics (Chem)', 1.5)]],
  ['Study', 'High-value topics', [slot('Physics', 'Capacitors', 1.5), slot('Maths', 'Complex numbers', 2), slot('Chemistry', 'Chemical equilibrium', 1.5)]],
  ['Study', 'Half-sprint focus', [slot('Physics', 'Current electricity', 2), slot('Maths', 'Vectors & 3D', 2), slot('Chemistry', 'Solutions & kinetics', 1.5)]],
  ['Revision', 'Speed + accuracy', [slot('Physics', 'Magnetic effects', 1.5), slot('Maths', 'Matrices & determinants', 2), slot('Chemistry', 'Organic recap set', 1.25)]],
  ['Mock', 'Mock + gentle review', [slot('Physics', 'JEE Full Mock 2', 3), slot('Maths', 'Maths pacing review', 1.5), slot('Chemistry', 'Inorganic flashcards', 1)]],
  ['Study', 'Patch weak spots', [slot('Physics', 'EMI', 1.5), slot('Maths', 'Sequences & series', 2), slot('Chemistry', 'Electrochemistry recap', 1.25)]],
  ['Study', 'Calm confidence', [slot('Physics', 'AC circuits', 1.5), slot('Maths', 'Integration drills', 2), slot('Chemistry', 'Equilibrium revision', 1.25)]],
  ['Mock', 'Final sprint mock', [slot('Physics', 'JEE Full Mock 3', 3), slot('Maths', 'Weak area patch-up', 1.5), slot('Chemistry', 'Formula recall', 1)]],
  ['Mock', 'Back-to-back practice', [slot('Physics', 'JEE Full Mock 4', 3), slot('Physics', 'Speed set', 1.25), slot('Chemistry', 'NCERT recall', 1)]],
  ['Mock', 'Composure under time', [slot('Physics', 'JEE Full Mock 5', 3), slot('Maths', 'Pacing drills', 1.5), slot('Chemistry', 'Mistake journal clean-up', 1)]],
  ['Mock', 'Last mock, lighter evening', [slot('Physics', 'JEE Full Mock 6', 3), slot('Chemistry', 'Light revision mix', 1), slot('Physics', 'Rest early and reset', 0.5)]],
  ['Revision', 'Trust the revision', [slot('Physics', 'Ray optics', 1.5), slot('Maths', 'Probability recap', 1.5), slot('Chemistry', 'Named reactions sprint', 1.25)]],
  ['Exam', 'JEE day', [slot('Physics', 'Gentle warm-up and breath', 0.5), slot('Physics', 'JEE Main exam', 3), slot('Chemistry', 'Unwind and be proud', 1)]],
];

const phase2 = [
  ['Study', 'Fresh chapter, new doors', [slot('Physics', 'Modern physics', 1.5), slot('Maths', 'Vectors & 3D recap', 1.5), slot('Chemistry', 'Coordination compounds quick recall', 1)]],
  ['Revision', 'Option-building mode', [slot('Physics', 'Wave optics', 1.5), slot('Maths', 'P&C mixed questions', 1.5), slot('Chemistry', 'Solutions & kinetics mixed set', 1.25)]],
  ['Revision', 'Private exam rhythm', [slot('Physics', 'Current electricity recap', 1.5), slot('Maths', 'Complex numbers drills', 1.5), slot('Chemistry', 'Inorganic - p block flashcards', 1)]],
  ['Exam', 'VITEEE day', [slot('Maths', 'VIT formula glance', 0.5), slot('Maths', 'VITEEE exam', 3), slot('Physics', 'Light reset walk', 0.5)]],
  ['Study', 'Recover and keep flowing', [slot('Physics', 'Ray optics revision', 1.25), slot('Maths', 'Probability sprint', 1.5), slot('Chemistry', 'Electrochemistry problem set', 1.25)]],
  ['Revision', 'MET brush-up', [slot('Physics', 'Capacitors recap', 1.25), slot('Maths', 'Matrices & determinants recap', 1.5), slot('Chemistry', 'Organic mechanisms refresh', 1.25)]],
  ['Exam', 'Manipal day', [slot('Maths', 'Warm-up questions', 0.5), slot('Maths', 'Manipal entrance exam', 3), slot('Chemistry', 'Slow evening reset', 0.75)]],
  ['Mock', 'BITSAT mock', [slot('Maths', 'BITSAT Full Mock', 3), slot('Physics', 'Score review + timing notes', 1.25), slot('Chemistry', 'Fast revision deck', 1)]],
  ['Revision', 'Bits of speed work', [slot('Physics', 'Modern physics quick wins', 1.25), slot('Maths', 'Sequences & series speed set', 1.5), slot('Chemistry', 'Named reactions lightning recap', 1)]],
  ['Exam', 'Amrita day', [slot('Physics', 'Calm start', 0.5), slot('Physics', 'Amrita exam', 3), slot('Chemistry', 'Music and rest', 0.75)]],
  ['Revision', 'Stay warm, not tense', [slot('Physics', 'Magnetic effects recap', 1.25), slot('Maths', 'Coordinate geometry mixed set', 1.5), slot('Chemistry', 'Inorganic - d block quick pass', 1)]],
  ['Rest', 'Breathe and reset', [slot('Physics', 'Formula card walk-through', 0.5), slot('Maths', 'Easy confidence set', 1), slot('Chemistry', 'Early night', 0.5)]],
  ['Exam', 'SRMJEEE day', [slot('Maths', 'Short warm-up', 0.5), slot('Maths', 'SRMJEEE exam', 3), slot('Physics', 'Gentle wind-down', 0.5)]],
  ['Revision', 'COMEDK tune-up', [slot('Physics', 'Work energy power recap', 1.25), slot('Maths', 'Algebra speed round', 1.5), slot('Chemistry', 'Chemical equilibrium recap', 1.25)]],
  ['Exam', 'BITSAT day', [slot('Maths', 'BITS warm-up', 0.5), slot('Maths', 'BITSAT exam', 3), slot('Chemistry', 'Reset and celebrate effort', 0.75)]],
  ['Revision', 'COMEDK eve', [slot('Physics', 'Electrostatics recap', 1.25), slot('Maths', 'Probability + P&C mix', 1.5), slot('Chemistry', 'Coordination compounds recap', 1)]],
  ['Exam', 'COMEDK day', [slot('Maths', 'Gentle warm-up', 0.5), slot('Maths', 'COMEDK exam', 3), slot('Physics', 'Evening reset and snacks', 0.75)]],
];

const phase3 = [
  ['Study', 'EAPCET home stretch starts', [slot('Physics', 'State-board formula sheet + Current electricity', 1.5), slot('Maths', 'Algebra sprint', 1.75), slot('Chemistry', 'Coordination compounds recap', 1.25)]],
  ['Study', 'Build range again', [slot('Physics', 'Thermodynamics + Kinetic theory', 1.5), slot('Maths', 'Calculus drills', 1.75), slot('Chemistry', 'Physical chemistry formulas', 1.25)]],
  ['Revision', 'Steady second wind', [slot('Physics', 'Gravitation + Work energy power recap', 1.25), slot('Maths', 'Probability refresh', 1.5), slot('Chemistry', 'Organic conversion map', 1)]],
  ['Study', 'High-yield day', [slot('Physics', 'Modern physics', 1.5), slot('Maths', 'Vectors & 3D timed set', 1.75), slot('Chemistry', 'Electrochemistry recap', 1.25)]],
  ['Revision', 'Formula-first day', [slot('Physics', 'Thermo and motion formula pass', 1.25), slot('Maths', 'Matrices quick drills', 1.5), slot('Chemistry', 'p-block quick revision', 1)]],
  ['Mock', 'EAPCET mock', [slot('Maths', 'EAPCET Full Mock', 3), slot('Physics', 'Review with calm eyes', 1.25), slot('Chemistry', 'Reset and note wins', 1)]],
  ['Study', 'Use the mock wisely', [slot('Physics', 'Ray optics + Wave optics', 1.5), slot('Maths', 'Coordinate geometry mixed set', 1.75), slot('Chemistry', 'Solutions & kinetics recap', 1.25)]],
  ['Study', 'Confidence stack', [slot('Physics', 'Electrostatics + Capacitors', 1.5), slot('Maths', 'Sequences & series', 1.5), slot('Chemistry', 'Organic mechanisms refresh', 1.25)]],
  ['Rest', 'Keep the mind light', [slot('Physics', 'Formula cards only', 0.5), slot('Maths', 'Easy mixed quiz', 1), slot('Chemistry', 'Walk, music, reset', 0.5)]],
  ['Revision', 'Clean up the edges', [slot('Physics', 'Magnetic effects + EMI', 1.5), slot('Maths', 'Complex numbers recap', 1.5), slot('Chemistry', 'd-block + coordination recall', 1.25)]],
  ['Study', 'Final strong push', [slot('Physics', 'AC circuits', 1.25), slot('Maths', 'Integration speed drills', 1.75), slot('Chemistry', 'Equilibrium recap', 1.25)]],
  ['Revision', 'Gentle landing', [slot('Physics', 'Full formula round', 1), slot('Maths', 'Previous paper snippets', 1.25), slot('Chemistry', 'Sleep-early light revision', 0.75)]],
  ['Exam', 'EAPCET day', [slot('Maths', 'Warm-up and breathe', 0.5), slot('Maths', 'EAPCET exam', 3), slot('Chemistry', 'Celebrate 50 days of showing up', 1)]],
];

const mockDays = [
  { dayId: 6, examName: 'JEE Mock 1', questionBankKey: 'jee_mock_1' },
  { dayId: 12, examName: 'JEE Mock 2', questionBankKey: 'jee_mock_2' },
  { dayId: 15, examName: 'JEE Mock 3', questionBankKey: 'jee_mock_3' },
  { dayId: 16, examName: 'JEE Mock 4', questionBankKey: 'jee_mock_4' },
  { dayId: 17, examName: 'JEE Mock 5', questionBankKey: 'jee_mock_5' },
  { dayId: 18, examName: 'JEE Mock 6', questionBankKey: 'jee_mock_6' },
  { dayId: 28, examName: 'BITSAT Mock', questionBankKey: 'bitsat_mock_1' },
  { dayId: 43, examName: 'EAPCET Mock', questionBankKey: 'eapcet_mock_1' },
];

const examLabels = {
  20: 'JEE Main',
  24: 'VITEEE',
  27: 'Manipal Entrance Test',
  30: 'Amrita Entrance Exam',
  33: 'SRMJEEE',
  35: 'BITSAT',
  37: 'COMEDK',
  50: 'EAPCET',
};

const iso = (date) => formatISO(date, { representation: 'date' });

const buildPhase = (templates, startIndex, startDate, phaseLabel) =>
  templates.map(([type, subject_focus, slotsList], offset) => {
    const id = startIndex + offset;
    const date = addDays(startDate, id - 1);

    return {
      id,
      date: iso(date),
      phase: phaseLabel,
      type,
      subject_focus,
      slots: slotsList.map((entry, slotIndex) => ({
        id: `${id}-${slotIndex + 1}`,
        period: ['Morning', 'Afternoon', 'Evening'][slotIndex],
        ...entry,
      })),
      dadsNote: dadNotes[id] || '',
      winsToday: [],
      examLabel: examLabels[id] || '',
    };
  });

const buildTopics = (startDate) =>
  SUBJECT_ORDER.reduce((acc, subject) => {
    acc[subject] = SUBJECTS[subject].topics.map((topic, index) => ({
      id: `${subject.toLowerCase()}-${index + 1}`,
      name: topic,
      status: 'Not started',
      confidence: 'Low',
      confidenceHistory: [{ date: iso(startDate), level: 'Low' }],
      updatedAt: iso(startDate),
    }));
    return acc;
  }, {});

const buildMocks = (startDate) =>
  mockDays.map(({ dayId, examName, questionBankKey }, index) => ({
    id: `mock-${index + 1}`,
    dayId,
    date: iso(addDays(startDate, dayId - 1)),
    examName,
    questionBankKey,
    totalScore: '',
    maxScore: '',
    physics: '',
    maths: '',
    chemistry: '',
    percentile: '',
    timeTaken_mins: '',
    accuracy: '',
    questionsAttempted: '',
    questionsSkipped: '',
    finishedPaper: false,
    mistakeType: 'Concept gap',
    subjectMistakes: {
      Physics: 'Concept gap',
      Maths: 'Concept gap',
      Chemistry: 'Concept gap',
    },
    keyMistakes: '',
    status: 'Pending',
  }));

export const createInitialState = (today = new Date()) => {
  const startDate = startOfDay(today);
  const days = [
    ...buildPhase(phase1, 1, startDate, 'Phase 1'),
    ...buildPhase(phase2, 21, startDate, 'Phase 2'),
    ...buildPhase(phase3, 38, startDate, 'Phase 3'),
  ];

  return {
    version: 2,
    studentName: '',
    startDate: iso(startDate),
    days,
    mocks: buildMocks(startDate),
    mockAttempts: {},
    topics: buildTopics(startDate),
    ui: {
      celebratedMilestones: [],
    },
  };
};
