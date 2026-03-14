import { ChevronDown, Plus, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';
import { formatLongDate } from '../utils/selectors';

const WinsCard = ({ day, recentWins = [], title = 'Your wins today ✨', showRecent = true }) => {
  const { actions } = useAppContext();
  const [text, setText] = useState('');

  const addWin = () => {
    if (!text.trim()) {
      return;
    }

    actions.addWin(day.id, text);
    setText('');
    toast.success('✨ Nice!');
  };

  return (
    <div className="celebration-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-white/90 p-3 text-emerald-600 shadow-sm">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">What went well today? Anything counts.</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          className="subtle-input flex-1 border-emerald-100 bg-white/95 focus:border-emerald-200 focus:ring-emerald-100"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addWin();
            }
          }}
          placeholder="What went well today? (anything counts)"
          value={text}
        />
        <button
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          onClick={addWin}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Add win
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {day.winsToday.length > 0 ? (
          day.winsToday.map((win, index) => (
            <span
              key={`${day.id}-win-${index}`}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/95 px-4 py-2 text-sm text-emerald-900 shadow-sm"
            >
              {win}
              <button
                className="rounded-full p-1 text-emerald-600 transition hover:bg-emerald-100"
                onClick={() => actions.removeWin(day.id, index)}
                type="button"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))
        ) : (
          <p className="rounded-full bg-white/90 px-4 py-2 text-sm text-slate-500">
            No wins logged yet today — what went well? Even small things count.
          </p>
        )}
      </div>

      {showRecent && recentWins.length > 0 ? (
        <details className="mt-5 rounded-[20px] border border-white/80 bg-white/65 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-slate-700">
            <span>Recent wins</span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </summary>
          <div className="mt-4 space-y-4">
            {recentWins.map((recentDay) => (
              <div key={`recent-${recentDay.id}`} className="rounded-2xl bg-white/85 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Day {recentDay.id} · {formatLongDate(recentDay.date)}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentDay.winsToday.map((win, index) => (
                    <span key={`${recentDay.id}-${index}`} className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-900">
                      {win}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
};

export default WinsCard;
