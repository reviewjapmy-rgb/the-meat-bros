import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';
import type { WeeklyBatchState } from '../utils/inventory';

interface PrimaryOrderCtaProps {
  inventory: WeeklyBatchState;
}

export function PrimaryOrderCta({ inventory }: PrimaryOrderCtaProps) {
  const prefillMessage = `Hi The Meat Bros! Saya nak check current stock, weight & pricing untuk ${inventory.breed} batch (${inventory.pricePerKg}).`;
  const whatsappUrl = buildWhatsAppUrl(
    BRAND_CONFIG.contact.waDigits,
    prefillMessage,
  );

  return (
    <section
      aria-label="Primary WhatsApp order action"
      className="animate-hub-fade animate-hub-delay-1"
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hub-obsidian-gradient group flex min-h-[96px] w-full items-center justify-between gap-3.5 rounded-3xl px-5 py-4.5 text-left text-white shadow-[0_16px_34px_rgba(14,14,16,0.2)] ring-1 ring-inset ring-white/10 transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/65">
            {BRAND_CONFIG.primaryCta.kicker}
          </p>
          <h2 className="mt-0.5 text-[20px] font-extrabold leading-tight tracking-[-0.025em] text-white">
            {BRAND_CONFIG.primaryCta.title}
          </h2>
          <p className="mt-1 text-[12.5px] font-medium leading-snug text-white/80">
            {BRAND_CONFIG.primaryCta.subtitle}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="hub-gloss-btn-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2.4} />
        </span>
      </a>
    </section>
  );
}
