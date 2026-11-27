import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';

interface HeroCardProps {
  onShare: () => void;
  shareConfirmed: boolean;
}

export function HeroCard({ onShare, shareConfirmed }: HeroCardProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <section
      aria-label={`${BRAND_CONFIG.brandName} brand overview`}
      className="hub-hero-gradient relative rounded-3xl p-5 text-white shadow-[0_18px_40px_rgba(109,12,12,0.22)] ring-1 ring-inset ring-white/15 animate-hub-fade"
    >
      {/* Top-Right 44px Glossy White Share Button */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={onShare}
          aria-label={`Share ${BRAND_CONFIG.brandName} page`}
          className="hub-gloss-btn-light flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#141416] transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {shareConfirmed ? (
            <Check className="h-4.5 w-4.5 text-[#9B1414]" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <Share2 className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Centered Transparent RGBA PNG Logo + Editorial Tagline */}
      <div className="-mt-4 flex flex-col items-center text-center">
        <h1 className="sr-only">{BRAND_CONFIG.brandName}</h1>

        {!logoFailed ? (
          <img
            src={BRAND_CONFIG.logoSrc}
            alt={BRAND_CONFIG.logoAlt}
            referrerPolicy="no-referrer"
            width={176}
            height={264}
            onError={() => setLogoFailed(true)}
            className="h-auto w-[166px] sm:w-[178px] select-none object-contain drop-shadow-[0_14px_22px_rgba(20,8,8,0.34)]"
          />
        ) : (
          <div className="flex h-28 w-44 flex-col items-center justify-center rounded-2xl bg-[#141416] px-4 text-center ring-1 ring-white/15">
            <span className="text-xl font-extrabold tracking-[-0.025em] text-white">
              {BRAND_CONFIG.brandName}
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FCA5A5]">
              Premium Beef
            </span>
          </div>
        )}

        <p className="mt-3.5 max-w-[300px] text-[13.5px] font-medium leading-[1.45] tracking-[-0.01em] text-[#FFF1EE] [text-wrap:balance]">
          {BRAND_CONFIG.tagline}
        </p>
      </div>

      {/* Embedded Crisp White 3-Column Trust Metrics Card */}
      <div
        aria-label="Key highlights"
        className="mt-5 grid grid-cols-3 divide-x divide-[#ECECEF] rounded-[20px] bg-white px-2 py-3.5 text-[#141416] shadow-[0_12px_28px_rgba(32,6,6,0.22)] ring-1 ring-black/[0.04]"
      >
        {BRAND_CONFIG.trustMetrics.map((metric) => (
          <div
            key={metric.value}
            className="flex flex-col items-center justify-center px-1.5 text-center"
          >
            <span className="text-[12.5px] sm:text-[14px] font-extrabold leading-tight tracking-[-0.025em] text-[#141416] tabular-nums whitespace-nowrap">
              {metric.value}
            </span>
            <span className="mt-1 whitespace-pre-line text-[10.5px] font-semibold leading-[1.25] text-[#606068] [text-wrap:balance]">
              {metric.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
