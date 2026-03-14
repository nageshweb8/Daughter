import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { startOfDay } from 'date-fns';
import { createInitialState } from '../data/seed';
import {
  APP_STORAGE_KEY,
  getConfidenceTimeline,
  getCurrentDayNumber,
  getDominantMistakeInsight,
  getExamCountdown,
  getLatestMockSignal,
  getMistakeBreakdown,
  getMockTrendData,
  getMotivationalMessage,
  getRecentWins,
  getSillyErrorTrend,
  getStreakSummary,
  getSubjectMistakeBreakdown,
  getSubjectProgress,
  getTimelineFootnote,
  getTodayGreeting,
  getWeakTopics,
  getWeeklyHighConfidenceMoves,
} from '../utils/selectors';

const AppContext = createContext(null);

const loadState = () => {
  try {
    const raw = window.localStorage.getItem(APP_STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1) {
      const fresh = createInitialState();
      return { ...fresh, studentName: parsed?.studentName || '' };
    }
    return parsed;
  } catch {
    return createInitialState();
  }
};

export const AppProvider = ({ children }) => {
  const [state, setState] = useState(() => loadState());
  const [celebrationMilestone, setCelebrationMilestone] = useState(null);
  const today = startOfDay(new Date());
  const currentDayNumber = getCurrentDayNumber(state.startDate, today);
  const todayDay = state.days[currentDayNumber - 1] || state.days[0];

  useEffect(() => {
    window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!celebrationMilestone) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setCelebrationMilestone(null), 1500);
    return () => window.clearTimeout(timeout);
  }, [celebrationMilestone]);

  const checkMilestone = (nextState) => {
    const nextCurrentDay = getCurrentDayNumber(nextState.startDate, today);
    const streakSummary = getStreakSummary(nextState.days, nextCurrentDay, today);
    const milestones = [5, 10, 15, 20];
    const hitMilestone = milestones.find(
      (milestone) =>
        streakSummary.streak === milestone &&
        !nextState.ui.celebratedMilestones.includes(milestone),
    );

    if (!hitMilestone) {
      return nextState;
    }

    setCelebrationMilestone(hitMilestone);

    return {
      ...nextState,
      ui: {
        ...nextState.ui,
        celebratedMilestones: [...nextState.ui.celebratedMilestones, hitMilestone],
      },
    };
  };

  const updateState = (updater) => {
    setState((current) => {
      const next = updater(current);
      return checkMilestone(next);
    });
  };

  const actions = useMemo(
    () => ({
      setStudentName(name) {
        updateState((current) => ({ ...current, studentName: name.trim() }));
      },
      cycleSlotStatus(dayId, slotId) {
        updateState((current) => ({
          ...current,
          days: current.days.map((day) => {
            if (day.id !== dayId) {
              return day;
            }

            return {
              ...day,
              slots: day.slots.map((slot) => {
                if (slot.id !== slotId) {
                  return slot;
                }

                const statuses = ['Pending', 'In Progress', 'Done'];
                const nextStatus = statuses[(statuses.indexOf(slot.status) + 1) % statuses.length];
                return {
                  ...slot,
                  status: nextStatus,
                };
              }),
            };
          }),
        }));
      },
      updateSlotNotes(dayId, slotId, notes) {
        updateState((current) => ({
          ...current,
          days: current.days.map((day) =>
            day.id !== dayId
              ? day
              : {
                  ...day,
                  slots: day.slots.map((slot) =>
                    slot.id !== slotId ? slot : { ...slot, notes },
                  ),
                },
          ),
        }));
      },
      addWin(dayId, win) {
        updateState((current) => ({
          ...current,
          days: current.days.map((day) =>
            day.id !== dayId
              ? day
              : {
                  ...day,
                  winsToday: [...day.winsToday, win.trim()],
                },
          ),
        }));
      },
      removeWin(dayId, indexToRemove) {
        updateState((current) => ({
          ...current,
          days: current.days.map((day) =>
            day.id !== dayId
              ? day
              : {
                  ...day,
                  winsToday: day.winsToday.filter((_, index) => index !== indexToRemove),
                },
          ),
        }));
      },
      updateMock(mockId, patch) {
        updateState((current) => ({
          ...current,
          mocks: current.mocks.map((mock) =>
            mock.id !== mockId ? mock : { ...mock, ...patch },
          ),
        }));
      },
      updateTopic(subject, topicId, patch) {
        updateState((current) => ({
          ...current,
          topics: {
            ...current.topics,
            [subject]: current.topics[subject].map((topic) => {
              if (topic.id !== topicId) {
                return topic;
              }

              const updatedTopic = {
                ...topic,
                ...patch,
                updatedAt: patch.updatedAt || topic.updatedAt,
              };

              if (patch.confidence && patch.confidence !== topic.confidence) {
                updatedTopic.confidenceHistory = [
                  ...topic.confidenceHistory,
                  { date: patch.updatedAt, level: patch.confidence },
                ];
              }

              return updatedTopic;
            }),
          },
        }));
      },
    }),
    [today],
  );

  const derived = useMemo(() => {
    const streakSummary = getStreakSummary(state.days, currentDayNumber, today);
    const latestMockSignal = getLatestMockSignal(state.mocks);
    const weeklyHighConfidenceMoves = getWeeklyHighConfidenceMoves(state.topics, today);
    const subjectProgress = getSubjectProgress(state.topics);

    return {
      currentDayNumber,
      todayDay,
      streakSummary,
      latestMockSignal,
      weeklyHighConfidenceMoves,
      motivationalMessage: getMotivationalMessage({
        currentDayNumber,
        streakSummary,
        latestMockSignal,
        weeklyHighConfidenceMoves,
      }),
      recentWins: getRecentWins(state.days, currentDayNumber),
      subjectProgress,
      weakTopics: getWeakTopics(state.topics),
      mockTrendData: getMockTrendData(state.mocks),
      mistakeBreakdown: getMistakeBreakdown(state.mocks),
      dominantMistakeInsight: getDominantMistakeInsight(state.mocks),
      subjectMistakeBreakdown: getSubjectMistakeBreakdown(state.mocks),
      sillyErrorTrend: getSillyErrorTrend(state.mocks),
      confidenceTimeline: getConfidenceTimeline(state.topics, state.startDate),
      lowConfidenceFootnote: getTimelineFootnote(state.topics),
      countdowns: {
        jee: getExamCountdown(state.days, 20, today),
        eapcet: getExamCountdown(state.days, 50, today),
      },
      greeting: getTodayGreeting(state.studentName, today),
    };
  }, [currentDayNumber, state, today, todayDay]);

  const value = useMemo(
    () => ({
      state,
      today,
      celebrationMilestone,
      actions,
      ...derived,
    }),
    [actions, celebrationMilestone, derived, state, today],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
