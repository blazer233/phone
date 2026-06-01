import { NextResponse } from 'next/server';
import { checkScraperHealth, getBrandPageConfigs } from '@/lib/gsmarena';

/**
 * GET /api/health
 * 检测 ScraperAPI 是否可用、Key 是否生效、能否抓到 GSMArena 真实数据
 * 用法：浏览器访问 http://localhost:3000/api/health
 */
export const GET = async () => {
  const health = await checkScraperHealth();
  const configs = getBrandPageConfigs();

  return NextResponse.json({
    ok: health.ok,
    message: health.message,
    sampleCount: health.sampleCount,
    scraperApiConfigured: process.env.SCRAPERAPI_KEY !== undefined && process.env.SCRAPERAPI_KEY !== '',
    brandConfigs: configs.map((c) => ({
      brand: c.brand,
      brandLabel: c.brandLabel,
      subBrands: c.pages.map((p) => p.subBrand),
    })),
    timestamp: new Date().toISOString(),
  });
};
