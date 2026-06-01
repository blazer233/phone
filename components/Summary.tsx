'use client';

import { TrendingUp, Smartphone, Globe2, AlertCircle } from 'lucide-react';

interface SummaryProps {
  total: number;
  brandCount: number;
  regionCount: number;
  errorMsg?: string | null;
}

const Summary = ({ total, brandCount, regionCount, errorMsg }: SummaryProps) => {
  if (errorMsg) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
      >
        <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">数据加载失败</p>
          <p className="mt-1 whitespace-pre-line">{errorMsg}</p>
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: '当前筛选下新机总数',
      value: total,
      icon: Smartphone,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: '涉及品牌数',
      value: brandCount,
      icon: TrendingUp,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      label: '覆盖海外区域',
      value: regionCount,
      icon: Globe2,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className={`rounded-xl ${c.bg} p-3`}>
              <Icon className={`h-6 w-6 ${c.color}`} aria-hidden />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className="mt-0.5 text-2xl font-bold text-slate-900">{c.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Summary;
