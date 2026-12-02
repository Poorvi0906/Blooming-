import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const RUBRIC_LABELS = {
  1: 'Emerging',
  2: 'Developing',
  3: 'Confident',
  4: 'Flourishing',
};

export function AreaSummaryCards({ areaSummary = [] }) {
  return (
    <section className="stat-grid">
      {areaSummary.map((item) => (
        <article key={item.area} className="stat-card">
          <div className="stat-label">{item.area}</div>
          <div className="stat-value">
            {item.averageLevel !== null ? `${item.averageLevel} / 4` : 'Not yet observed'}
          </div>
          <div className="stat-sub">
            {item.observationCount} observation{item.observationCount === 1 ? '' : 's'}
            {item.averageLevel !== null
              ? ` (${RUBRIC_LABELS[Math.round(item.averageLevel)] || ''})`
              : ''}
          </div>
        </article>
      ))}
    </section>
  );
}

export function DevelopmentalBarChart({ areaSummary = [] }) {
  const observed = areaSummary.filter((a) => a.averageLevel !== null);

  if (observed.length === 0) {
    return (
      <div className="card empty-state">
        <p>No developmental observations recorded yet to chart.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Observed Developmental Areas (1–4 Scale)</h3>
      <div style={{ width: '100%', height: 280, marginTop: '0.75rem' }}>
        <ResponsiveContainer>
          <BarChart data={observed} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="area" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 4]} ticks={[1, 2, 3, 4]} />
            <Tooltip />
            <Bar dataKey="averageLevel" name="Avg Level" fill="#2f7d6b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ProgressTrendChart({ progressTrend = [] }) {
  if (progressTrend.length === 0) {
    return (
      <div className="card empty-state">
        <p>Historical trend will appear once observations are logged across dates.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Progress Trend Over Time</h3>
      <div style={{ width: '100%', height: 280, marginTop: '0.75rem' }}>
        <ResponsiveContainer>
          <LineChart data={progressTrend} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis domain={[1, 4]} ticks={[1, 2, 3, 4]} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="averageLevel"
              name="Avg Level"
              stroke="#e89b3c"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ActivityCategoryChart({ byCategory = [] }) {
  if (byCategory.length === 0) {
    return (
      <div className="card empty-state">
        <p>No activity participation recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Activity Participation by Category</h3>
      <div style={{ width: '100%', height: 260, marginTop: '0.75rem' }}>
        <ResponsiveContainer>
          <BarChart data={byCategory} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" name="Sessions" fill="#e89b3c" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function EducationalDisclaimer({ text }) {
  return (
    <div className="alert" style={{ background: 'var(--color-accent-soft)', color: '#7c4a0a' }}>
      <strong>Note:</strong>{' '}
      {text ||
        'Educational progress insights only. These observations support learning and are not clinical or medical diagnoses.'}
    </div>
  );
}
