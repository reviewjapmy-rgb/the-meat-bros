import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  XCircle,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';
import {
  buildCutWhatsAppMessage,
  formatLastUpdated,
  getStockBadgeInfo,
  type WeeklyBatchState,
} from '../utils/inventory';

interface CutsCatalogueCardProps {
  inventory: WeeklyBatchState;
  onOpenCataloguePdf: () => void;
}

export function CutsCatalogueCard({
  inventory,
  onOpenCataloguePdf,
}: CutsCatalogueCardProps) {
  const { cutsSection, contact } = BRAND_CONFIG;
  const lastUpdatedLabel = formatLastUpdated(inventory.updatedAtIso);

  return (
    <section
      aria-labelledby="cuts-catalogue-heading"
      className="rounded-3xl bg-white p-5 shadow-[0_12px_30px_rgba(17,17,17,0.06)] ring-1 ring-black/[0.06] animate-hub-fade animate-hub-delay-2"
    >
      {/* Header + Secondary PDF Menu Trigger */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#9B1414]">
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
          <FileText
            className="h-3.5 w-3.5 text-[#9B1414]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <span>{cutsSection.pdfButtonLabel}</span>
        </button>
      </div>

      {/* Live Weekly Drop & Last Updated Urgency Bar */}
      <div className="mt-3.5 flex flex-col gap-1 rounded-2xl bg-[#F7F7F9] px-3.5 py-2.5 ring-1 ring-inset ring-black/[0.05]">
        <div className="flex items-center gap-2 text-[12px] font-extrabold text-[#141416]">
          <CalendarClock
            className="h-3.5 w-3.5 shrink-0 text-[#9B1414]"
            strokeWidth={2.3}
            aria-hidden="true"
          />
          <span className="truncate">{inventory.weeklyDropDate}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64646E] tabular-nums">
          <Clock
            className="h-3 w-3 shrink-0 text-[#7A7A85]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <span>Last Updated: {lastUpdatedLabel}</span>
        </div>
      </div>

      {/* Directly Browsable Cuts List with Live Stock Badges & Auto Pre-Order Switch */}
      <div className="mt-3 divide-y divide-[#EFEFF2]">
        {cutsSection.items.map((cut) => {
          const remaining = inventory.stocks[cut.id] ?? cut.defaultStock;
          const badge = getStockBadgeInfo(remaining, inventory.weeklyDropDate);
          const dynamicPrice = cut.featured ? inventory.pricePerKg : cut.priceLabel;
          const dynamicTag = cut.featured
            ? `${inventory.breed} • ${inventory.approxWeight}`
            : cut.weightOrTag;
          const waMessage = buildCutWhatsAppMessage(cut, inventory, badge.isSoldOut);
          const orderUrl = buildWhatsAppUrl(contact.waDigits, waMessage);

          return (
            <article
              key={cut.id}
              data-cut-id={cut.id}
              data-stock-tier={badge.tier}
              className="py-4 first:pt-3 last:pb-1.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[15px] font-extrabold leading-snug tracking-[-0.015em] text-[#141416]">
                  {cut.name}
                </h3>
                <span
                  className={`shrink-0 text-[13px] font-extrabold tabular-nums whitespace-nowrap ${
                    cut.featured ? 'text-[#9B1414]' : 'text-[#52525B]'
                  }`}
                >
                  {dynamicPrice}
                </span>
              </div>

              <p className="mt-0.5 text-[11px] font-semibold text-[#7A7A85]">
                {dynamicTag}
              </p>

              <p className="mt-1.5 text-[12px] leading-[1.45] text-[#52525B]">
                {cut.description}
              </p>

              {/* High-Contrast Appetizing Live Stock Indicator + Action Row */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                <div
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-extrabold leading-tight tracking-[-0.01em] tabular-nums ring-1 ring-inset ${
                    badge.tier === 'low'
                      ? 'bg-[#FFF7ED] text-[#9A3412] ring-[#FDBA74]/70'
                      : badge.tier === 'in_stock'
                        ? 'bg-[#ECFDF5] text-[#166534] ring-[#86EFAC]/70'
                        : 'bg-[#FEF2F2] text-[#991B1B] ring-[#FECACA]'
                  }`}
                >
                  {badge.tier === 'low' && (
                    <Flame
                      className="h-3.5 w-3.5 shrink-0 text-[#EA580C]"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  )}
                  {badge.tier === 'in_stock' && (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  )}
                  {badge.tier === 'sold_out' && (
                    <XCircle
                      className="h-3.5 w-3.5 shrink-0 text-[#DC2626]"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  )}
                  <span>{badge.label}</span>
                </div>

                <a
                  href={orderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-sold-out={badge.isSoldOut ? 'true' : 'false'}
                  aria-label={
                    badge.isSoldOut
                      ? `Pre-Order Next Batch for ${cut.name} on WhatsApp`
                      : `Order ${cut.name} via WhatsApp`
                  }
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 text-[12px] font-bold whitespace-nowrap transition-transform duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414] ${
                    badge.isSoldOut
                      ? 'bg-[#F3F3F6] text-[#3F3F46] ring-1 ring-inset ring-black/10 hover:bg-[#E7E7EC]'
                      : cut.featured
                        ? 'hub-brand-gradient text-white shadow-[0_6px_14px_rgba(155,20,20,0.22)]'
                        : 'hub-obsidian-gradient text-white shadow-xs'
                  }`}
                >
                  <span>{badge.ctaLabel}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </article>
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
