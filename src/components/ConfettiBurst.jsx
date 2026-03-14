import { useMemo } from 'react';

const colors = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#14B8A6', '#FB7185'];

const ConfettiBurst = ({ milestone }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, index) => ({
        id: index,
        left: `${Math.random() * 100}%`,
        drift: `${Math.random() * 28 - 14}vw`,
        rotate: `${Math.random() * 520 - 260}deg`,
        delay: `${Math.random() * 0.25}s`,
        duration: `${1.1 + Math.random() * 0.5}s`,
        color: colors[index % colors.length],
        size: `${10 + Math.random() * 12}px`,
      })),
    [],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]" />
      <div className="absolute inset-x-0 top-12 mx-auto flex w-fit items-center justify-center">
        <div className="rounded-full border border-emerald-100 bg-white/95 px-6 py-3 text-center shadow-[0_22px_60px_-30px_rgba(16,185,129,0.5)]">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">Streak milestone</div>
          <div className="mt-1 text-2xl text-slate-800">{milestone}-day streak</div>
        </div>
      </div>

      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece absolute top-0 rounded-sm"
          style={{
            '--confetti-x': piece.left,
            '--confetti-drift': piece.drift,
            '--confetti-rotate': piece.rotate,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            backgroundColor: piece.color,
            width: piece.size,
            height: `${Number.parseFloat(piece.size) * 0.6}px`,
          }}
        />
      ))}
    </div>
  );
};

export default ConfettiBurst;
