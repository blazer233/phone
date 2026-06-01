'use client';

import { Calendar, Globe2, Smartphone, Search, RotateCcw } from 'lucide-react';
import type { BrandKey, RegionKey } from '@/lib/types';
import { BRANDS, REGIONS } from '@/lib/regions';
import { generateYearMonthOptions } from '@/lib/aggregator';
import { cn } from '@/lib/utils';

interface FilterBarProps {
  yearMonth: string;
  brands: BrandKey[];
  regions: RegionKey[];
  keyword: string;
  loading?: boolean;
  onYearMonthChange: (value: string) => void;
  onBrandsChange: (value: BrandKey[]) => void;
  onRegionsChange: (value: RegionKey[]) => void;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
}

const yearMonthOptions = generateYearMonthOptions();

const FilterBar = ({
  yearMonth,
  brands,
  regions,
  keyword,
  loading = false,
  onYearMonthChange,
  onBrandsChange,
  onRegionsChange,
  onKeywordChange,
  onSearch,
  onReset,
}: FilterBarProps) => {
  const handleToggleBrand = (key: BrandKey) => {
    if (brands.includes(key)) {
      onBrandsChange(brands.filter((b) => b !== key));
      return;
    }
    onBrandsChange([...brands, key]);
  };

  const handleToggleRegion = (key: RegionKey) => {
    if (regions.includes(key)) {
      onRegionsChange(regions.filter((r) => r !== key));
      return;
    }
    onRegionsChange([...regions, key]);
  };

  const handleKeywordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSearch();
    }
  };

  return (
    <section
      aria-label="筛选条件"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 月份选择 */}
        <div className="lg:col-span-3">
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
            <Calendar className="h-4 w-4" aria-hidden />
            发售月份
          </label>
          <select
            aria-label="选择发售月份"
            value={yearMonth}
            onChange={(e) => onYearMonthChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">全部月份（2023-至今）</option>
            {yearMonthOptions.map((ym) => (
              <option key={ym} value={ym}>
                {ym}
              </option>
            ))}
          </select>
        </div>

        {/* 关键词搜索 */}
        <div className="lg:col-span-4">
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
            <Search className="h-4 w-4" aria-hidden />
            机型关键词
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            onKeyDown={handleKeywordKeyDown}
            placeholder="例如：Reno12, Galaxy S24, Mi 14（回车搜索）"
            aria-label="按机型关键词搜索，回车确认"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* 操作按钮组：搜索 + 重置 */}
        <div className="flex items-end gap-2 lg:col-span-5 lg:justify-end">
          <button
            type="button"
            onClick={onSearch}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            disabled={loading}
            aria-label="执行搜索"
            tabIndex={0}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold text-white shadow-sm transition',
              'bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700',
              'focus:outline-none focus:ring-2 focus:ring-blue-300',
              loading && 'cursor-not-allowed opacity-60'
            )}
          >
            <Search className="h-4 w-4" aria-hidden />
            {loading ? '搜索中...' : '搜索'}
          </button>
          <button
            type="button"
            onClick={onReset}
            onKeyDown={(e) => e.key === 'Enter' && onReset()}
            aria-label="重置所有筛选条件"
            tabIndex={0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            重置
          </button>
        </div>

        {/* 品牌多选 */}
        <div className="lg:col-span-12">
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
            <Smartphone className="h-4 w-4" aria-hidden />
            品牌（可多选）
          </label>
          <div className="flex flex-wrap gap-2">
            {BRANDS.map((b) => {
              const active = brands.includes(b.key);
              return (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => handleToggleBrand(b.key)}
                  onKeyDown={(e) => e.key === 'Enter' && handleToggleBrand(b.key)}
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`筛选品牌 ${b.label}`}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-sm font-medium transition',
                    active
                      ? 'border-transparent text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  )}
                  style={active ? { backgroundColor: b.color } : undefined}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 区域多选 */}
        <div className="lg:col-span-12">
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
            <Globe2 className="h-4 w-4" aria-hidden />
            海外区域（可多选）
          </label>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => {
              const active = regions.includes(r.key);
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => handleToggleRegion(r.key)}
                  onKeyDown={(e) => e.key === 'Enter' && handleToggleRegion(r.key)}
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`筛选区域 ${r.label}`}
                  title={r.description}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-sm font-medium transition',
                    active
                      ? 'border-blue-500 bg-blue-500 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  )}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 提示文案 */}
        <div className="lg:col-span-12">
          <p className="text-xs text-slate-400">
            💡 修改筛选条件后，点击右上角【搜索】按钮或在关键词输入框中按回车执行查询
          </p>
        </div>
      </div>
    </section>
  );
};

export default FilterBar;
