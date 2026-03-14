import { BookOpen, CalendarRange, ChartLine, House, NotebookPen } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Home', icon: House },
  { to: '/schedule', label: 'Schedule', icon: CalendarRange },
  { to: '/mocks', label: 'Mocks', icon: NotebookPen },
  { to: '/topics', label: 'Topics', icon: BookOpen },
  { to: '/insights', label: 'Insights', icon: ChartLine },
];

const AppShell = ({ children }) => {
  const location = useLocation();
  const inMockFocusMode = /^\/mocks\/[^/]+\/(take|review)$/.test(location.pathname);

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-24 lg:pb-0">
      {inMockFocusMode ? null : (
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-float absolute left-[-8rem] top-12 h-64 w-64 rounded-full bg-amber-200/35 blur-3xl" />
          <div className="animate-float absolute right-[-7rem] top-1/3 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl [animation-delay:1.2s]" />
          <div className="animate-float absolute bottom-16 left-1/4 h-56 w-56 rounded-full bg-violet-200/22 blur-3xl [animation-delay:2.2s]" />
        </div>
      )}

      <div className={`mx-auto flex min-h-screen gap-6 px-4 py-4 sm:px-6 lg:px-8 lg:py-8 ${inMockFocusMode ? 'max-w-[1800px]' : 'max-w-[1600px]'}`}>
        <aside className={`sticky top-8 hidden h-[calc(100vh-4rem)] w-[292px] shrink-0 lg:block ${inMockFocusMode ? 'hidden' : ''}`}>
          <div className="card-surface flex h-full flex-col justify-between p-6">
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">
                  Study Companion
                </div>
                <div>
                  <h1 className="text-3xl text-balance text-slate-800">A cozy little corner for exam season</h1>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Built with love by Dad, so every check-in feels grounding, warm, and encouraging.
                  </p>
                </div>
              </div>

              <nav className="space-y-2">
                {navItems.map(({ to, label, icon: Icon }) => {
                  const active = location.pathname === to;
                  return (
                    <NavLink
                      key={to}
                      className={`nav-pill ${active ? 'nav-pill-active' : 'nav-pill-idle'}`}
                      to={to}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="soft-panel space-y-3 bg-gradient-to-br from-white to-amber-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">Today’s vibe</p>
              <p className="text-lg text-slate-800">Small steps count. Calm counts too.</p>
              <p className="text-sm leading-6 text-slate-500">
                Use the app like a study lamp, not a spotlight. It is here to help you feel steady.
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="space-y-6 lg:space-y-8">{children}</div>
        </main>
      </div>

      {inMockFocusMode ? null : (
        <nav className="fixed inset-x-3 bottom-3 z-30 rounded-[28px] border border-white/70 bg-white/92 p-2 shadow-[0_24px_70px_-28px_rgba(15,23,42,0.35)] backdrop-blur lg:hidden">
          <div className="grid grid-cols-5 gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <NavLink
                  key={to}
                  className={`flex flex-col items-center gap-1 rounded-[20px] px-2 py-2 text-[11px] font-medium transition ${
                    active ? 'bg-slate-900 text-white' : 'text-slate-500'
                  }`}
                  to={to}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};

export default AppShell;
