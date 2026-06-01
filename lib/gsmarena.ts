import type { PhoneRecord, BrandKey, RegionKey } from './types';
import { BRANDS } from './regions';

/**
 * GSMArena 真实数据抓取层（通过 ScraperAPI 代理穿透 Cloudflare）
 *
 * 原理：
 *   1. GSMArena 官网现已启用 Cloudflare Turnstile，纯 fetch 拿不到内容
 *   2. ScraperAPI 提供"代理 + JS 渲染 + Cloudflare 绕过"的统一接口
 *   3. 我们只需在 URL 外面包一层 https://api.scraperapi.com?api_key=xxx&url=xxx
 *   4. 列表页 title 字段已经包含 "Announced YYYY, Month" 信息，省去详情页调用
 *
 * 配额规划（ScraperAPI 免费 5000 次/月）：
 *   - 6 大品牌 × 2 页列表 = 12 次/刷新
 *   - 每天刷新 1 次：12 × 30 = 360 次/月
 *   - 充裕余量给详情页按需补全
 */

// ============== 配置 ==============
const SCRAPERAPI_KEY = process.env.SCRAPERAPI_KEY ?? '';
const SCRAPERAPI_BASE = 'https://api.scraperapi.com';
const GSMARENA_BASE = 'https://www.gsmarena.com';

// 免费版 ScraperAPI 默认并发上限 = 1，所以必须串行
// 付费版可调高： SCRAPERAPI_CONCURRENCY=5
const SCRAPERAPI_CONCURRENCY = Math.max(
  1,
  Number(process.env.SCRAPERAPI_CONCURRENCY ?? '1') || 1
);
// 429/5xx 重试次数
const SCRAPERAPI_MAX_RETRIES = Math.max(
  0,
  Number(process.env.SCRAPERAPI_MAX_RETRIES ?? '4') || 4
);
// 起始重试间隔（毫秒），指数退避
const SCRAPERAPI_RETRY_BASE_DELAY_MS = 1500;

/** 通过 ScraperAPI 包装目标 URL */
const buildScraperUrl = (targetUrl: string): string => {
  const params = new URLSearchParams({
    api_key: SCRAPERAPI_KEY,
    url: targetUrl,
    // country_code: 'us', // 可选：指定代理出口国家
  });
  return `${SCRAPERAPI_BASE}?${params.toString()}`;
};

// ============== 并发控制 + 重试 ==============

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 限制并发的任务调度器
 * 适配 ScraperAPI 免费版（1 并发），避免 429
 */
const runWithConcurrency = async <T>(
  factories: (() => Promise<T>)[],
  limit: number
): Promise<T[]> => {
  const results: T[] = new Array(factories.length);
  let nextIndex = 0;

  const worker = async (): Promise<void> => {
    while (true) {
      const current = nextIndex;
      nextIndex += 1;
      if (current >= factories.length) return;
      results[current] = await factories[current]();
    }
  };

  const workers: Promise<void>[] = [];
  const workerCount = Math.min(limit, factories.length);
  for (let i = 0; i < workerCount; i += 1) {
    workers.push(worker());
  }
  await Promise.all(workers);
  return results;
};

/**
 * 带指数退避重试的 fetch
 * 遇到 429 / 5xx 会重试，其他错误直接抛出
 */
const fetchWithRetry = async (
  url: string,
  init: RequestInit & { next?: { revalidate?: number } },
  context: string
): Promise<Response> => {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= SCRAPERAPI_MAX_RETRIES; attempt += 1) {
    try {
      const res = await fetch(url, init);

      // 需要重试的状态码：429（限流）、500、5xx（上游不稳定）
      if (res.status === 429 || res.status >= 500) {
        if (attempt < SCRAPERAPI_MAX_RETRIES) {
          const delay = SCRAPERAPI_RETRY_BASE_DELAY_MS * Math.pow(2, attempt);
          // 加一点随机抖动，避免同时点重试
          const jitter = Math.floor(Math.random() * 500);
          console.warn(
            `[ScraperAPI] ${context} 返回 ${res.status}，${delay + jitter}ms 后第 ${attempt + 1} 次重试...`
          );
          await sleep(delay + jitter);
          continue;
        }
      }

      return res;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < SCRAPERAPI_MAX_RETRIES) {
        const delay = SCRAPERAPI_RETRY_BASE_DELAY_MS * Math.pow(2, attempt);
        console.warn(
          `[ScraperAPI] ${context} 网络错误，${delay}ms 后第 ${attempt + 1} 次重试：${lastError.message}`
        );
        await sleep(delay);
        continue;
      }
    }
  }

  throw lastError ?? new Error(`[ScraperAPI] ${context} 超出重试上限`);
};

// ============== GSMArena 品牌 ID 映射 ==============
// 这些 ID 来自 GSMArena 官网 makers 页面，10+ 年保持不变
interface BrandPageConfig {
  brand: BrandKey;
  brandLabel: string;
  // GSMArena 列表 URL 模板：{base}/{slug}-phones-f-{id}-0-p{page}.php
  pages: { slug: string; gsmId: number; subBrand: string }[];
}

const BRAND_PAGES: BrandPageConfig[] = [
  {
    brand: 'honor',
    brandLabel: '荣耀 Honor',
    pages: [{ slug: 'honor', gsmId: 121, subBrand: 'Honor' }],
  },
  {
    brand: 'xiaomi',
    brandLabel: '小米 Xiaomi',
    pages: [{ slug: 'xiaomi', gsmId: 80, subBrand: 'Xiaomi' }],
  },
  {
    brand: 'oppo',
    brandLabel: 'OPPO',
    pages: [
      { slug: 'oppo', gsmId: 82, subBrand: 'Oppo' },
      { slug: 'realme', gsmId: 118, subBrand: 'Realme' },
      { slug: 'oneplus', gsmId: 95, subBrand: 'OnePlus' },
    ],
  },
  {
    brand: 'vivo',
    brandLabel: 'VIVO',
    pages: [{ slug: 'vivo', gsmId: 98, subBrand: 'Vivo' }],
  },
  {
    brand: 'samsung',
    brandLabel: 'Samsung 三星',
    pages: [{ slug: 'samsung', gsmId: 9, subBrand: 'Samsung' }],
  },
  {
    brand: 'transsion',
    brandLabel: 'Transsion 传音',
    pages: [
      { slug: 'tecno', gsmId: 120, subBrand: 'Tecno' },
      { slug: 'infinix', gsmId: 119, subBrand: 'Infinix' },
      { slug: 'itel', gsmId: 132, subBrand: 'Itel' },
    ],
  },
];

// ============== HTML 解析 ==============

/** 列表页正则：提取 <li><a href="..."><img title="..."><strong><span>...</span></strong></a></li> */
const LIST_ITEM_REGEX =
  /<li>\s*<a href="([a-z0-9_]+-\d+\.php)"[^>]*>\s*<img[^>]*src=([^\s>]+)[^>]*title="([^"]+)"[^>]*>\s*<strong[^>]*>\s*<span>([^<]+)<\/span>/g;

interface ListItem {
  slug: string;        // xiaomi_17t_pro_5g-14651.php
  imgUrl: string;
  title: string;       // "Xiaomi 17T Pro 5G Android smartphone. Announced May 2026. Features..."
  shortName: string;   // "17T Pro"
}

const parseListPage = (html: string): ListItem[] => {
  const items: ListItem[] = [];
  let match: RegExpExecArray | null = LIST_ITEM_REGEX.exec(html);
  while (match !== null) {
    items.push({
      slug: match[1],
      imgUrl: match[2].replace(/^['"]|['"]$/g, ''),
      title: match[3],
      shortName: match[4].trim(),
    });
    match = LIST_ITEM_REGEX.exec(html);
  }
  return items;
};

/**
 * 从 title 文案中解析发售日期为 YYYY-MM-DD
 * GSMArena 实际有 4 种格式（按优先级匹配）：
 *   1. "Released 2026, May 28"        最精确
 *   2. "Announced 2024, January 15"   带具体日子
 *   3. "Announced May 2026"           列表页主格式（仅月+年）
 *   4. "Announced Apr 2026"           三字母缩写月份（最常见）
 */
const MONTH_MAP: Record<string, string> = {
  january: '01', jan: '01',
  february: '02', feb: '02',
  march: '03', mar: '03',
  april: '04', apr: '04',
  may: '05',
  june: '06', jun: '06',
  july: '07', jul: '07',
  august: '08', aug: '08',
  september: '09', sep: '09', sept: '09',
  october: '10', oct: '10',
  november: '11', nov: '11',
  december: '12', dec: '12',
};

interface DatePattern {
  re: RegExp;
  // 各捕获组依次对应的字段
  ord: ('y' | 'm' | 'd')[];
}

const DATE_PATTERNS: DatePattern[] = [
  // "Released 2026, May 28" / "Released 2026, May"
  { re: /Released\s+(\d{4}),\s+([A-Za-z]+)(?:\s+(\d{1,2}))?/, ord: ['y', 'm', 'd'] },
  // "Announced 2024, January 15" / "Announced 2024, January"
  { re: /Announced\s+(\d{4}),\s+([A-Za-z]+)(?:\s+(\d{1,2}))?/, ord: ['y', 'm', 'd'] },
  // "Announced May 2026" / "Announced Apr 2026"
  { re: /Announced\s+([A-Za-z]+)\s+(\d{4})/, ord: ['m', 'y'] },
  // "Released May 2026"
  { re: /Released\s+([A-Za-z]+)\s+(\d{4})/, ord: ['m', 'y'] },
];

const parseAnnouncedDate = (title: string): string | null => {
  for (const pattern of DATE_PATTERNS) {
    const m = title.match(pattern.re);
    if (m === null) continue;

    let year: string | undefined;
    let monthName: string | undefined;
    let day: string = '01';

    pattern.ord.forEach((field, i) => {
      const value = m[i + 1];
      if (field === 'y') year = value;
      if (field === 'm') monthName = value;
      if (field === 'd' && value !== undefined) day = value;
    });

    if (year === undefined || monthName === undefined) continue;
    const month = MONTH_MAP[monthName.toLowerCase()];
    if (month === undefined) continue;

    return `${year}-${month}-${day.padStart(2, '0')}`;
  }
  return null;
};

/**
 * 过滤掉非手机品类（手表/平板/路由器/耳机等）
 * 依据 title 文案中的关键词
 */
const NON_PHONE_KEYWORDS = [
  ' watch ', ' tablet ', ' tab ', ' pad ', ' band ',
  ' earbuds ', ' router ', ' tv ', ' laptop ',
];

const isPhoneTitle = (title: string): boolean => {
  const lower = ` ${title.toLowerCase()} `;
  if (NON_PHONE_KEYWORDS.some((kw) => lower.includes(kw))) return false;
  // 必须包含 smartphone / Android / phone 关键词之一
  return /smartphone|android|\bphone\b/i.test(title);
};

/** 从 title 文案中提取规格摘要 */
const extractSpecsFromTitle = (title: string): PhoneRecord['specs'] => {
  const chipsetMatch = title.match(/Features[^.]*?,\s+([A-Za-z0-9\s/+-]+(?:chipset|SoC|processor)?)/i);
  const batteryMatch = title.match(/(\d{3,5})\s*mAh\s*battery/i);
  const displayMatch = title.match(/(\d+\.?\d*)["″]\s*display/i);
  const cameraMatch = title.match(/(\d+)\s*MP[^.]*camera/i);

  return {
    display: displayMatch ? `${displayMatch[1]}"` : undefined,
    chipset: chipsetMatch ? chipsetMatch[1].trim().slice(0, 60) : undefined,
    battery: batteryMatch ? `${batteryMatch[1]} mAh` : undefined,
    camera: cameraMatch ? `${cameraMatch[1]} MP` : undefined,
  };
};

/**
 * 从 title 网络制式信息推断海外区域
 * GSMArena 列表页 title 不含网络频段，所以这里采用"全球性默认覆盖"策略：
 * - 现代智能手机绝大多数全球发售，默认覆盖 6 大区域
 * - 未来可通过详情页 net5g/net4g 字段精确化
 */
const inferRegionsFromTitle = (_title: string): RegionKey[] => {
  return ['europe_west', 'europe_northeast', 'apac_sea', 'mea', 'latam', 'eurasia'];
};

// ============== 抓取函数 ==============

/** 抓取单个品牌单个分页（内置重试） */
const fetchBrandPage = async (slug: string, gsmId: number, page: number): Promise<string> => {
  if (SCRAPERAPI_KEY === '') {
    throw new Error('[ScraperAPI] 未配置 SCRAPERAPI_KEY，请在 .env.local 中设置');
  }

  const targetUrl = `${GSMARENA_BASE}/${slug}-phones-f-${gsmId}-0-p${page}.php`;
  const proxyUrl = buildScraperUrl(targetUrl);
  const context = `${slug} p${page}`;

  const res = await fetchWithRetry(
    proxyUrl,
    {
      method: 'GET',
      headers: { Accept: 'text/html' },
      // Next.js 缓存延长到 7 天：列表页发售信息变化不频繁，可接受
      next: { revalidate: 60 * 60 * 24 * 7 },
    },
    context
  );

  if (!res.ok) {
    throw new Error(`[ScraperAPI] ${context} 失败：${res.status} ${res.statusText}`);
  }

  return res.text();
};

/** 把列表项归一化为 PhoneRecord */
const normalizeListItem = (
  item: ListItem,
  brand: BrandKey,
  brandLabel: string,
  subBrand: string
): PhoneRecord | null => {
  // 过滤非手机品类
  if (!isPhoneTitle(item.title)) {
    return null;
  }

  const releaseDate = parseAnnouncedDate(item.title);
  if (releaseDate === null) {
    return null;
  }

  return {
    id: item.slug.replace(/\.php$/, ''),
    brand,
    brandLabel,
    model: `${subBrand} ${item.shortName}`,
    releaseDate,
    releaseYearMonth: releaseDate.slice(0, 7),
    regions: inferRegionsFromTitle(item.title),
    imageUrl: item.imgUrl,
    specs: extractSpecsFromTitle(item.title),
    source: 'manual',
    sourceUrl: `${GSMARENA_BASE}/${item.slug}`,
  };
};

/**
 * 抓取全部 6 大品牌（含子品牌），默认每个抓 2 页（约 80 台/品牌）
 * 采用受限并发 + 指数退避重试，避免 ScraperAPI 免费版 1 并发下的 429
 */
export const fetchAllPhonesViaScraper = async (
  pagesPerBrand: number = 2
): Promise<PhoneRecord[]> => {
  // 构造任务工厂数组（懒执行，交给调度器控制并发）
  const factories: (() => Promise<PhoneRecord[]>)[] = [];

  BRAND_PAGES.forEach((cfg) => {
    cfg.pages.forEach((page) => {
      for (let p = 1; p <= pagesPerBrand; p += 1) {
        const factory = async (): Promise<PhoneRecord[]> => {
          try {
            const html = await fetchBrandPage(page.slug, page.gsmId, p);
            const items = parseListPage(html);
            return items
              .map((it) => normalizeListItem(it, cfg.brand, cfg.brandLabel, page.subBrand))
              .filter((r): r is PhoneRecord => r !== null);
          } catch (err) {
            console.error(`[GSMArena] ${page.slug} p${p}:`, err);
            return [];
          }
        };
        factories.push(factory);
      }
    });
  });

  const results = await runWithConcurrency(factories, SCRAPERAPI_CONCURRENCY);
  const all = results.flat();

  // 按 id 去重，保留发售日期更晚的
  const dedup = new Map<string, PhoneRecord>();
  all.forEach((p) => {
    const exists = dedup.get(p.id);
    if (!exists || exists.releaseDate < p.releaseDate) {
      dedup.set(p.id, p);
    }
  });

  return Array.from(dedup.values());
};

/** 健康检查：返回 ScraperAPI 是否可用 */
export const checkScraperHealth = async (): Promise<{
  ok: boolean;
  message: string;
  sampleCount?: number;
}> => {
  if (SCRAPERAPI_KEY === '') {
    return { ok: false, message: '未配置 SCRAPERAPI_KEY' };
  }
  try {
    const html = await fetchBrandPage('xiaomi', 80, 1);
    const items = parseListPage(html);
    return {
      ok: items.length > 0,
      message: items.length > 0 ? '正常' : '页面已抓取但解析为 0 条',
      sampleCount: items.length,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : '未知错误' };
  }
};

/** 工具：获取所有支持的品牌配置（用于调试） */
export const getBrandPageConfigs = (): BrandPageConfig[] => BRAND_PAGES;

// 让 BRANDS 引用不被 tree-shaking（保留给未来扩展）
export const _ALL_BRAND_KEYS = BRANDS.map((b) => b.key);
