import type { BrandKey, RegionKey } from './types';

// ============== 品牌常量 ==============
export const BRANDS: { key: BrandKey; label: string; color: string; aliases: string[] }[] = [
  { key: 'honor', label: '荣耀 Honor', color: '#0066ff', aliases: ['honor', '荣耀'] },
  { key: 'xiaomi', label: '小米 Xiaomi', color: '#ff6900', aliases: ['xiaomi', 'redmi', 'poco', '小米', '红米'] },
  { key: 'oppo', label: 'OPPO', color: '#00a651', aliases: ['oppo', 'realme', 'oneplus', '一加'] },
  { key: 'vivo', label: 'VIVO', color: '#415fff', aliases: ['vivo', 'iqoo'] },
  { key: 'samsung', label: 'Samsung 三星', color: '#1428a0', aliases: ['samsung', '三星'] },
  { key: 'transsion', label: 'Transsion 传音', color: '#e60012', aliases: ['transsion', 'tecno', 'infinix', 'itel'] },
];

export const BRAND_MAP: Record<BrandKey, string> = BRANDS.reduce(
  (acc, b) => ({ ...acc, [b.key]: b.label }),
  {} as Record<BrandKey, string>
);

// ============== 区域常量 ==============
// 通过国家码映射到您定义的7个海外区域
export const REGIONS: {
  key: RegionKey;
  label: string;
  description: string;
  countries: string[]; // ISO-3166 alpha-2
}[] = [
  {
    key: 'europe_west',
    label: '西欧',
    description: '英、法、德、意、西、葡、荷、比、卢、爱、奥、瑞士',
    countries: ['GB', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'LU', 'IE', 'AT', 'CH'],
  },
  {
    key: 'europe_northeast',
    label: '东北欧',
    description: '波兰、捷克、匈牙利、北欧四国、波罗的海三国等',
    countries: ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'SE', 'NO', 'FI', 'DK', 'EE', 'LV', 'LT', 'HR', 'SI'],
  },
  {
    key: 'apac_sea',
    label: '东南亚',
    description: '印尼、越南、泰国、菲律宾、马来、新加坡',
    countries: ['ID', 'VN', 'TH', 'PH', 'MY', 'SG', 'MM', 'KH', 'LA', 'BN'],
  },
  {
    key: 'apac_south',
    label: '南太',
    description: '澳大利亚、新西兰、太平洋岛国',
    countries: ['AU', 'NZ', 'FJ', 'PG'],
  },
  {
    key: 'mea',
    label: '中东非',
    description: '中东 + 非洲',
    countries: [
      'AE', 'SA', 'EG', 'IL', 'TR', 'QA', 'KW', 'OM', 'JO', 'LB', 'IQ',
      'ZA', 'NG', 'KE', 'MA', 'DZ', 'TN', 'GH', 'ET', 'TZ', 'UG',
    ],
  },
  {
    key: 'latam',
    label: '拉美',
    description: '墨西哥、巴西、阿根廷、智利、哥伦比亚、秘鲁',
    countries: ['MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'UY', 'EC', 'BO', 'PY'],
  },
  {
    key: 'eurasia',
    label: '欧亚（俄罗斯）',
    description: '俄罗斯、白俄、哈萨克斯坦、乌兹别克斯坦等独联体',
    countries: ['RU', 'BY', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'AM', 'AZ', 'GE', 'MD', 'UA'],
  },
];

export const REGION_MAP: Record<RegionKey, string> = REGIONS.reduce(
  (acc, r) => ({ ...acc, [r.key]: r.label }),
  {} as Record<RegionKey, string>
);

// 国家码 → 区域
export const countryToRegion = (countryCode: string): RegionKey | null => {
  const upper = countryCode.toUpperCase();
  const found = REGIONS.find((r) => r.countries.includes(upper));
  return found ? found.key : null;
};

// 文本 → 品牌
export const textToBrand = (text: string): BrandKey | null => {
  if (!text) return null;
  const lower = text.toLowerCase();
  const found = BRANDS.find((b) => b.aliases.some((a) => lower.includes(a.toLowerCase())));
  return found ? found.key : null;
};

// 全局：可查询的最早年月
export const MIN_YEAR_MONTH = '2023-01';
