import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { startOfDay } from 'date-fns';
import { createInitialState, SUBJECT_ORDER } from '../data/seed';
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
  getCarelessMistakeTrend,
  getStreakSummary,
  getSubjectMistakeBreakdown,
  getSubjectProgress,
  getTimelineFootnote,
  getTodayGreeting,
  getWeakTopics,
  getWeeklyHighConfidenceMoves,
} from '../utils/selectors';
import {
  createMockAttempt,
  normalizeMistakeType,
  summarizeMockAttempt,
} from '../utils/mockEngine';

const AppContext = createContext(null);

const migrateState = (savedState) => {
  const freshState = createInitialState();
  const savedMocks = Array.isArray(savedState?.mocks) ? savedState.mocks : [];
  const savedAttempts = savedState?.mockAttempts || {};

  const mocks = freshState.mocks.map((freshMock) => {
    const savedMock = savedMocks.find((mock) => mock.id === freshMock.id) || {};

    return {
      ...freshMock,
      ...savedMock,
      questionBankKey: savedMock.questionBankKey || freshMock.questionBankKey,
      mistakeType: normalizeMistakeType(savedMock.mistakeType || freshMock.mistakeType),
      subjectMistakes: SUBJECT_ORDER.reduce((acc, subject) => {
        acc[subject] = normalizeMistakeType(
          savedMock.subjectMistakes?.[subject] || freshMock.subjectMistakes[subject],
        );
        return acc;
      }, {}),
      status:
        savedMock.status === 'Taken' || savedMock.status === 'In Progress'
          ? savedMock.status
          : 'Pending',
      accuracy: savedMock.accuracy ?? freshMock.accuracy,
      questionsAttempted: savedMock.questionsAttempted ?? freshMock.questionsAttempted,
      questionsSkipped: savedMock.questionsSkipped ?? freshMock.questionsSkipped,
    };
  });

  const mockAttempts = Object.fromEntries(
    Object.entries(savedAttempts).map(([mockId, attempt]) => {
      const matchingMock = mocks.find((mock) => mock.id === mockId);

      return [
        mockId,
        {
          ...attempt,
          questionBankKey: attempt.questionBankKey || matchingMock?.questionBankKey,
          currentQuestionIndex: attempt.currentQuestionIndex || 0,
          answers: attempt.answers || {},
          markedForReviewIds: attempt.markedForReviewIds || [],
          autoSubmitted: Boolean(attempt.autoSubmitted),
          mistakeTags: Object.fromEntries(
            Object.entries(attempt.mistakeTags || {}).map(([questionId, mistakeType]) => [
              questionId,
              normalizeMistakeType(mistakeType),
            ]),
          ),
        },
      ];
    }),
  );

  const mocksWithAttemptStatus = mocks.map((mock) => {
    const attempt = mockAttempts[mock.id];
    if (attempt && !attempt.submittedAt && mock.status !== 'Taken') {
      return {
        ...mock,
        status: 'In Progress',
      };
    }

    return mock;
  });

  return {
    ...freshState,
    ...savedState,
    version: 2,
    days: savedState?.days || freshState.days,
    mocks: mocksWithAttemptStatus,
    mockAttempts,
    topics: savedState?.topics || freshState.topics,
    ui: {
      ...freshState.ui,
      ...savedState?.ui,
      celebratedMilestones: savedState?.ui?.celebratedMilestones || [],
    },
  };
};

const loadState = () => {
  try {
    const raw = window.localStorage.getItem(APP_STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    const parsed = JSON.parse(raw);
    return migrateState(parsed);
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
      startMockAttempt(mockId, questionBankKey) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          const nextAttempt =
            existingAttempt && !existingAttempt.submittedAt
              ? existingAttempt
              : createMockAttempt({ mockId, questionBankKey });

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: nextAttempt,
            },
            mocks: current.mocks.map((mock) =>
              mock.id !== mockId
                ? mock
                : {
                    ...mock,
                    questionBankKey: questionBankKey || mock.questionBankKey,
                    status: mock.status === 'Taken' ? 'Taken' : 'In Progress',
                  },
            ),
          };
        });
      },
      setMockCurrentQuestion(mockId, currentQuestionIndex) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          if (!existingAttempt) {
            return current;
          }

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: {
                ...existingAttempt,
                currentQuestionIndex,
              },
            },
          };
        });
      },
      answerMockQuestion(mockId, questionId, answerIndex) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          if (!existingAttempt || existingAttempt.submittedAt) {
            return current;
          }

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: {
                ...existingAttempt,
                answers: {
                  ...existingAttempt.answers,
                  [questionId]: answerIndex,
                },
              },
            },
          };
        });
      },
      clearMockAnswer(mockId, questionId) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          if (!existingAttempt || existingAttempt.submittedAt) {
            return current;
          }

          const nextAnswers = { ...existingAttempt.answers };
          delete nextAnswers[questionId];

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: {
                ...existingAttempt,
                answers: nextAnswers,
              },
            },
          };
        });
      },
      toggleMockQuestionReview(mockId, questionId) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          if (!existingAttempt || existingAttempt.submittedAt) {
            return current;
          }

          const alreadyMarked = existingAttempt.markedForReviewIds.includes(questionId);
          const markedForReviewIds = alreadyMarked
            ? existingAttempt.markedForReviewIds.filter((id) => id !== questionId)
            : [...existingAttempt.markedForReviewIds, questionId];

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: {
                ...existingAttempt,
                markedForReviewIds,
              },
            },
          };
        });
      },
      submitMockAttempt(mockId, questionBank, options = {}) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          if (!existingAttempt || existingAttempt.submittedAt) {
            return current;
          }

          const summary = summarizeMockAttempt(
            questionBank,
            existingAttempt,
            options.submittedAt || new Date().toISOString(),
          );

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: {
                ...existingAttempt,
                submittedAt: summary.submittedAt,
                autoSubmitted: Boolean(options.autoSubmitted),
                mistakeTags: summary.mistakeTags,
                results: summary.results,
              },
            },
            mocks: current.mocks.map((mock) =>
              mock.id !== mockId
                ? mock
                : {
                    ...mock,
                    ...summary.mockPatch,
                    status: 'Taken',
                  },
            ),
          };
        });
      },
      updateMockReviewTag(mockId, questionBank, questionId, mistakeType) {
        updateState((current) => {
          const existingAttempt = current.mockAttempts[mockId];
          if (!existingAttempt) {
            return current;
          }

          const nextAttempt = {
            ...existingAttempt,
            mistakeTags: {
              ...existingAttempt.mistakeTags,
              [questionId]: normalizeMistakeType(mistakeType),
            },
          };
          const summary = summarizeMockAttempt(
            questionBank,
            nextAttempt,
            existingAttempt.submittedAt || new Date().toISOString(),
          );

          return {
            ...current,
            mockAttempts: {
              ...current.mockAttempts,
              [mockId]: {
                ...nextAttempt,
                submittedAt: summary.submittedAt,
                results: summary.results,
                mistakeTags: summary.mistakeTags,
              },
            },
            mocks: current.mocks.map((mock) =>
              mock.id !== mockId
                ? mock
                : {
                    ...mock,
                    ...summary.mockPatch,
                  },
            ),
          };
        });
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
      carelessMistakeTrend: getCarelessMistakeTrend(state.mocks),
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
