'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { BrandStat } from '@/lib/types';
import { BRANDS } from '@/lib/regions';

interface BrandStatsProps {
  stats: BrandStat[];
}

const BrandStats = ({ stats }: BrandStatsProps) => {
  const data = stats.filter((s) => s.count > 0);

  return (
    <section
      aria-label="品牌分布统计"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <header className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">品牌新机占比</h2>
        <p className="mt-0.5 text-xs text-slate-500">六大目标厂商在当前筛选范围内的占比</p>
      </header>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          暂无数据
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="brandLabel"
                innerRadius={50}
                outerRadius={85}
                paddingAngle={2}
              >
                {data.map((entry) => {
                  const meta = BRANDS.find((b) => b.key === entry.brand);
                  return <Cell key={entry.brand} fill={meta?.color ?? '#94a3b8'} />;
                })}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                wrapperStyle={{ fontSize: 11 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <ul className="mt-4 space-y-1.5">
        {stats.map((s) => {
          const meta = BRANDS.find((b) => b.key === s.brand);
          return (
            <li
              key={s.brand}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: meta?.color ?? '#94a3b8' }}
                  aria-hidden
                />
                {s.brandLabel}
              </span>
              <span className="text-sm font-bold text-slate-900">{s.count}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default BrandStats;
