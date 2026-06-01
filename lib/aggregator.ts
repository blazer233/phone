import type { PhoneRecord, QueryFilter, RegionStat, BrandStat, BrandKey, RegionKey } from './types';
import { BRANDS, REGIONS } from './regions';

/** 在 PhoneRecord 列表上应用筛选条件 */
export const applyFilter = (data: PhoneRecord[], filter: QueryFilter): PhoneRecord[] => {
  return data.filter((p) => {
    if (filter.yearMonth && p.releaseYearMonth !== filter.yearMonth) return false;
    if (filter.yearMonthFrom && p.releaseYearMonth < filter.yearMonthFrom) return false;
    if (filter.yearMonthTo && p.releaseYearMonth > filter.yearMonthTo) return false;

    if (filter.brands && filter.brands.length > 0 && !filter.brands.includes(p.brand)) {
      return false;
    }

    if (filter.regions && filter.regions.length > 0) {
      const hit = p.regions.some((r) => filter.regions!.includes(r));
      if (!hit) return false;
    }

    if (filter.keyword) {
      const k = filter.keyword.toLowerCase();
      const hay = `${p.brandLabel} ${p.model}`.toLowerCase();
      if (!hay.includes(k)) return false;
    }

    return true;
  });
};

/** 按区域统计：每个区域有多少新机，按品牌细分 */
export const calcRegionStats = (data: PhoneRecord[]): RegionStat[] => {
  return REGIONS.map((region) => {
    const phonesInRegion = data.filter((p) => p.regions.includes(region.key));
    const brandCount = new Map<BrandKey, number>();
    phonesInRegion.forEach((p) => {
      brandCount.set(p.brand, (brandCount.get(p.brand) ?? 0) + 1);
    });

    return {
      region: region.key,
      regionLabel: region.label,
      count: phonesInRegion.length,
      brandBreakdown: Array.from(brandCount.entries())
        .map(([brand, count]) => ({
          brand,
          brandLabel: BRANDS.find((b) => b.key === brand)?.label ?? brand,
          count,
        }))
        .sort((a, b) => b.count - a.count),
    };
  });
};

/** 按品牌统计 */
export const calcBrandStats = (data: PhoneRecord[]): BrandStat[] => {
  return BRANDS.map((b) => ({
    brand: b.key,
    brandLabel: b.label,
    count: data.filter((p) => p.brand === b.key).length,
  })).sort((a, b) => b.count - a.count);
};

/** 生成可选年月列表：从 2023-01 到当前月 */
export const generateYearMonthOptions = (): string[] => {
  const start = new Date(2023, 0, 1);
  const now = new Date();
  const options: string[] = [];
  const cursor = new Date(start);
  while (cursor <= now) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    options.push(`${y}-${m}`);
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return options.reverse(); // 最新的月份在前
};
