import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { BRAND_CONFIG } from './config/links';
import { HeroCard } from './components/HeroCard';
import { PrimaryOrderCta } from './components/PrimaryOrderCta';
import { AvailableNowCard } from './components/AvailableNowCard';
import { CutsCatalogueCard } from './components/CutsCatalogueCard';
import { BulkEnquiryCard } from './components/BulkEnquiryCard';
import { SocialsBentoCard } from './components/SocialsBentoCard';
import { SaveContactPill } from './components/SaveContactPill';
import { CatalogueModal } from './components/CatalogueModal';
import { AdminStockModal } from './components/AdminStockModal';
import { useLiveInventory } from './hooks/useLiveInventory';
import { copyTextWithFastFallback } from './utils/contact';

export default function App() {
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [shareConfirmed, setShareConfirmed] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  const {
    inventory,
    authUser,
    isCloudAdmin,
    isAuthBusy,
    isPublishing,
    signInAdminWithGoogle,
    signOutAdmin,
    publishInventoryUpdate,
  } = useLiveInventory();

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const handleShare = useCallback(async () => {
    const shareUrl = window.location.href;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: BRAND_CONFIG.share.title,
          text: BRAND_CONFIG.share.text,
          url: shareUrl,
        });
        setShareConfirmed(true);
        showToast('Link shared');
        if (shareTimerRef.current !== null) {
          window.clearTimeout(shareTimerRef.current);
        }
        shareTimerRef.current = window.setTimeout(() => setShareConfirmed(false), 2400);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    const copied = await copyTextWithFastFallback(shareUrl, 250);
    setShareConfirmed(true);
    showToast(copied ? 'Link copied to clipboard' : 'Ready to share this page');
    if (shareTimerRef.current !== null) {
      window.clearTimeout(shareTimerRef.current);
    }
    shareTimerRef.current = window.setTimeout(() => setShareConfirmed(false), 2400);
  }, [showToast]);

  return (
    <div className="hub-canvas-grid hub-safe-pad min-h-[100svh] w-full overflow-x-clip">
      <main className="mx-auto flex w-full max-w-[430px] flex-col gap-4">
        <HeroCard
          inventory={inventory}
          onShare={handleShare}
          shareConfirmed={shareConfirmed}
        />

        <PrimaryOrderCta inventory={inventory} />

        <AvailableNowCard inventory={inventory} />

        <CutsCatalogueCard
          inventory={inventory}
          onOpenCataloguePdf={() => setCatalogueOpen(true)}
        />

        <BulkEnquiryCard />

        <SocialsBentoCard />

        <SaveContactPill onNotify={showToast} />

        <footer className="flex flex-col items-center gap-3 pb-2 pt-2 text-center animate-hub-fade animate-hub-delay-4">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11.5px] font-semibold tracking-[-0.01em] text-[#6E6E78] tabular-nums">
            <span>
              {BRAND_CONFIG.footer.copyright} &bull; {BRAND_CONFIG.footer.registration}
            </span>
            <span aria-hidden="true" className="text-[#C4C4CC]">
              &middot;
            </span>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              aria-label="Open Admin Stock Manager"
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#767681] transition-colors hover:bg-black/[0.04] hover:text-[#141416] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
            >
              <Lock className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
              <span>Admin</span>
            </button>
          </div>

          <a
            href={BRAND_CONFIG.footer.createdByUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${BRAND_CONFIG.footer.createdByLabel} ${BRAND_CONFIG.footer.createdByBrand}`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white py-1.5 pl-3.5 pr-1.5 shadow-[0_6px_18px_rgba(17,17,17,0.06)] ring-1 ring-black/[0.06] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F54B0A]"
          >
            <span className="text-[11px] font-semibold tracking-[-0.01em] text-[#5E5E68] whitespace-nowrap">
              {BRAND_CONFIG.footer.createdByLabel}
            </span>
            <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#FF7022] via-[#F54B0A] to-[#E93D00] px-2.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
              <img
                src={BRAND_CONFIG.footer.createdByLogoSrc}
                alt={BRAND_CONFIG.footer.createdByBrand}
                referrerPolicy="no-referrer"
                width={78}
                height={17}
                className="h-[15px] w-auto select-none object-contain"
              />
            </span>
          </a>
        </footer>
      </main>

      <CatalogueModal
        isOpen={catalogueOpen}
        onClose={() => setCatalogueOpen(false)}
      />

      <AdminStockModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        inventory={inventory}
        authUser={authUser}
        isCloudAdmin={isCloudAdmin}
        isAuthBusy={isAuthBusy}
        isPublishing={isPublishing}
        onSignInGoogle={signInAdminWithGoogle}
        onSignOutGoogle={signOutAdmin}
        onPublish={publishInventoryUpdate}
        onNotify={showToast}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-hub-toast pointer-events-none fixed bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 z-[60] flex max-w-[calc(100vw-32px)] items-center gap-2 rounded-2xl bg-[#141416] px-4 py-2.5 text-[12.5px] font-semibold leading-snug text-white shadow-[0_14px_30px_rgba(0,0,0,0.28)] ring-1 ring-white/12"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C6221B] text-white">
            <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
