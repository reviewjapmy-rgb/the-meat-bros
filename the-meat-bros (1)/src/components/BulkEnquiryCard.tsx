import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';

export function BulkEnquiryCard() {
  const { bulkOffer, contact } = BRAND_CONFIG;
  const bulkUrl = buildWhatsAppUrl(
    contact.waDigits,
    bulkOffer.waPrefillMessage,
  );

  return (
    <section
      aria-labelledby="bulk-enquiry-heading"
      className="hub-obsidian-gradient rounded-3xl p-5 text-white shadow-[0_14px_32px_rgba(14,14,16,0.16)] ring-1 ring-inset ring-white/10 animate-hub-fade animate-hub-delay-2"
    >
      <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FCA5A5]">
        {bulkOffer.kicker}
      </p>
      <h2
        id="bulk-enquiry-heading"
        className="mt-1 text-[19px] font-extrabold leading-tight tracking-[-0.025em] text-white"
      >
        {bulkOffer.title}
      </h2>
      <p className="mt-1 text-[13px] font-medium leading-[1.45] text-white/75">
        {bulkOffer.subtitle}
      </p>

      <a
        href={bulkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hub-gloss-btn-light group mt-4 flex min-h-[46px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[#141416] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span className="text-[13.5px] font-extrabold tracking-[-0.015em]">
          {bulkOffer.ctaLabel}
        </span>
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#141416] text-white transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
        </span>
      </a>
    </section>
  );
}
