import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import type { WeeklyBatchState } from '../utils/inventory';

interface HeroCardProps {
  inventory: WeeklyBatchState;
  onShare: () => void;
  shareConfirmed: boolean;
}

export function HeroCard({ inventory, onShare, shareConfirmed }: HeroCardProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  const metrics = [
    { value: inventory.breed, label: 'Current\nBreed' },
    { value: inventory.pricePerKg, label: 'Current\nBatch Price' },
    { value: 'Cold Chain', label: 'Pickup &\nMY Courier' },
  ];

  return (
    <section
      aria-label={`${BRAND_CONFIG.brandName} overview`}
      className="hub-hero-gradient relative rounded-3xl p-4 sm:p-5 text-white shadow-[0_18px_40px_rgba(109,12,12,0.22)] ring-1 ring-inset ring-white/15 animate-hub-fade"
    >
      {/* Top Row: Compact Mascot + Prominent Selling Proposition + Share Button */}
      <div className="flex items-start gap-3.5">
        {!logoFailed ? (
          <img
            src={BRAND_CONFIG.logoSrc}
            alt={BRAND_CONFIG.logoAlt}
            referrerPolicy="no-referrer"
            width={92}
            height={138}
            onError={() => setLogoFailed(true)}
            className="h-auto w-[84px] sm:w-[96px] shrink-0 select-none object-contain drop-shadow-[0_10px_18px_rgba(20,8,8,0.34)]"
          />
        ) : (
          <div className="flex h-24 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#141416] px-2 text-center ring-1 ring-white/15">
            <span className="text-xs font-extrabold leading-tight tracking-[-0.02em] text-white">
              {BRAND_CONFIG.brandName}
            </span>
          </div>
        )}

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFD9D2]">
              {BRAND_CONFIG.brandName}
            </p>
            <button
              type="button"
              onClick={onShare}
              aria-label={`Share ${BRAND_CONFIG.brandName} page`}
              className="hub-gloss-btn-light -mt-0.5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#141416] transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {shareConfirmed ? (
                <Check
                  className="h-4 w-4 text-[#9B1414]"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              ) : (
                <Share2 className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </div>

          <h1 className="mt-1 text-[20px] sm:text-[22px] font-extrabold leading-[1.15] tracking-[-0.025em] text-white [text-wrap:balance]">
            {BRAND_CONFIG.heroHeadline}
          </h1>

          <p className="mt-1.5 text-[12px] font-medium leading-[1.4] text-[#FFE8E4]">
            {BRAND_CONFIG.tagline}
          </p>
        </div>
      </div>

      {/* Embedded Crisp White 3-Column Current Breed & Batch Pricing Card */}
      <div
        aria-label="Current batch highlights"
        className="mt-4 rounded-[20px] bg-white px-2 pb-2.5 pt-3 text-[#141416] shadow-[0_12px_28px_rgba(32,6,6,0.22)] ring-1 ring-black/[0.04]"
      >
        <div className="grid grid-cols-3 divide-x divide-[#ECECEF]">
          {metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className="flex flex-col items-center justify-center px-1.5 text-center"
            >
              <span
                className={`text-[13.5px] sm:text-[15px] font-extrabold leading-tight tracking-[-0.025em] tabular-nums whitespace-nowrap ${
                  idx === 1 ? 'text-[#9B1414]' : 'text-[#141416]'
                }`}
              >
                {metric.value}
              </span>
              <span className="mt-1 whitespace-pre-line text-[10px] sm:text-[10.5px] font-semibold leading-[1.25] text-[#606068] [text-wrap:balance]">
                {metric.label}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-2.5 border-t border-[#F0F0F3] pt-2 text-center text-[10.5px] font-semibold tracking-[-0.005em] text-[#71717A]">
          {BRAND_CONFIG.currentBatch.disclaimer}
        </p>
      </div>
    </section>
  );
}
