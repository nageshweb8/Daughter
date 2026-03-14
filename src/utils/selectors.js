import {
  addDays,
  differenceInCalendarDays,
  format,
  isAfter,
  isBefore,
  isEqual,
  parseISO,
  startOfDay,
} from 'date-fns';
import { SUBJECT_ORDER } from '../data/seed';
import { REVIEW_MISTAKE_TYPES, normalizeMistakeType } from './mockEngine';

export const APP_STORAGE_KEY = 'jee-study-companion-state-v1';

export const MISTAKE_TYPES = REVIEW_MISTAKE_TYPES;

export const MISTAKE_TIPS = {
  'Concept gap': 'Use Claude to re-explain the concept and do 5 fresh problems on it.',
  'Calculation mistake': 'Do a 10-question working-steps drill and slow down just enough to write cleaner intermediate steps.',
  'Time pressure': 'Do 10-question timed sprints daily — set a 12-minute timer.',
  'Careless mistake': 'In the next mock, circle back to check the last 5 answers before submitting.',
};

const todayLike = (now = new Date()) => startOfDay(now);

export const getCurrentDayNumber = (startDate, now = new Date()) => {
  const base = parseISO(startDate);
  return Math.min(50, Math.max(1, differenceInCalendarDays(todayLike(now), base) + 1));
};

export const formatLongDate = (date) => format(parseISO(date), 'EEE, MMM d');

export const formatFullDate = (date) => format(parseISO(date), 'EEEE, MMMM d');

export const getExamCountdown = (days, dayId, now = new Date()) => {
  const examDay = days.find((day) => day.id === dayId);
  if (!examDay) {
    return 0;
  }
  return differenceInCalendarDays(parseISO(examDay.date), todayLike(now));
};

export const getDayActivity = (day, now = new Date()) => {
  const dayDate = parseISO(day.date);
  const currentDate = todayLike(now);
  const hasDoneSlot = day.slots.some((slot) => slot.status === 'Done');
  const hasWin = day.winsToday.length > 0;
  const autoCounts =
    ['Exam', 'Rest'].includes(day.type) &&
    (isBefore(dayDate, currentDate) || isEqual(dayDate, currentDate));

  return hasDoneSlot || hasWin || autoCounts;
};

const calculateStreakEndingAt = (days, endDayId, now = new Date()) => {
  let streak = 0;

  for (let index = endDayId; index >= 1; index -= 1) {
    const day = days[index - 1];
    if (!day || !getDayActivity(day, now)) {
      break;
    }
    streak += 1;
  }

  return streak;
};

export const getStreakSummary = (days, currentDayNumber, now = new Date()) => {
  const currentDay = days[currentDayNumber - 1];
  const currentActive = currentDay ? getDayActivity(currentDay, now) : false;
  const streak = calculateStreakEndingAt(days, currentDayNumber, now);
  const previousStreak = calculateStreakEndingAt(days, currentDayNumber - 1, now);

  return {
    streak,
    currentActive,
    broken: !currentActive && previousStreak >= 2,
  };
};

export const getRecentWins = (days, currentDayNumber) =>
  days
    .slice(Math.max(0, currentDayNumber - 4), currentDayNumber - 1)
    .filter((day) => day.winsToday.length > 0)
    .reverse()
    .slice(0, 3);

export const getSubjectProgress = (topics) =>
  SUBJECT_ORDER.map((subject) => {
    const items = topics[subject] || [];
    const done = items.filter((topic) => topic.status === 'Done').length;
    const high = items.filter((topic) => topic.confidence === 'High').length;

    return {
      subject,
      done,
      high,
      total: items.length,
    };
  });

export const getWeakTopics = (topics) =>
  SUBJECT_ORDER.flatMap((subject) =>
    (topics[subject] || []).map((topic) => ({
      ...topic,
      subject,
      priority:
        topic.confidence === 'Low' && topic.status !== 'Done'
          ? 0
          : topic.status === 'Not started'
            ? 1
            : topic.confidence === 'Low'
              ? 2
              : 3,
    })),
  )
    .filter((topic) => topic.priority < 3)
    .sort((left, right) => left.priority - right.priority)
    .slice(0, 3);

export const getTakenMocks = (mocks) =>
  mocks
    .filter((mock) => mock.status === 'Taken')
    .sort((left, right) => left.dayId - right.dayId);

export const getLatestMockSignal = (mocks) => {
  const takenMocks = getTakenMocks(mocks);

  if (takenMocks.length === 0) {
    return { type: 'none' };
  }

  if (takenMocks.length === 1) {
    return { type: 'first-mock' };
  }

  const previous = takenMocks[takenMocks.length - 2];
  const latest = takenMocks[takenMocks.length - 1];
  const previousTotal = Number(previous.totalScore || 0);
  const latestTotal = Number(latest.totalScore || 0);
  const totalDelta = latestTotal - previousTotal;

  const subjectDeltas = [
    {
      subject: 'Physics',
      delta: Number(latest.physics || 0) - Number(previous.physics || 0),
    },
    {
      subject: 'Maths',
      delta: Number(latest.maths || 0) - Number(previous.maths || 0),
    },
    {
      subject: 'Chemistry',
      delta: Number(latest.chemistry || 0) - Number(previous.chemistry || 0),
    },
  ].sort((left, right) => right.delta - left.delta);

  if (totalDelta > 0) {
    return {
      type: 'improved',
      totalDelta,
      subject: subjectDeltas[0]?.subject || 'overall',
      subjectDelta: subjectDeltas[0]?.delta || totalDelta,
    };
  }

  if (totalDelta < 0) {
    return {
      type: 'dropped',
      totalDelta,
    };
  }

  return { type: 'steady' };
};

export const getWeeklyHighConfidenceMoves = (topics, now = new Date()) => {
  const limit = todayLike(now);
  const weekStart = addDays(limit, -6);

  return SUBJECT_ORDER.flatMap((subject) =>
    (topics[subject] || [])
      .filter((topic) =>
        topic.confidenceHistory.some((entry) => {
          const date = parseISO(entry.date);
          return (
            entry.level === 'High' &&
            (isAfter(date, weekStart) || isEqual(date, weekStart)) &&
            (isBefore(date, limit) || isEqual(date, limit))
          );
        }),
      )
      .map((topic) => ({ ...topic, subject })),
  );
};

export const getMotivationalMessage = ({
  currentDayNumber,
  streakSummary,
  latestMockSignal,
  weeklyHighConfidenceMoves,
}) => {
  if (currentDayNumber === 20) {
    return 'This is your day. Walk in calm. Everything you need is already inside you. 💙';
  }

  if (currentDayNumber === 19) {
    return 'Tomorrow you show them what 20 days of effort looks like. Sleep well tonight.';
  }

  if (currentDayNumber === 21) {
    return 'JEE is done. Now collect more options. Each exam is a new door.';
  }

  if (currentDayNumber === 38) {
    return 'EAPCET time — this is your home ground. State board advantage is real.';
  }

  if (weeklyHighConfidenceMoves.length > 3) {
    return `You've mastered ${weeklyHighConfidenceMoves.length} more topics this week. That's real progress.`;
  }

  if (streakSummary.broken) {
    return 'Rest days are part of preparation too. Back at it today — no guilt needed.';
  }

  if (latestMockSignal.type === 'improved') {
    return `Your ${latestMockSignal.subject} score jumped +${latestMockSignal.subjectDelta}! That preparation is showing.`;
  }

  if (latestMockSignal.type === 'dropped') {
    return "One mock doesn't define the trend. Focus on the pattern, not one number.";
  }

  if (latestMockSignal.type === 'first-mock') {
    return 'First mock done. Now you know exactly what to work on.';
  }

  if (currentDayNumber >= 15 && currentDayNumber <= 18) {
    return "This is where it counts. You've done the work. Trust it.";
  }

  if (currentDayNumber >= 6 && currentDayNumber <= 10 && streakSummary.streak >= 3) {
    return 'Look at that streak! Your brain is in study mode now.';
  }

  if (currentDayNumber >= 2 && currentDayNumber <= 5) {
    return "You're building momentum. The habit is forming.";
  }

  if (currentDayNumber === 1) {
    return "Every expert started exactly where you are today. Let's go. 🚀";
  }

  return 'One session at a time. You’re doing better than you think.';
};

export const getMockTrendData = (mocks) =>
  getTakenMocks(mocks).map((mock, index, all) => ({
    name: `${index + 1}`,
    exam: mock.examName,
    total: Number(mock.totalScore || 0),
    physics: Number(mock.physics || 0),
    maths: Number(mock.maths || 0),
    chemistry: Number(mock.chemistry || 0),
    delta: index === 0 ? 0 : Number(mock.totalScore || 0) - Number(all[index - 1].totalScore || 0),
  }));

export const getMistakeBreakdown = (mocks) => {
  const counts = MISTAKE_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {});

  getTakenMocks(mocks).forEach((mock) => {
    counts[normalizeMistakeType(mock.mistakeType)] += 1;
  });

  return MISTAKE_TYPES.map((type) => ({ name: type, value: counts[type] }));
};

export const getSubjectMistakeBreakdown = (mocks) =>
  SUBJECT_ORDER.map((subject) => {
    const counts = MISTAKE_TYPES.reduce((acc, type) => {
      acc[type] = 0;
      return acc;
    }, {});

    getTakenMocks(mocks).forEach((mock) => {
      const type = normalizeMistakeType(mock.subjectMistakes?.[subject] || mock.mistakeType);
      counts[type] += 1;
    });

    return {
      subject,
      ...counts,
    };
  });

export const getDominantMistakeInsight = (mocks) => {
  const breakdown = getMistakeBreakdown(mocks).sort((left, right) => right.value - left.value);
  const dominant = breakdown[0];

  if (!dominant || dominant.value === 0) {
    return {
      dominantType: '',
      copy: 'As your mock notes fill in, this section will turn them into gentle patterns you can use.',
    };
  }

  const copyMap = {
    'Concept gap': 'Most of your mistakes are Concept gaps — useful signal, because this shows you exactly what to revisit next.',
    'Calculation mistake': 'Calculation mistakes are showing up most — that usually improves nicely with slower, cleaner working for a few rounds.',
    'Time pressure': 'Time pressure is showing up most — that usually improves fast once the timing rhythm clicks.',
    'Careless mistake': 'Careless mistakes are leading right now — good news, because those are often the quickest points to win back.',
  };

  return {
    dominantType: dominant.name,
    copy: copyMap[dominant.name],
  };
};

export const getCarelessMistakeTrend = (mocks) => {
  const takenMocks = getTakenMocks(mocks);
  const entries = takenMocks.map((mock, index) => ({
    name: `${index + 1}`,
    careless: normalizeMistakeType(mock.mistakeType) === 'Careless mistake' ? 1 : 0,
  }));

  const early = entries
    .slice(0, Math.ceil(entries.length / 2))
    .reduce((sum, item) => sum + item.careless, 0);
  const late = entries
    .slice(Math.ceil(entries.length / 2))
    .reduce((sum, item) => sum + item.careless, 0);

  return {
    entries,
    direction:
      late < early ? 'down' : late > early ? 'up' : 'steady',
  };
};

const getTopicConfidenceOnDate = (topic, date) => {
  const history = [...topic.confidenceHistory].sort((left, right) => left.date.localeCompare(right.date));
  let level = history[0]?.level || 'Low';

  history.forEach((entry) => {
    if (entry.date <= date) {
      level = entry.level;
    }
  });

  return level;
};

export const getConfidenceTimeline = (topics, startDate) => {
  const base = parseISO(startDate);

  return Array.from({ length: 50 }, (_, index) => {
    const date = format(addDays(base, index), 'MMM d');
    const isoDate = format(addDays(base, index), 'yyyy-MM-dd');

    const entry = { date };
    SUBJECT_ORDER.forEach((subject) => {
      entry[subject] = (topics[subject] || []).filter(
        (topic) => getTopicConfidenceOnDate(topic, isoDate) === 'High',
      ).length;
    });
    return entry;
  });
};

export const getTodayGreeting = (studentName, now = new Date()) => {
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return studentName ? `${greeting}, ${studentName}` : `${greeting}`;
};

export const getTimelineFootnote = (topics) =>
  SUBJECT_ORDER.reduce((sum, subject) => sum + (topics[subject] || []).filter((topic) => topic.confidence === 'Low').length, 0);
