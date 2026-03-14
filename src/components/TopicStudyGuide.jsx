import { BookOpenText, ExternalLink, GraduationCap, Lightbulb, Target } from 'lucide-react';
import { SUBJECTS } from '../data/seed';
import { getTopicResource } from '../data/topicResources';

const secondaryPillClass =
  'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/92 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm';

const TopicStudyGuide = ({ topicName, subject, variant = 'panel' }) => {
  const resource = getTopicResource(topicName, subject);

  if (!resource) {
    return null;
  }

  const subjectPalette = SUBJECTS[resource.subject] || SUBJECTS.Physics;
  const panelTone =
    variant === 'panel'
      ? {
          background: `${subjectPalette.soft}88`,
          border: `${subjectPalette.color}24`,
        }
      : null;

  if (variant === 'shortcut') {
    return (
      <div className="mt-3 rounded-[18px] border border-slate-200/80 bg-slate-50/80 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Here's what to open — then close it and practise.
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-sm transition hover:brightness-[0.98]"
            href={resource.video.url}
            rel="noreferrer"
            style={{
              backgroundColor: `${subjectPalette.soft}`,
              borderColor: `${subjectPalette.color}2e`,
              color: subjectPalette.color,
            }}
            target="_blank"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            {resource.video.tutor}
            <ExternalLink className="h-3 w-3" />
          </a>
          <span className={secondaryPillClass}>
            <BookOpenText className="h-3.5 w-3.5 text-slate-500" />
            {resource.book.name} · {resource.book.chapter}
          </span>
          {resource.pyq.url ? (
            <a
              className={secondaryPillClass}
              href={resource.pyq.url}
              rel="noreferrer"
              target="_blank"
            >
              <Target className="h-3.5 w-3.5 text-slate-500" />
              {resource.pyq.source}
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>
          ) : (
            <span className={secondaryPillClass}>
              <Target className="h-3.5 w-3.5 text-slate-500" />
              {resource.pyq.source}
            </span>
          )}
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-slate-500">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{resource.tip}</span>
        </p>
      </div>
    );
  }

  return (
    <div
      className="mt-4 rounded-[22px] border p-4"
      style={panelTone || undefined}
    >
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Here's what to open — then close it and practise.
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-sm transition hover:brightness-[0.98]"
          href={resource.video.url}
          rel="noreferrer"
          style={{
            backgroundColor: `${subjectPalette.soft}`,
            borderColor: `${subjectPalette.color}2e`,
            color: subjectPalette.color,
          }}
          target="_blank"
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span>
            {resource.video.title}
            <span className="ml-1 opacity-75">· {resource.video.tutor}</span>
          </span>
          <ExternalLink className="h-3 w-3" />
        </a>

        <span className={secondaryPillClass}>
          <BookOpenText className="h-3.5 w-3.5 text-slate-500" />
          <span>
            {resource.book.name} · {resource.book.chapter}
            {resource.book.exercise ? ` · ${resource.book.exercise}` : ''}
          </span>
        </span>

        {resource.pyq.url ? (
          <a
            className={secondaryPillClass}
            href={resource.pyq.url}
            rel="noreferrer"
            target="_blank"
          >
            <Target className="h-3.5 w-3.5 text-slate-500" />
            <span>{resource.pyq.source}</span>
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>
        ) : (
          <span className={secondaryPillClass}>
            <Target className="h-3.5 w-3.5 text-slate-500" />
            {resource.pyq.source}
          </span>
        )}
      </div>

      <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-slate-500">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>{resource.tip}</span>
      </p>
    </div>
  );
};

export default TopicStudyGuide;
