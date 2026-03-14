import { Heart, Sparkles } from 'lucide-react';
import { startTransition, useState } from 'react';
import { useAppContext } from '../context/AppContext';

const WelcomeScreen = () => {
  const { actions } = useAppContext();
  const [name, setName] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      return;
    }

    startTransition(() => {
      actions.setStudentName(name);
    });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-warm)] px-4 py-12">
      <div className="absolute inset-0">
        <div className="absolute left-[-8rem] top-12 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="absolute right-[-6rem] top-24 h-64 w-64 rounded-full bg-teal-200/45 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl" />
      </div>

      <div className="card-surface relative z-10 w-full max-w-3xl overflow-hidden">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="bg-gradient-to-br from-amber-50 via-white to-rose-50 p-8 sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-amber-700 shadow-sm">
              <Heart className="h-4 w-4" />
              A gift from Dad
            </div>
            <h1 className="mt-6 max-w-xl text-4xl text-balance text-slate-800 sm:text-5xl">
              A warm companion for 50 days of courage, calm, and steady wins.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-500">
              This little app is here to cheer for the effort, hold the plan gently, and remind you how much you are growing.
            </p>
            <div className="mt-8 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <div className="soft-panel bg-white/85 p-4">
                <div className="font-semibold text-slate-800">Your wins stay front and center</div>
                <div className="mt-2 leading-6">Tiny wins count. Big wins count. Both belong here.</div>
              </div>
              <div className="soft-panel bg-white/85 p-4">
                <div className="font-semibold text-slate-800">Progress feels gentle</div>
                <div className="mt-2 leading-6">The app nudges quietly and celebrates loudly.</div>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
              <Sparkles className="h-4 w-4" />
              Let’s set it up
            </div>
            <h2 className="mt-4 text-3xl text-slate-800">What should I call you?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Your name stays only on this device. It just makes the greetings feel more like yours.
            </p>

            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Your name</span>
                <input
                  autoFocus
                  className="subtle-input"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Type your name here"
                  value={name}
                />
              </label>
              <button
                className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                disabled={!name.trim()}
                type="submit"
              >
                Open my study companion
              </button>
            </form>

            <p className="mt-6 text-sm leading-6 text-slate-500">
              From here on, everything saves automatically. No sign-ins, no sharing, no pressure.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
