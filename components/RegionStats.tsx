'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { RegionStat } from '@/lib/types';

interface RegionStatsProps {
  stats: RegionStat[];
}

const RegionStats = ({ stats }: RegionStatsProps) => {
  const data = stats.map((s) => ({ name: s.regionLabel, count: s.count }));

  return (
    <section
      aria-label="区域分布统计"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <header className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">海外区域新机分布</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          按当前筛选条件，各区域上市的新机数量
        </p>
      </header>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#64748b' }}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={50}
            />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
            />
            <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 详细列表 */}
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {stats.map((s) => (
          <li
            key={s.region}
            className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
          >
            <span className="text-sm font-medium text-slate-700">{s.regionLabel}</span>
            <span className="text-sm font-bold text-blue-600">{s.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default RegionStats;
