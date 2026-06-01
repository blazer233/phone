'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { Loader2, Globe } from 'lucide-react';
import FilterBar from '@/components/FilterBar';
import PhoneCard from '@/components/PhoneCard';
import RegionStats from '@/components/RegionStats';
import BrandStats from '@/components/BrandStats';
import Summary from '@/components/Summary';
import type {
  PhoneRecord,
  BrandKey,
  RegionKey,
  RegionStat,
  BrandStat,
} from '@/lib/types';

interface ApiResponse {
  success: boolean;
  total: number;
  phones: PhoneRecord[];
  regionStats: RegionStat[];
  brandStats: BrandStat[];
  error?: string;
  hint?: string;
}

// 默认月份 = 当前月
const getDefaultYearMonth = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

interface FilterState {
  yearMonth: string;
  brands: BrandKey[];
  regions: RegionKey[];
  keyword: string;
}

const HomePage = () => {
  // ============ Draft 状态：UI 输入中，未提交 ============
  const [draftYearMonth, setDraftYearMonth] = useState<string>(getDefaultYearMonth);
  const [draftBrands, setDraftBrands] = useState<BrandKey[]>([]);
  const [draftRegions, setDraftRegions] = useState<RegionKey[]>([]);
  const [draftKeyword, setDraftKeyword] = useState<string>('');

  // ============ Applied 状态：已提交，用于实际请求 ============
  const [applied, setApplied] = useState<FilterState>(() => ({
    yearMonth: getDefaultYearMonth(),
    brands: [],
    regions: [],
    keyword: '',
  }));

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<ApiResponse | null>(null);

  // 防止 React StrictMode 下首屏请求两次
  const hasFetchedRef = useRef<boolean>(false);

  // 仅依赖 applied 状态构造请求 URL
  const apiUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (applied.yearMonth) params.set('yearMonth', applied.yearMonth);
    if (applied.brands.length > 0) params.set('brands', applied.brands.join(','));
    if (applied.regions.length > 0) params.set('regions', applied.regions.join(','));
    if (applied.keyword.trim()) params.set('keyword', applied.keyword.trim());
    return `/api/phones?${params.toString()}`;
  }, [applied]);

  const handleFetch = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(apiUrl);
      const json = (await res.json()) as ApiResponse;
      if (!json.success) {
        const hint = (json as ApiResponse & { hint?: string }).hint;
        setErrorMsg(`${json.error ?? '未知错误'}${hint ? `\n\n${hint}` : ''}`);
        setData(null);
        return;
      }
      setData(json);
    } catch (err) {
      const message = err instanceof Error ? err.message : '网络错误';
      setErrorMsg(message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  // 首屏自动执行一次默认查询；之后只有 applied 改变（点击搜索）才会触发
  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      void handleFetch();
      return;
    }
    void handleFetch();
  }, [handleFetch]);

  // 用户点击"搜索"：把 draft 提交到 applied，触发请求
  const handleSearch = useCallback(() => {
    setApplied({
      yearMonth: draftYearMonth,
      brands: draftBrands,
      regions: draftRegions,
      keyword: draftKeyword.trim(),
    });
  }, [draftYearMonth, draftBrands, draftRegions, draftKeyword]);

  // 重置：同时清空 draft 与 applied，并触发一次默认查询
  const handleReset = useCallback(() => {
    const defaultYm = getDefaultYearMonth();
    setDraftYearMonth(defaultYm);
    setDraftBrands([]);
    setDraftRegions([]);
    setDraftKeyword('');
    setApplied({
      yearMonth: defaultYm,
      brands: [],
      regions: [],
      keyword: '',
    });
  }, []);

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* 顶部标题 */}
      <header className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 p-2.5 text-white shadow-md">
          <Globe className="h-7 w-7" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">海外新机监控平台</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Overseas Phone Launch Monitor · 数据源：GSMArena (via ScraperAPI)
          </p>
        </div>
      </header>

      {/* 筛选栏 */}
      <FilterBar
        yearMonth={draftYearMonth}
        brands={draftBrands}
        regions={draftRegions}
        keyword={draftKeyword}
        loading={loading}
        onYearMonthChange={setDraftYearMonth}
        onBrandsChange={setDraftBrands}
        onRegionsChange={setDraftRegions}
        onKeywordChange={setDraftKeyword}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {/* 摘要卡片 */}
      <div className="mt-6">
        <Summary
          total={data?.total ?? 0}
          brandCount={data?.brandStats.filter((b) => b.count > 0).length ?? 0}
          regionCount={data?.regionStats.filter((r) => r.count > 0).length ?? 0}
          errorMsg={errorMsg}
        />
      </div>

      {/* 加载中 */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-10 flex items-center justify-center gap-3 text-slate-500"
        >
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          <span className="text-sm">正在加载真实发售数据...</span>
        </div>
      )}

      {/* 统计图表 */}
      {!loading && data && data.success && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RegionStats stats={data.regionStats} />
            <BrandStats stats={data.brandStats} />
          </div>

          {/* 机型列表 */}
          <section className="mt-8">
            <header className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                新机列表（{data.phones.length}）
              </h2>
            </header>

            {data.phones.length === 0 ? (
              <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-sm text-slate-400">
                当前筛选条件下没有新机记录
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {data.phones.map((phone) => (
                  <PhoneCard key={phone.id} phone={phone} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* 页脚 */}
      <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
        <p>
          数据来源：GSMArena (via ScraperAPI 代理穿透 Cloudflare) · 商用建议补充 IDC /
          Counterpoint / Canalys 季度报告以提升准确度
        </p>
      </footer>
    </main>
  );
};

export default HomePage;
