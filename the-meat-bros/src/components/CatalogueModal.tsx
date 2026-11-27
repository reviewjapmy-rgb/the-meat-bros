import { useEffect, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  MessageCircle,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { buildWhatsAppUrl } from '../utils/contact';

interface CatalogueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CatalogueModal({ isOpen, onClose }: CatalogueModalProps) {
  const [activePage, setActivePage] = useState<1 | 2>(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [imgErrorPages, setImgErrorPages] = useState<Record<number, boolean>>({});
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const scrollPaneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsZoomed(false);
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    setIsZoomed(false);
    if (scrollPaneRef.current) {
      scrollPaneRef.current.scrollTo({ top: 0, left: 0 });
    }
  }, [activePage]);

  if (!isOpen) {
    return null;
  }

  const currentPage =
    BRAND_CONFIG.catalogue.pages.find((p) => p.pageNumber === activePage) ??
    BRAND_CONFIG.catalogue.pages[0];

  const whatsappUrl = buildWhatsAppUrl(
    BRAND_CONFIG.contact.waDigits,
    BRAND_CONFIG.contact.waPrefillMessage,
  );

  const toggleZoom = () => {
    setIsZoomed((prev) => !prev);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalogue-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[3px] sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-hub-sheet flex max-h-[92svh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] bg-[#F7F7F8] text-[#141416] shadow-[0_24px_60px_rgba(0,0,0,0.4)] ring-1 ring-black/10 sm:rounded-[28px]">
        {/* Drag affordance on mobile */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-black/15" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-3 sm:pt-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9B1414]">
              {BRAND_CONFIG.catalogue.kicker}
            </p>
            <h2
              id="catalogue-modal-title"
              className="truncate text-[18px] font-extrabold tracking-[-0.025em] text-[#141416]"
            >
              {BRAND_CONFIG.catalogue.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close catalogue modal"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#141416] shadow-sm ring-1 ring-black/[0.08] transition-transform duration-150 hover:bg-[#EFEFF2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
          >
            <X className="h-5 w-5" strokeWidth={2.25} />
          </button>
        </div>

        {/* Page 1 / Page 2 Switcher + Zoom Toggle */}
        <div className="flex items-center justify-between gap-2 px-5 pb-3">
          <div
            role="tablist"
            aria-label="Catalogue pages"
            className="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-2xl bg-[#E9E9EE] p-1"
          >
            {BRAND_CONFIG.catalogue.pages.map((page) => {
              const selected = activePage === page.pageNumber;
              return (
                <button
                  key={page.pageNumber}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActivePage(page.pageNumber)}
                  className={`min-h-[38px] min-w-0 cursor-pointer truncate rounded-xl px-2 py-1.5 text-[11.5px] sm:text-[12px] font-bold tracking-[-0.01em] whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414] ${
                    selected
                      ? 'bg-[#141416] text-white shadow-sm'
                      : 'text-[#52525B] hover:text-[#141416]'
                  }`}
                >
                  {page.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleZoom}
            aria-pressed={isZoomed}
            aria-label={isZoomed ? 'Reset catalogue zoom' : 'Zoom catalogue to 165%'}
            className={`flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl px-3 text-[12px] font-bold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414] ${
              isZoomed
                ? 'bg-[#9B1414] text-white'
                : 'bg-white text-[#141416] ring-1 ring-black/[0.08] hover:bg-[#EFEFF2]'
            }`}
          >
            {isZoomed ? (
              <>
                <ZoomOut className="h-4 w-4" />
                <span>100%</span>
              </>
            ) : (
              <>
                <ZoomIn className="h-4 w-4" />
                <span>165%</span>
              </>
            )}
          </button>
        </div>

        {/* Crisp JPEG Page Preview with Tap-to-Zoom (165% pan-x/pan-y) */}
        <div className="min-h-0 flex-1 overflow-hidden px-5">
          <div
            ref={scrollPaneRef}
            data-zoomed={isZoomed ? 'true' : 'false'}
            className="h-full max-h-[46svh] overflow-auto rounded-2xl bg-[#E4E4E9] p-2 ring-1 ring-inset ring-black/[0.08] touch-pan-x touch-pan-y"
          >
            {!imgErrorPages[currentPage.pageNumber] ? (
              <button
                type="button"
                onClick={toggleZoom}
                aria-label={
                  isZoomed
                    ? `Zoom out from ${currentPage.title}`
                    : `Tap to zoom ${currentPage.title} to 165%`
                }
                className="block w-full cursor-zoom-in border-0 bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
                style={{ cursor: isZoomed ? 'zoom-out' : 'zoom-in' }}
              >
                <div
                  className="mx-auto transition-[width] duration-200 ease-out"
                  style={{ width: isZoomed ? '165%' : '100%' }}
                >
                  <img
                    src={currentPage.imageSrc}
                    alt={currentPage.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrorPages((prev) => ({
                        ...prev,
                        [currentPage.pageNumber]: true,
                      }))
                    }
                    className="block h-auto w-full rounded-xl bg-white shadow-sm select-none"
                  />
                </div>
              </button>
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl bg-white p-6 text-center">
                <p className="text-[14px] font-bold text-[#141416]">
                  {currentPage.title}
                </p>
                <p className="mt-1 text-[12px] text-[#64646E]">
                  Use Open Full PDF or Download PDF below to view the print-ready catalogue.
                </p>
              </div>
            )}
          </div>
          <p className="mt-1.5 text-center text-[11px] font-medium text-[#6C6C75]">
            {isZoomed
              ? 'Zoomed 165% — drag to pan, or tap preview to reset'
              : 'Tap preview to zoom 165% for fine cut & price details'}
          </p>
        </div>

        {/* 3-Column Quick Pricing Strip + Actions */}
        <div className="mt-2.5 border-t border-black/[0.06] bg-white px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3.5">
          <div className="grid grid-cols-3 divide-x divide-[#ECECEF] rounded-2xl bg-[#F7F7F8] py-2.5 text-center ring-1 ring-inset ring-black/[0.05]">
            {BRAND_CONFIG.catalogue.quickPricing.map((item) => (
              <div key={item.label} className="px-1.5">
                <span className="block text-[13px] font-extrabold tracking-[-0.02em] text-[#141416] tabular-nums whitespace-nowrap">
                  {item.value}
                </span>
                <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-[#6C6C75]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <a
              href={`${BRAND_CONFIG.catalogue.pdfPath}?download=1`}
              download={BRAND_CONFIG.catalogue.pdfDownloadFilename}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[#F3F3F6] px-3 text-[13px] font-bold text-[#141416] ring-1 ring-inset ring-black/[0.07] whitespace-nowrap transition-colors duration-150 hover:bg-[#E8E8ED] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
            >
              <Download className="h-4 w-4 shrink-0" strokeWidth={2.2} />
              <span>Download PDF</span>
            </a>

            <a
              href={BRAND_CONFIG.catalogue.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[#F3F3F6] px-3 text-[13px] font-bold text-[#141416] ring-1 ring-inset ring-black/[0.07] whitespace-nowrap transition-colors duration-150 hover:bg-[#E8E8ED] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
            >
              <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2.2} />
              <span>Open Full PDF</span>
            </a>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hub-brand-gradient mt-2.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-[14px] font-extrabold tracking-[-0.01em] text-white shadow-[0_10px_22px_rgba(155,20,20,0.28)] whitespace-nowrap transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
          >
            <MessageCircle className="h-4.5 w-4.5 shrink-0" strokeWidth={2.3} />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
