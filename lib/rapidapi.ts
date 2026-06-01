import type { PhoneRecord, BrandKey, RegionKey } from './types';
import { BRANDS, countryToRegion, textToBrand } from './regions';

/**
 * RapidAPI - GSMArena 数据源封装
 *
 * 真实可用的 RapidAPI 端点（任选其一，本文件以最常用的为例）：
 *  - https://rapidapi.com/azharxes/api/mobile-phone-specs-database
 *  - https://rapidapi.com/makingdatameaningful/api/gsmarena-api
 *  - https://rapidapi.com/fhk5478/api/mobile-phones
 *
 * 注意：不同 API 返回字段略有差异，本文件按 mobile-phone-specs-database
 * 为基准做了字段适配，您切换 API 后需要微调 normalize 函数。
 */

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY ?? '';
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST ?? 'mobile-phone-specs-database.p.rapidapi.com';

interface RapidApiPhoneRaw {
  id?: string;
  brand?: string;
  phone_name?: string;
  release_date?: string;          // 例: "2024, January 15"
  status?: string;                // "Available. Released 2024, January 15"
  availability?: string;
  network?: string;
  countries?: string[];           // 部分 API 提供
  body?: string;
  display_size?: string;
  chipset?: string;
  battery?: string;
  main_camera?: string;
  os?: string;
  image?: string;
}

const apiHeaders = (): HeadersInit => ({
  'X-RapidAPI-Key': RAPIDAPI_KEY,
  'X-RapidAPI-Host': RAPIDAPI_HOST,
});

/** 解析 GSMArena 风格的发售日期为 ISO YYYY-MM-DD */
const parseReleaseDate = (raw?: string): string | null => {
  if (!raw) return null;
  // 形如 "Released 2024, January 15" 或 "2024, January 15" 或 "2024, January"
  const monthMap: Record<string, string> = {
    january: '01', february: '02', march: '03', april: '04',
    may: '05', june: '06', july: '07', august: '08',
    september: '09', october: '10', november: '11', december: '12',
  };
  const match = raw.match(/(\d{4})[,\s]+([A-Za-z]+)(?:\s+(\d{1,2}))?/);
  if (!match) return null;
  const [, year, monthName, day] = match;
  const month = monthMap[monthName.toLowerCase()];
  if (!month) return null;
  const dd = day ? day.padStart(2, '0') : '01';
  return `${year}-${month}-${dd}`;
};

/** 从国家列表/网络制式文本中提取覆盖区域 */
const extractRegions = (raw: RapidApiPhoneRaw): RegionKey[] => {
  const regions = new Set<RegionKey>();

  if (raw.countries && Array.isArray(raw.countries)) {
    raw.countries.forEach((c) => {
      const r = countryToRegion(c);
      if (r) regions.add(r);
    });
  }

  // 兜底：若 API 不返回国家列表，按机型上市说明做粗略推断
  // GSMArena 的 status 字段常含 "International"/"Global"，此时认为全区域
  const statusText = `${raw.status ?? ''} ${raw.availability ?? ''}`.toLowerCase();
  if (regions.size === 0 && /international|global|worldwide/.test(statusText)) {
    return ['europe_west', 'europe_northeast', 'apac_sea', 'mea', 'latam'];
  }

  return Array.from(regions);
};

/** 把 RapidAPI 原始数据归一化为本系统的 PhoneRecord */
export const normalizeRapidApiPhone = (raw: RapidApiPhoneRaw): PhoneRecord | null => {
  const brandKey = textToBrand(raw.brand ?? '');
  if (!brandKey) return null;

  const releaseDate = parseReleaseDate(raw.release_date ?? raw.status ?? raw.availability);
  if (!releaseDate) return null;

  const yearMonth = releaseDate.slice(0, 7);
  const brandLabel = BRANDS.find((b) => b.key === brandKey)?.label ?? brandKey;

  return {
    id: raw.id ?? `${brandKey}-${(raw.phone_name ?? '').replace(/\s+/g, '-')}`,
    brand: brandKey,
    brandLabel,
    model: raw.phone_name ?? 'Unknown',
    releaseDate,
    releaseYearMonth: yearMonth,
    regions: extractRegions(raw),
    imageUrl: raw.image,
    specs: {
      display: raw.display_size,
      chipset: raw.chipset,
      battery: raw.battery,
      camera: raw.main_camera,
      os: raw.os,
    },
    source: 'rapidapi',
  };
};

/** 通过品牌名拉取该品牌全部机型 */
export const fetchPhonesByBrand = async (brandName: string): Promise<PhoneRecord[]> => {
  if (!RAPIDAPI_KEY) {
    throw new Error(
      '[RapidAPI] 未配置 RAPIDAPI_KEY，请在 .env.local 中填入您从 RapidAPI 申请的 Key'
    );
  }

  const url = `https://${RAPIDAPI_HOST}/gsm/phone-by-brandname/${encodeURIComponent(brandName)}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: apiHeaders(),
    next: { revalidate: 60 * 60 * 6 }, // Next.js 缓存 6 小时
  });

  if (!res.ok) {
    throw new Error(`[RapidAPI] 请求失败: ${res.status} ${res.statusText}`);
  }

  const json = (await res.json()) as { data?: RapidApiPhoneRaw[] } | RapidApiPhoneRaw[];
  const list = Array.isArray(json) ? json : json.data ?? [];
  return list
    .map((raw) => normalizeRapidApiPhone(raw))
    .filter((p): p is PhoneRecord => p !== null);
};

/** 拉取我们关心的全部六大品牌的机型 */
export const fetchAllTargetBrands = async (): Promise<PhoneRecord[]> => {
  // RapidAPI GSMArena 的品牌名（包含子品牌，传音覆盖 Tecno/Infinix/Itel）
  const queryBrands = [
    'Honor',
    'Xiaomi', 'Redmi', 'Poco',
    'Oppo', 'Realme', 'OnePlus',
    'Vivo', 'iQOO',
    'Samsung',
    'Tecno', 'Infinix', 'Itel',
  ];

  const results = await Promise.allSettled(queryBrands.map((b) => fetchPhonesByBrand(b)));

  const all: PhoneRecord[] = [];
  results.forEach((r, idx) => {
    if (r.status === 'fulfilled') {
      all.push(...r.value);
    } else {
      console.error(`[RapidAPI] 品牌 ${queryBrands[idx]} 拉取失败:`, r.reason);
    }
  });

  // 按 id 去重
  const dedup = new Map<string, PhoneRecord>();
  all.forEach((p) => dedup.set(p.id, p));
  return Array.from(dedup.values());
};
