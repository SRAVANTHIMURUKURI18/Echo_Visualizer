import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { normalizeBarData } from '../utils/layoutUtils';

const COLORS = [
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#22d3ee',
  '#34d399',
  '#fb923c',
  '#f43f5e',
  '#8b5cf6',
];

export default function BarChartView({ data }) {
  const { items, numericKeys } = useMemo(() => normalizeBarData(data), [data]);

  return (
    <div className="chart-wrapper">
      <h2 className="chart-title">Comparative Analysis</h2>
      <p className="chart-subtitle">
        {items.length} records · {numericKeys.length} metric
        {numericKeys.length !== 1 ? 's' : ''}
      </p>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={items} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: '#a0a0b8', fontSize: 12, fontFamily: 'Inter' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#6b6b85', fontSize: 12, fontFamily: 'Inter' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: 'rgba(30, 30, 55, 0.95)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                color: '#f0f0f5',
                fontFamily: 'Inter',
                fontSize: '13px',
              }}
              cursor={{ fill: 'rgba(99,102,241,0.06)' }}
            />
            <Legend
              formatter={(value) => (
                <span style={{ color: '#a0a0b8', fontSize: '12px', fontFamily: 'Inter' }}>
                  {value}
                </span>
              )}
            />
            {numericKeys.map((key, i) => (
              <Bar
                key={key}
                dataKey={key}
                fill={COLORS[i % COLORS.length]}
                radius={[4, 4, 0, 0]}
                animationDuration={800}
                animationEasing="ease-out"
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
