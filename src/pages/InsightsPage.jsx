import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '../context/AppContext';
import { MISTAKE_TIPS } from '../utils/selectors';

const mistakeColors = {
  'Concept gap': '#60a5fa',
  'Calculation mistake': '#c084fc',
  'Time pressure': '#f59e0b',
  'Careless mistake': '#fb7185',
};

const subjectLineColors = {
  Physics: '#3B82F6',
  Maths: '#8B5CF6',
  Chemistry: '#10B981',
};

const directionCopy = {
  down: 'Careless mistakes are easing off over recent mocks. That is exactly the kind of trend you want.',
  steady: 'Careless mistakes are holding steady. A small end-of-paper check habit could shift this quickly.',
  up: 'Careless mistakes are showing up a bit more lately. That usually responds well to calmer last-minute review.',
};

const InsightsPage = () => {
  const {
    mistakeBreakdown,
    dominantMistakeInsight,
    subjectMistakeBreakdown,
    carelessMistakeTrend,
    confidenceTimeline,
    weeklyHighConfidenceMoves,
    lowConfidenceFootnote,
  } = useAppContext();

  const dominantType = dominantMistakeInsight.dominantType;

  return (
    <div className="space-y-8">
      <section className="card-surface p-6 sm:p-8">
        <h1 className="text-4xl text-slate-800">Your pattern insights 🔍</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-500">
          This view turns mock notes and confidence changes into calm signals you can use right away.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="chart-frame">
          <h2 className="section-title">Overall mistake breakdown</h2>
          <p className="mt-2 text-sm leading-7 text-slate-500">{dominantMistakeInsight.copy}</p>
          <div className="mt-6 h-80 w-full">
            <ResponsiveContainer>
              <BarChart data={mistakeBreakdown} layout="vertical">
                <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#94a3b8" allowDecimals={false} />
                <YAxis dataKey="name" type="category" width={92} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 14, 14, 0]}>
                  {mistakeBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={mistakeColors[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-frame">
          <h2 className="section-title">Per subject breakdown</h2>
          <p className="mt-1 text-sm text-slate-500">This helps you see which subject tends to produce which kind of friction.</p>
          <div className="mt-6 h-80 w-full">
            <ResponsiveContainer>
              <BarChart data={subjectMistakeBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="subject" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Concept gap" stackId="stack" fill={mistakeColors['Concept gap']} radius={[8, 8, 0, 0]} />
                <Bar dataKey="Calculation mistake" stackId="stack" fill={mistakeColors['Calculation mistake']} />
                <Bar dataKey="Time pressure" stackId="stack" fill={mistakeColors['Time pressure']} />
                <Bar dataKey="Careless mistake" stackId="stack" fill={mistakeColors['Careless mistake']} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="chart-frame">
          <h2 className="section-title">Trend over mocks</h2>
          <p className="mt-2 text-sm leading-7 text-slate-500">{directionCopy[carelessMistakeTrend.direction]}</p>
          <div className="mt-5 rounded-[22px] border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Progress indicator</div>
            <div className="mt-2 text-2xl text-slate-800">
              {carelessMistakeTrend.direction === 'down'
                ? 'Careless mistakes are decreasing'
                : carelessMistakeTrend.direction === 'up'
                  ? 'Careless mistakes are rising a bit'
                  : 'Careless mistakes are staying about level'}
            </div>
          </div>
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer>
              <LineChart data={carelessMistakeTrend.entries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} domain={[0, 1]} />
                <Tooltip />
                <Line dataKey="careless" stroke="#fb7185" strokeWidth={3} type="monotone" name="Careless mistake" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-frame">
          <h2 className="section-title">Actionable next move</h2>
          <p className="mt-1 text-sm text-slate-500">A soft nudge based on the pattern showing up most often.</p>
          <div className="mt-6 rounded-[28px] border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-rose-50 p-6">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
              {dominantType || 'Waiting for mock notes'}
            </div>
            <p className="mt-3 text-xl leading-9 text-slate-800">
              {dominantType
                ? MISTAKE_TIPS[dominantType]
                : 'Once you log a couple of taken mocks, this card will turn them into a practical next step.'}
            </p>
          </div>
        </div>
      </section>

      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-3xl text-slate-800">How your confidence is growing 📈</h2>
            <p className="mt-2 max-w-3xl text-base leading-7 text-slate-500">
              This graph cares only about growth: how many more topics feel solid now than they did on Day 1.
            </p>
          </div>
        </div>

        <div className="mt-6 h-96 w-full">
          <ResponsiveContainer>
            <LineChart data={confidenceTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" minTickGap={28} stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line dataKey="Physics" stroke={subjectLineColors.Physics} strokeWidth={3} dot={false} type="monotone" />
              <Line dataKey="Maths" stroke={subjectLineColors.Maths} strokeWidth={3} dot={false} type="monotone" />
              <Line dataKey="Chemistry" stroke={subjectLineColors.Chemistry} strokeWidth={3} dot={false} type="monotone" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_0.8fr]">
          <div className="celebration-card p-5">
            <h3 className="text-xl text-slate-800">Topics you moved to High confidence this week</h3>
            {weeklyHighConfidenceMoves.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {weeklyHighConfidenceMoves.map((topic) => (
                  <span key={`high-${topic.subject}-${topic.id}`} className="rounded-full border border-emerald-100 bg-white/90 px-4 py-2 text-sm text-emerald-900">
                    {topic.subject}: {topic.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Your next High-confidence move will show up here. One topic at a time is plenty.
              </p>
            )}
          </div>

          <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Small note</div>
            <p className="mt-3 text-base leading-7 text-slate-700">
              {lowConfidenceFootnote} topics are still building confidence. That is normal in a 50-day season and not the headline of the story.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default InsightsPage;
