import { ArrowUpRight, FileText } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';

interface CutsCatalogueCardProps {
  onOpenCataloguePdf: () => void;
}

export function CutsCatalogueCard({
  onOpenCataloguePdf,
}: CutsCatalogueCardProps) {
  const { cutsSection, contact } = BRAND_CONFIG;

  return (
    <section
      aria-labelledby="cuts-catalogue-heading"
      className="rounded-3xl bg-white p-5 shadow-[0_12px_30px_rgba(17,17,17,0.06)] ring-1 ring-black/[0.06] animate-hub-fade animate-hub-delay-2"
    >
      {/* Header + Secondary PDF Menu Trigger */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7A7A85]">
            {cutsSection.kicker}
          </p>
          <h2
            id="cuts-catalogue-heading"
            className="mt-0.5 text-[18px] font-extrabold tracking-[-0.025em] text-[#141416]"
          >
            {cutsSection.title}
          </h2>
          <p className="mt-0.5 text-[11px] font-medium text-[#71717A]">
            {cutsSection.disclaimer}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCataloguePdf}
          aria-label="Preview printable PDF menu"
          className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#F4F4F6] px-3 py-1.5 text-[12px] font-bold text-[#141416] ring-1 ring-inset ring-black/[0.07] whitespace-nowrap transition-colors duration-150 hover:bg-[#EAEAEF] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
        >
          <FileText className="h-3.5 w-3.5 text-[#9B1414]" strokeWidth={2.2} aria-hidden="true" />
          <span>{cutsSection.pdfButtonLabel}</span>
        </button>
      </div>

      {/* Directly Browsable Cuts List */}
      <div className="mt-3 divide-y divide-[#EFEFF2]">
        {cutsSection.items.map((cut) => {
          const enquireUrl = buildWhatsAppUrl(
            contact.waDigits,
            cut.waPrefillMessage,
          );
          return (
            <div
              key={cut.id}
              className="flex items-center justify-between gap-3 py-3.5 first:pt-2.5 last:pb-1"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-[14.5px] font-extrabold leading-snug tracking-[-0.015em] text-[#141416]">
                    {cut.name}
                  </h3>
                  <span
                    className={`text-[12.5px] font-extrabold tabular-nums whitespace-nowrap ${
                      cut.featured ? 'text-[#9B1414]' : 'text-[#52525B]'
                    }`}
                  >
                    {cut.priceLabel}
                  </span>
                </div>

                <p className="mt-0.5 text-[11px] font-semibold text-[#7A7A85]">
                  {cut.weightOrTag}
                </p>
                <p className="mt-1 text-[12px] leading-[1.4] text-[#52525B]">
                  {cut.description}
                </p>
              </div>

              <a
                href={enquireUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${cut.name} on WhatsApp`}
                className={`flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-[12px] font-bold whitespace-nowrap transition-transform duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414] ${
                  cut.featured
                    ? 'hub-obsidian-gradient text-white shadow-sm'
                    : 'bg-[#F4F4F6] text-[#141416] ring-1 ring-inset ring-black/[0.06] hover:bg-[#141416] hover:text-white'
                }`}
              >
                <span>Enquire</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              </a>
            </div>
          );
        })}
      </div>

      {/* Quiet Secondary PDF Option Footer */}
      <div className="mt-3 border-t border-[#EFEFF2] pt-3">
        <button
          type="button"
          onClick={onOpenCataloguePdf}
          className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl bg-[#F7F7F9] px-3.5 py-2 text-left text-[12px] font-semibold text-[#52525B] ring-1 ring-inset ring-black/[0.05] transition-colors duration-150 hover:bg-[#EFEFF3] hover:text-[#141416] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
        >
          <span>Prefer a downloadable menu &amp; sear guide?</span>
          <span className="shrink-0 pl-2 font-bold text-[#9B1414] whitespace-nowrap">
            Open PDF &rarr;
          </span>
        </button>
      </div>
    </section>
  );
}
