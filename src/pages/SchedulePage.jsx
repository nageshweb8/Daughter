import { useEffect, useMemo, useState } from 'react';
import DayCard from '../components/DayCard';
import { useAppContext } from '../context/AppContext';

const SchedulePage = () => {
  const { state, currentDayNumber } = useAppContext();
  const [expandedDayId, setExpandedDayId] = useState(currentDayNumber);

  useEffect(() => {
    const element = document.getElementById(`day-card-${currentDayNumber}`);
    element?.scrollIntoView({ block: 'center' });
  }, [currentDayNumber]);

  const phases = useMemo(
    () => [
      { title: 'Phase 1 — JEE Sprint (Days 1–20)', days: state.days.slice(0, 20) },
      { title: 'Phase 2 — Private Exams (Days 21–37)', days: state.days.slice(20, 37) },
      { title: 'Phase 3 — EAPCET (Days 38–50)', days: state.days.slice(37, 50) },
    ],
    [state.days],
  );

  return (
    <div className="space-y-8">
      <section className="card-surface p-6 sm:p-8">
        <h1 className="text-4xl text-slate-800">The full 50-day runway</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-500">
          Everything is grouped into three calm phases. Today is highlighted so it is easy to find your footing right away.
        </p>
      </section>

      {phases.map((phase) => (
        <section key={phase.title} className="space-y-4">
          <div className="px-1">
            <h2 className="section-title">{phase.title}</h2>
          </div>
          <div className="space-y-4">
            {phase.days.map((day) => (
              <DayCard
                key={day.id}
                day={day}
                expanded={expandedDayId === day.id}
                isToday={day.id === currentDayNumber}
                onToggle={() => setExpandedDayId((current) => (current === day.id ? null : day.id))}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default SchedulePage;
