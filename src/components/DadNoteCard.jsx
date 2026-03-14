import { MailOpen } from 'lucide-react';

const DadNoteCard = ({ note }) => {
  if (!note) {
    return null;
  }

  return (
    <div className="rounded-[28px] border border-amber-200/70 bg-gradient-to-br from-amber-50 to-rose-50 p-6 shadow-[0_20px_48px_-32px_rgba(245,158,11,0.35)]">
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-white/90 p-3 text-amber-600 shadow-sm">
          <MailOpen className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">Dad’s note</div>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">{note}</p>
        </div>
      </div>
    </div>
  );
};

export default DadNoteCard;
