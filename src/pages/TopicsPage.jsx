import { format } from 'date-fns';
import { Fragment, useState } from 'react';
import { BookMarked } from 'lucide-react';
import TopicStudyGuide from '../components/TopicStudyGuide';
import { useAppContext } from '../context/AppContext';
import { SUBJECTS, SUBJECT_ORDER } from '../data/seed';
import { hasTopicResource } from '../data/topicResources';

const statusClasses = {
  'Not started': 'bg-slate-100 text-slate-600',
  'In progress': 'bg-amber-50 text-amber-700',
  Done: 'bg-emerald-50 text-emerald-700',
};

const confidenceClasses = {
  Low: 'bg-rose-100 text-rose-700 border-rose-200',
  Medium: 'bg-amber-100 text-amber-700 border-amber-200',
  High: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

const TopicsPage = () => {
  const { state, actions } = useAppContext();
  const [activeSubject, setActiveSubject] = useState('Physics');
  const [expandedGuideTopicId, setExpandedGuideTopicId] = useState(null);
  const topics = state.topics[activeSubject];
  const doneCount = topics.filter((topic) => topic.status === 'Done').length;
  const todayStamp = format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="space-y-8">
      <section className="card-surface p-6 sm:p-8">
        <h1 className="text-4xl text-slate-800">Topic tracker</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-500">
          Track coverage and confidence side by side. The idea is to make your growth visible, not to crowd the screen with pressure.
        </p>
      </section>

      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap gap-3">
          {SUBJECT_ORDER.map((subject) => (
            <button
              key={subject}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                activeSubject === subject
                  ? 'text-white shadow-[0_18px_42px_-24px_rgba(15,23,42,0.4)]'
                  : 'bg-slate-100 text-slate-600'
              }`}
              onClick={() => {
                setActiveSubject(subject);
                setExpandedGuideTopicId(null);
              }}
              style={
                activeSubject === subject
                  ? { background: `linear-gradient(135deg, ${SUBJECTS[subject].color}, ${SUBJECTS[subject].soft})` }
                  : undefined
              }
              type="button"
            >
              {subject}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[24px] border border-slate-200/80 bg-slate-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{activeSubject} overview</div>
              <div className="mt-2 text-lg text-slate-800">
                {doneCount} of {topics.length} topics done
              </div>
            </div>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: `${(doneCount / topics.length) * 100}%`,
                background: `linear-gradient(90deg, ${SUBJECTS[activeSubject].color} 0%, ${SUBJECTS[activeSubject].soft} 100%)`,
              }}
            />
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[24px] border border-slate-200/80">
          <div className="hidden grid-cols-[1.35fr_0.9fr_1fr_0.8fr] bg-slate-50/80 px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 lg:grid">
            <div>Topic</div>
            <div>Status</div>
            <div>Confidence</div>
            <div>Last updated</div>
          </div>
          <div className="divide-y divide-slate-100">
            {topics.map((topic) => (
              <Fragment key={topic.id}>
                <div className="grid gap-4 bg-white/95 px-5 py-5 lg:grid-cols-[1.35fr_0.9fr_1fr_0.8fr] lg:items-center">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="text-base font-medium text-slate-800">{topic.name}</div>
                      {hasTopicResource(topic.name, activeSubject) ? (
                        <button
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
                          onClick={() =>
                            setExpandedGuideTopicId((current) =>
                              current === topic.id ? null : topic.id,
                            )
                          }
                          type="button"
                        >
                          <BookMarked className="h-3.5 w-3.5" />
                          Guide
                        </button>
                      ) : null}
                    </div>
                    <div className="mt-2 flex items-center gap-2 lg:hidden">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[topic.status]}`}>
                        {topic.status}
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${confidenceClasses[topic.confidence]}`}>
                        {topic.confidence}
                      </span>
                    </div>
                  </div>

                  <div>
                    <select
                      className="subtle-input"
                      onChange={(event) =>
                        actions.updateTopic(activeSubject, topic.id, {
                          status: event.target.value,
                          updatedAt: todayStamp,
                        })
                      }
                      value={topic.status}
                    >
                      <option>Not started</option>
                      <option>In progress</option>
                      <option>Done</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['Low', 'Medium', 'High'].map((level) => (
                      <button
                        key={`${topic.id}-${level}`}
                        className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${confidenceClasses[level]} ${
                          topic.confidence === level ? 'ring-2 ring-offset-2 ring-slate-200' : 'opacity-60'
                        }`}
                        onClick={() =>
                          actions.updateTopic(activeSubject, topic.id, {
                            confidence: level,
                            updatedAt: todayStamp,
                          })
                        }
                        type="button"
                      >
                        {level}
                      </button>
                    ))}
                  </div>

                  <div className="text-sm text-slate-500">{topic.updatedAt}</div>
                </div>

                {expandedGuideTopicId === topic.id ? (
                  <div className="bg-white/95 px-5 pb-5">
                    <TopicStudyGuide
                      subject={activeSubject}
                      topicName={topic.name}
                    />
                  </div>
                ) : null}
              </Fragment>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <h2 className="section-title">Confidence heatmap</h2>
          <p className="mt-1 text-sm text-slate-500">Each tile holds the current feeling for a topic. You should be able to scan growth at a glance.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {topics.map((topic) => (
              <div
                key={`heat-${topic.id}`}
                className={`rounded-[22px] border p-4 ${confidenceClasses[topic.confidence]}`}
              >
                <div className="text-sm font-semibold">{topic.name}</div>
                <div className="mt-2 text-xs uppercase tracking-[0.18em]">{topic.confidence}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default TopicsPage;
