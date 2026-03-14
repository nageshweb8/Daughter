import { Flame, Sparkles } from 'lucide-react';
import DadNoteCard from '../components/DadNoteCard';
import SlotCard from '../components/SlotCard';
import TopicStudyGuide from '../components/TopicStudyGuide';
import WinsCard from '../components/WinsCard';
import { useAppContext } from '../context/AppContext';
import { SUBJECTS } from '../data/seed';
import { getTopicResource } from '../data/topicResources';
import { formatFullDate } from '../utils/selectors';

const countdownCopy = (days, label) => {
  if (days > 0) {
    return `${label} in ${days} days`;
  }

  if (days === 0) {
    return `${label} today`;
  }

  return `${label} done`;
};

const DashboardPage = () => {
  const {
    greeting,
    currentDayNumber,
    todayDay,
    motivationalMessage,
    streakSummary,
    countdowns,
    recentWins,
    subjectProgress,
    weakTopics,
  } = useAppContext();

  return (
    <div className="space-y-6 lg:space-y-8">
      <section className="card-surface overflow-hidden p-6 sm:p-8">
        <div className="grid gap-8 xl:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500 shadow-sm">
              <Sparkles className="h-4 w-4 text-amber-500" />
              {greeting}
            </div>

            <h1 className="mt-4 text-4xl text-balance text-slate-800 sm:text-5xl">
              Day {currentDayNumber} of 50 · {formatFullDate(todayDay.date)}
            </h1>

            <div className="mt-5 rounded-[24px] border border-amber-200/70 bg-gradient-to-r from-amber-50 to-rose-50 p-5 shadow-[0_18px_40px_-30px_rgba(245,158,11,0.4)]">
              <p className="text-lg leading-8 text-slate-700">{motivationalMessage}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {streakSummary.streak >= 2 ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                  <Flame className="h-4 w-4 text-amber-300" />
                  {streakSummary.streak}-day streak
                </span>
              ) : null}
              <span className="pill border-blue-100 bg-blue-50 text-blue-700">
                {countdownCopy(countdowns.jee, 'JEE')}
              </span>
              <span className="pill border-emerald-100 bg-emerald-50 text-emerald-700">
                {countdownCopy(countdowns.eapcet, 'EAPCET')}
              </span>
            </div>
          </div>

          <div className="soft-panel bg-gradient-to-br from-white to-slate-50 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Today’s focus</div>
            <h2 className="mt-3 text-2xl text-slate-800">{todayDay.subject_focus}</h2>
            <div className="mt-5 space-y-3">
              {todayDay.slots.map((slot) => {
                const resource = getTopicResource(slot.topic, slot.subject);

                return (
                  <div key={slot.id} className="rounded-[20px] bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{slot.period}</div>
                    <div className="mt-2 text-base text-slate-800">{slot.topic}</div>
                    <div className="mt-1 text-sm text-slate-500">
                      {slot.subject} · {slot.duration_hrs} hrs
                    </div>
                    {resource ? (
                      <a
                        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
                        href={resource.video.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Study guide →
                      </a>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <DadNoteCard note={todayDay.dadsNote} />

      <section className="space-y-4">
        <div>
          <h2 className="section-title">Today’s slots</h2>
          <p className="mt-1 text-sm text-slate-500">Three gentle anchors for the day. Move them along however the day unfolds.</p>
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          {todayDay.slots.map((slot) => (
            <SlotCard
              key={slot.id}
              dayId={todayDay.id}
              slot={slot}
            />
          ))}
        </div>
      </section>

      <WinsCard day={todayDay} recentWins={recentWins} />

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card-surface p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="section-title">Subject progress</h2>
              <p className="mt-1 text-sm text-slate-500">A steady view of what you have already covered.</p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {subjectProgress.map((item) => {
              const subject = SUBJECTS[item.subject];
              const width = `${(item.done / item.total) * 100}%`;
              return (
                <div key={item.subject}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-base font-semibold text-slate-800">{item.subject}</div>
                    <div className="text-sm text-slate-500">
                      {item.done} of {item.total} topics done
                    </div>
                  </div>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-[width] duration-700 ease-out"
                      style={{
                        width,
                        background: `linear-gradient(90deg, ${subject.color} 0%, ${subject.soft} 100%)`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-surface p-6 sm:p-7">
          <h2 className="section-title">Topics that could use some love 💙</h2>
          <p className="mt-1 text-sm text-slate-500">These are your biggest score opportunities.</p>
          <div className="mt-6 space-y-4">
            {weakTopics.map((topic) => (
              <div key={topic.id} className="rounded-[22px] border border-slate-200/80 bg-white/90 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="subject-badge"
                    style={{
                      backgroundColor: SUBJECTS[topic.subject].soft,
                      color: SUBJECTS[topic.subject].color,
                      border: `1px solid ${SUBJECTS[topic.subject].color}22`,
                    }}
                  >
                    {topic.subject}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {topic.confidence} confidence
                  </span>
                </div>
                <div className="mt-3 text-lg text-slate-800">{topic.name}</div>
                <div className="mt-1 text-sm text-slate-500">
                  {topic.status === 'Not started' ? 'A fresh opportunity' : 'Worth another calm pass'}
                </div>
                <TopicStudyGuide
                  subject={topic.subject}
                  topicName={topic.name}
                  variant="shortcut"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
