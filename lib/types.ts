// 海外新机监控平台 - 核心类型定义

export type BrandKey =
  | 'honor'
  | 'xiaomi'
  | 'oppo'
  | 'vivo'
  | 'samsung'
  | 'transsion';

export type RegionKey =
  | 'europe_west'      // 西欧
  | 'europe_northeast' // 东北欧
  | 'apac_sea'         // 东南亚
  | 'apac_south'       // 南太
  | 'mea'              // 中东非
  | 'latam'            // 拉美
  | 'eurasia';         // 欧亚（俄罗斯）

export interface PhoneRecord {
  id: string;
  brand: BrandKey;
  brandLabel: string;
  model: string;
  releaseDate: string;        // YYYY-MM-DD
  releaseYearMonth: string;   // YYYY-MM
  regions: RegionKey[];
  price?: { currency: string; amount: number };
  imageUrl?: string;
  specs?: {
    display?: string;
    chipset?: string;
    battery?: string;
    camera?: string;
    os?: string;
  };
  source: 'rapidapi' | 'fonoapi' | 'manual' | 'counterpoint' | 'idc';
  sourceUrl?: string;
}

export interface QueryFilter {
  yearMonth?: string;          // YYYY-MM，例如 "2024-03"
  yearMonthFrom?: string;      // 范围起始
  yearMonthTo?: string;        // 范围结束
  regions?: RegionKey[];
  brands?: BrandKey[];
  keyword?: string;
}

export interface RegionStat {
  region: RegionKey;
  regionLabel: string;
  count: number;
  brandBreakdown: { brand: BrandKey; brandLabel: string; count: number }[];
}

export interface BrandStat {
  brand: BrandKey;
  brandLabel: string;
  count: number;
}
