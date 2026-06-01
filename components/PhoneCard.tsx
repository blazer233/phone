'use client';

import { Calendar, Cpu, Battery, Camera, Smartphone as Phone, ExternalLink } from 'lucide-react';
import type { PhoneRecord } from '@/lib/types';
import { BRANDS, REGIONS } from '@/lib/regions';

interface PhoneCardProps {
  phone: PhoneRecord;
}

const PhoneCard = ({ phone }: PhoneCardProps) => {
  const brandMeta = BRANDS.find((b) => b.key === phone.brand);
  const regionLabels = phone.regions
    .map((r) => REGIONS.find((reg) => reg.key === r)?.label)
    .filter(Boolean) as string[];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md">
      {/* 顶部图片 */}
      <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        {phone.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={phone.imageUrl}
            alt={`${phone.brandLabel} ${phone.model}`}
            className="h-full w-full object-contain p-4"
            loading="lazy"
          />
        ) : (
          <Phone className="h-16 w-16 text-slate-300" aria-hidden />
        )}
        <span
          className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow-sm"
          style={{ backgroundColor: brandMeta?.color ?? '#475569' }}
        >
          {phone.brandLabel}
        </span>
      </div>

      {/* 内容区 */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <header>
          <h3 className="line-clamp-2 text-base font-semibold text-slate-900">
            {phone.model}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" aria-hidden />
            发售于 {phone.releaseDate}
          </p>
        </header>

        {/* 区域标签 */}
        {regionLabels.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {regionLabels.map((label) => (
              <span
                key={label}
                className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        {/* 规格 */}
        {phone.specs && (
          <ul className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
            {phone.specs.chipset && (
              <li className="flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                <span className="line-clamp-1">{phone.specs.chipset}</span>
              </li>
            )}
            {phone.specs.battery && (
              <li className="flex items-center gap-1.5">
                <Battery className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                <span className="line-clamp-1">{phone.specs.battery}</span>
              </li>
            )}
            {phone.specs.camera && (
              <li className="flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                <span className="line-clamp-1">{phone.specs.camera}</span>
              </li>
            )}
          </ul>
        )}

        {phone.sourceUrl && (
          <a
            href={phone.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`查看 ${phone.model} 详细信息`}
            className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            查看详情 <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
};

export default PhoneCard;
