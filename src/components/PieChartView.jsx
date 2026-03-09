import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { normalizePieData } from '../utils/layoutUtils';

const COLORS = [
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#22d3ee',
  '#34d399',
  '#fb923c',
  '#f43f5e',
  '#8b5cf6',
  '#14b8a6',
  '#f97316',
];

const RADIAN = Math.PI / 180;

function renderLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) {
  const radius = innerRadius + (outerRadius - innerRadius) * 1.4;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.05) return null;

  return (
    <text
      x={x}
      y={y}
      fill="#a0a0b8"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      fontSize={12}
      fontFamily="Inter"
    >
      {name} ({(percent * 100).toFixed(0)}%)
    </text>
  );
}

export default function PieChartView({ data }) {
  const chartData = useMemo(() => normalizePieData(data), [data]);
  const total = useMemo(
    () => chartData.reduce((sum, d) => sum + d.value, 0),
    [chartData]
  );

  return (
    <div className="chart-wrapper">
      <h2 className="chart-title">Distribution Overview</h2>
      <p className="chart-subtitle">
        {chartData.length} categories · Total: {total.toLocaleString()}
      </p>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={140}
              innerRadius={60}
              dataKey="value"
              label={renderLabel}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
              stroke="rgba(15, 15, 26, 0.4)"
              strokeWidth={2}
            >
              {chartData.map((_, i) => (
                <Cell
                  key={i}
                  fill={COLORS[i % COLORS.length]}
                  style={{ filter: 'drop-shadow(0 0 6px rgba(99,102,241,0.3))' }}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'rgba(30, 30, 55, 0.95)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                color: '#f0f0f5',
                fontFamily: 'Inter',
                fontSize: '13px',
              }}
              formatter={(value, name) => [value.toLocaleString(), name]}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => (
                <span style={{ color: '#a0a0b8', fontSize: '12px', fontFamily: 'Inter' }}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
