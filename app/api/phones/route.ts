import { NextResponse, type NextRequest } from 'next/server';
import { fetchAllPhonesViaScraper } from '@/lib/gsmarena';
import { applyFilter, calcRegionStats, calcBrandStats } from '@/lib/aggregator';
import type { QueryFilter, BrandKey, RegionKey } from '@/lib/types';

/**
 * GET /api/phones
 * Query Params:
 *   yearMonth=YYYY-MM
 *   from=YYYY-MM
 *   to=YYYY-MM
 *   regions=europe_west,apac_sea
 *   brands=honor,xiaomi
 *   keyword=xxx
 *   pages=N (可选，每个品牌抓取页数，默认 2，最多 5)
 *
 * Response: { phones, regionStats, brandStats, total }
 */
export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);

    const filter: QueryFilter = {
      yearMonth: searchParams.get('yearMonth') ?? undefined,
      yearMonthFrom: searchParams.get('from') ?? undefined,
      yearMonthTo: searchParams.get('to') ?? undefined,
      regions: searchParams.get('regions')?.split(',').filter(Boolean) as RegionKey[] | undefined,
      brands: searchParams.get('brands')?.split(',').filter(Boolean) as BrandKey[] | undefined,
      keyword: searchParams.get('keyword') ?? undefined,
    };

    const pagesParam = Number(searchParams.get('pages') ?? '2');
    const pagesPerBrand = Math.min(Math.max(1, Number.isFinite(pagesParam) ? pagesParam : 2), 5);

    // 通过 ScraperAPI 拉取 GSMArena 真实数据（带 Next.js 24h 缓存）
    const allPhones = await fetchAllPhonesViaScraper(pagesPerBrand);

    // 应用筛选
    const filtered = applyFilter(allPhones, filter);

    // 计算统计
    const regionStats = calcRegionStats(filtered);
    const brandStats = calcBrandStats(filtered);

    return NextResponse.json({
      success: true,
      total: filtered.length,
      phones: filtered.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)),
      regionStats,
      brandStats,
      dataSource: 'gsmarena-via-scraperapi',
      generatedAt: new Date().toISOString(),
      meta: {
        rawTotal: allPhones.length,
        pagesPerBrand,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      {
        success: false,
        error: message,
        hint: message.includes('SCRAPERAPI_KEY')
          ? '请先在 .env.local 中配置 SCRAPERAPI_KEY，注册地址：https://www.scraperapi.com/'
          : '请检查 ScraperAPI 配额或网络连接',
      },
      { status: 500 }
    );
  }
};
