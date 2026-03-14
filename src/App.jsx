import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import ConfettiBurst from './components/ConfettiBurst';
import WelcomeScreen from './components/WelcomeScreen';
import { useAppContext } from './context/AppContext';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const MocksPage = lazy(() => import('./pages/MocksPage'));
const MockAttemptPage = lazy(() => import('./pages/MockAttemptPage'));
const MockReviewPage = lazy(() => import('./pages/MockReviewPage'));
const TopicsPage = lazy(() => import('./pages/TopicsPage'));
const InsightsPage = lazy(() => import('./pages/InsightsPage'));

const App = () => {
  const { state, celebrationMilestone } = useAppContext();

  if (!state.studentName) {
    return <WelcomeScreen />;
  }

  return (
    <>
      {celebrationMilestone ? <ConfettiBurst milestone={celebrationMilestone} /> : null}
      <AppShell>
        <Suspense
          fallback={
            <div className="card-surface p-8">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Warming up your space</div>
              <div className="mt-3 text-2xl text-slate-800">Just bringing in the next view...</div>
            </div>
          }
        >
          <Routes>
            <Route
              path="/"
              element={<DashboardPage />}
            />
            <Route
              path="/schedule"
              element={<SchedulePage />}
            />
            <Route
              path="/mocks"
              element={<MocksPage />}
            />
            <Route
              path="/mocks/:mockId/take"
              element={<MockAttemptPage />}
            />
            <Route
              path="/mocks/:mockId/review"
              element={<MockReviewPage />}
            />
            <Route
              path="/topics"
              element={<TopicsPage />}
            />
            <Route
              path="/insights"
              element={<InsightsPage />}
            />
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </Suspense>
      </AppShell>
    </>
  );
};

export default App;
