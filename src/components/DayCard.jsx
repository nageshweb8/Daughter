import { ChevronDown, Sparkles } from 'lucide-react';
import DadNoteCard from './DadNoteCard';
import SlotCard from './SlotCard';
import WinsCard from './WinsCard';
import { formatLongDate } from '../utils/selectors';

const typePalette = {
  Study: 'bg-blue-50 text-blue-700 border-blue-100',
  Mock: 'bg-amber-50 text-amber-700 border-amber-100',
  Revision: 'bg-teal-50 text-teal-700 border-teal-100',
  Exam: 'bg-rose-50 text-rose-700 border-rose-100',
  Rest: 'bg-slate-100 text-slate-600 border-slate-200',
};

const DayCard = ({ day, expanded, onToggle, isToday }) => {
  const doneCount = day.slots.filter((slot) => slot.status === 'Done').length;

  return (
    <div
      className={`card-surface scroll-mt-28 overflow-hidden transition duration-300 ${
        isToday ? 'ring-2 ring-amber-200' : ''
      }`}
      id={`day-card-${day.id}`}
    >
      <button
        className="w-full px-5 py-5 text-left sm:px-6"
        onClick={onToggle}
        type="button"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Day {day.id} · {formatLongDate(day.date)}
              </span>
              {isToday ? (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                  Today
                </span>
              ) : null}
              <span className={`pill ${typePalette[day.type]}`}>{day.type}</span>
              {day.examLabel ? <span className="pill border-rose-100 bg-rose-50 text-rose-700">{day.examLabel}</span> : null}
            </div>
            <h3 className="text-2xl text-slate-800">{day.subject_focus}</h3>
            <div className="flex flex-wrap gap-2">
              {day.slots.map((slot) => (
                <span key={slot.id} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                  {slot.period}: {slot.topic}
                </span>
              ))}
            </div>
            {day.dadsNote ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-700">
                <Sparkles className="h-4 w-4" />
                {day.dadsNote.length > 88 ? `${day.dadsNote.slice(0, 88)}...` : day.dadsNote}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-4 self-start lg:self-center">
            <div className="rounded-[22px] bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {doneCount} of {day.slots.length} slots marked done
            </div>
            <div className={`rounded-full border border-slate-200 p-2 text-slate-500 transition ${expanded ? 'rotate-180' : ''}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </div>
        </div>
      </button>

      {expanded ? (
        <div className="animate-fade-up space-y-5 border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="grid gap-4 xl:grid-cols-3">
            {day.slots.map((slot) => (
              <SlotCard
                key={slot.id}
                compact
                dayId={day.id}
                showNotes
                slot={slot}
              />
            ))}
          </div>
          <DadNoteCard note={day.dadsNote} />
          <WinsCard day={day} showRecent={false} title="Wins from this day ✨" />
        </div>
      ) : null}
    </div>
  );
};

export default DayCard;
