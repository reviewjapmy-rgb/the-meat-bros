import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';

interface ConversionBandsProps {
  onOpenCatalogue: () => void;
}

export function ConversionBands({ onOpenCatalogue }: ConversionBandsProps) {
  const whatsappUrl = buildWhatsAppUrl(
    BRAND_CONFIG.contact.waDigits,
    BRAND_CONFIG.contact.waPrefillMessage,
  );

  return (
    <section
      aria-label="Primary actions"
      className="relative rounded-3xl shadow-[0_14px_34px_rgba(17,17,17,0.08)] animate-hub-fade animate-hub-delay-1"
    >
      {/* Band 1 (z-30): Deep Obsidian — Primary WhatsApp Order CTA */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hub-obsidian-gradient group relative z-30 flex min-h-[104px] w-full items-center justify-between gap-3.5 rounded-3xl px-5 py-5 text-left text-white ring-1 ring-inset ring-white/10 transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/60">
            {BRAND_CONFIG.primaryCta.kicker}
          </p>
          <h2 className="mt-1 text-[20px] font-extrabold leading-tight tracking-[-0.025em] text-white">
            {BRAND_CONFIG.primaryCta.title}
          </h2>
          <p className="mt-1 truncate text-[12.5px] font-medium text-white/75 tabular-nums">
            {BRAND_CONFIG.primaryCta.subtitle}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="hub-gloss-btn-light flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#141416] transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2.35} />
        </span>
      </a>

      {/* Band 2 (z-20): Brand Crimson Gradient — Opens Cuts & Price Catalogue Modal */}
      <button
        type="button"
        onClick={onOpenCatalogue}
        className="hub-brand-gradient group relative z-20 -mt-5 flex min-h-[118px] w-full cursor-pointer items-center justify-between gap-3.5 rounded-b-3xl px-5 pb-5 pt-9 text-left text-white ring-1 ring-inset ring-white/12 transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/75">
            {BRAND_CONFIG.secondaryCta.kicker}
          </p>
          <h2 className="mt-1 text-[20px] font-extrabold leading-tight tracking-[-0.025em] text-white">
            {BRAND_CONFIG.secondaryCta.title}
          </h2>
          <p className="mt-1 truncate text-[12.5px] font-medium text-[#FFE6E2]">
            {BRAND_CONFIG.secondaryCta.subtitle}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="hub-gloss-btn-light flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#9B1414] transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2.35} />
        </span>
      </button>

      {/* Band 3 (z-10): Crisp Pure White — Official Google Business Profile */}
      <a
        href={BRAND_CONFIG.tertiaryCta.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative z-10 -mt-5 flex min-h-[116px] w-full items-center justify-between gap-3.5 rounded-b-3xl bg-white px-5 pb-5 pt-9 text-left text-[#141416] ring-1 ring-inset ring-black/[0.06] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7A7A85]">
            {BRAND_CONFIG.tertiaryCta.kicker}
          </p>
          <h2 className="mt-1 text-[19.5px] font-extrabold leading-tight tracking-[-0.025em] text-[#141416]">
            {BRAND_CONFIG.tertiaryCta.title}
          </h2>
          <p className="mt-1 truncate text-[12.5px] font-medium text-[#5E5E68]">
            {BRAND_CONFIG.tertiaryCta.subtitle}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="hub-gloss-btn-dark flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2.35} />
        </span>
      </a>
    </section>
  );
}
