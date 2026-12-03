import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';
import {
  getTotalRemainingSlabs,
  type WeeklyBatchState,
} from '../utils/inventory';

interface AvailableNowCardProps {
  inventory: WeeklyBatchState;
}

export function AvailableNowCard({ inventory }: AvailableNowCardProps) {
  const { currentBatch, contact } = BRAND_CONFIG;
  const totalSlabs = getTotalRemainingSlabs(inventory.stocks);
  const checkPiecesMessage = `Hi The Meat Bros! Saya nak check available pieces & berat untuk ${inventory.breed} batch (${inventory.pricePerKg}). Boleh share stok terkini?`;
  const checkPiecesUrl = buildWhatsAppUrl(contact.waDigits, checkPiecesMessage);

  const specs = [
    { label: 'Breed', value: inventory.breed },
    { label: 'Dry-Aged', value: inventory.dryAgedDays },
    { label: 'Current Price', value: inventory.pricePerKg, highlight: true },
    { label: 'Approx. Weight', value: inventory.approxWeight },
  ];

  return (
    <section
      aria-labelledby="available-now-heading"
      className="rounded-3xl bg-white p-5 shadow-[0_12px_30px_rgba(17,17,17,0.06)] ring-1 ring-black/[0.06] animate-hub-fade animate-hub-delay-1"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#9B1414]">
            {currentBatch.statusLabel}
          </p>
          <h2
            id="available-now-heading"
            className="mt-0.5 text-[18px] font-extrabold tracking-[-0.025em] text-[#141416]"
          >
            Current Batch &mdash; {inventory.breed}
          </h2>
        </div>

        <span className="shrink-0 pt-0.5 text-[11px] font-bold text-[#6E6E78] tabular-nums whitespace-nowrap">
          {totalSlabs > 0 ? `${totalSlabs} slabs left` : 'Next Drop Open'}
        </span>
      </div>

      {/* 2x2 Scannable Current Batch Specs */}
      <dl className="mt-3.5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#EBEBEF] ring-1 ring-[#EBEBEF]">
        {specs.map((spec) => (
          <div key={spec.label} className="bg-[#FAFAFB] px-3.5 py-3">
            <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#767681]">
              {spec.label}
            </dt>
            <dd
              className={`mt-1 text-[15px] font-extrabold leading-tight tracking-[-0.02em] tabular-nums ${
                spec.highlight ? 'text-[#9B1414]' : 'text-[#141416]'
              }`}
            >
              {spec.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#71717A]">
        <span>{currentBatch.disclaimer}</span>
        <span className="font-bold text-[#141416]">{inventory.weeklyDropDate}</span>
      </div>

      <a
        href={checkPiecesUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hub-brand-gradient group mt-3.5 flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-white shadow-[0_10px_22px_rgba(155,20,20,0.24)] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
      >
        <span className="text-[14px] font-extrabold tracking-[-0.015em]">
          {currentBatch.ctaLabel}
        </span>
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#9B1414] transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
        </span>
      </a>
    </section>
  );
}
