import { CheckCircle2, Clock3, PencilLine, PlayCircle, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { hasTopicResource } from '../data/topicResources';
import TopicStudyGuide from './TopicStudyGuide';

const subjectPalette = {
  Physics: { bg: 'rgba(59,130,246,0.12)', fg: '#1d4ed8', border: 'rgba(59,130,246,0.18)' },
  Maths: { bg: 'rgba(139,92,246,0.12)', fg: '#6d28d9', border: 'rgba(139,92,246,0.18)' },
  Chemistry: { bg: 'rgba(16,185,129,0.12)', fg: '#047857', border: 'rgba(16,185,129,0.18)' },
};

const slotCopy = {
  Pending: { label: 'Pending', button: 'Start session', Icon: PlayCircle },
  'In Progress': { label: 'In progress', button: 'Mark as done', Icon: Clock3 },
  Done: { label: 'Done', button: 'Set up again', Icon: RotateCcw },
};

const SlotCard = ({ dayId, slot, compact = false, showNotes = false }) => {
  const { actions } = useAppContext();
  const [animateDone, setAnimateDone] = useState(false);
  const previousStatus = useRef(slot.status);
  const palette = subjectPalette[slot.subject] || subjectPalette.Physics;
  const stateCopy = slotCopy[slot.status];
  const ActionIcon = stateCopy.Icon;
  const [showGuide, setShowGuide] = useState(false);
  const resourceAvailable = hasTopicResource(slot.topic, slot.subject);

  useEffect(() => {
    if (previousStatus.current !== 'Done' && slot.status === 'Done') {
      setAnimateDone(true);
      const timeout = window.setTimeout(() => setAnimateDone(false), 350);
      return () => window.clearTimeout(timeout);
    }

    previousStatus.current = slot.status;
    return undefined;
  }, [slot.status]);

  useEffect(() => {
    previousStatus.current = slot.status;
  }, [slot.status]);

  return (
    <div
      className={`rounded-[24px] border p-4 transition duration-300 ${compact ? 'space-y-3' : 'space-y-4'} ${
        slot.status === 'Done'
          ? 'border-emerald-100 bg-emerald-50/90'
          : 'border-slate-200/80 bg-white/90'
      } ${animateDone ? 'animate-slot-pop' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span
            className="subject-badge"
            style={{
              backgroundColor: palette.bg,
              color: palette.fg,
              border: `1px solid ${palette.border}`,
            }}
          >
            {slot.subject}
          </span>
          <h3 className={`mt-3 text-lg text-slate-800 ${slot.status === 'Done' ? 'line-through decoration-emerald-500/70' : ''}`}>
            {slot.topic}
          </h3>
          {resourceAvailable ? (
            <button
              className="mt-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
              onClick={() => setShowGuide((current) => !current)}
              type="button"
            >
              Study guide →
            </button>
          ) : null}
        </div>

        <div
          className="rounded-full px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: slot.status === 'Done' ? 'rgba(16,185,129,0.14)' : 'rgba(148,163,184,0.12)',
            color: slot.status === 'Done' ? '#047857' : '#475569',
          }}
        >
          {stateCopy.label}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <span className="inline-flex items-center gap-2">
          <Clock3 className="h-4 w-4" />
          {slot.duration_hrs} hrs
        </span>
        <span className="inline-flex items-center gap-2">
          <PencilLine className="h-4 w-4" />
          {slot.period}
        </span>
      </div>

      {showGuide ? (
        <TopicStudyGuide
          subject={slot.subject}
          topicName={slot.topic}
        />
      ) : null}

      {showNotes ? (
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Quick note</span>
          <textarea
            className="subtle-input min-h-24 resize-none"
            onChange={(event) => actions.updateSlotNotes(dayId, slot.id, event.target.value)}
            placeholder="Anything to remember from this session?"
            value={slot.notes}
          />
        </label>
      ) : null}

      <button
        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
          slot.status === 'Done'
            ? 'bg-white text-slate-700 shadow-sm hover:bg-slate-50'
            : slot.status === 'In Progress'
              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
              : 'bg-slate-900 text-white hover:bg-slate-800'
        }`}
        onClick={() => actions.cycleSlotStatus(dayId, slot.id)}
        type="button"
      >
        <ActionIcon className="h-4 w-4" />
        {stateCopy.button}
        {slot.status === 'Done' ? <CheckCircle2 className="h-4 w-4" /> : null}
      </button>
    </div>
  );
};

export default SlotCard;
