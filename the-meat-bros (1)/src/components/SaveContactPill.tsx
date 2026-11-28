import { useEffect, useState } from 'react';
import { Check, UserPlus } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import {
  buildTelHref,
  copyTextWithFastFallback,
  downloadDesktopVCard,
  getBrowserPlatform,
  type ContactPlatform,
} from '../utils/contact';

interface SaveContactPillProps {
  onNotify: (message: string) => void;
}

export function SaveContactPill({ onNotify }: SaveContactPillProps) {
  const [platform, setPlatform] = useState<ContactPlatform>('desktop');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPlatform(getBrowserPlatform());
  }, []);

  const markSavedTemporarily = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3200);
  };

  const handleAndroidOrDesktopClick = async () => {
    const { contact } = BRAND_CONFIG;

    if (platform === 'android') {
      // Never trigger a .vcf download on Android/Samsung:
      // Copy <=14 char short name immediately while foregrounded, then hand off via tel:
      const copied = await copyTextWithFastFallback(contact.shortCopyName, 150);
      markSavedTemporarily();
      onNotify(
        copied
          ? `Copied "${contact.shortCopyName}" — opening Phone app`
          : `Opening Phone app for ${contact.phoneDisplay}`,
      );
      window.location.href = buildTelHref(contact.phoneE164);
      return;
    }

    // Desktop (macOS / Windows / Linux): generate and download RFC 2426 vCard 3.0 .vcf
    downloadDesktopVCard(contact);
    markSavedTemporarily();
    onNotify(`Saved ${contact.vcfFilename}`);
  };

  const secondaryClasses =
    'group mx-auto inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-white px-4 py-2 text-[#141416] shadow-[0_6px_16px_rgba(17,17,17,0.05)] ring-1 ring-black/[0.08] transition-all duration-150 hover:bg-[#FAFAFB] hover:ring-black/[0.14] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]';

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3F3F6] text-[#9B1414] transition-colors duration-150 group-hover:bg-[#9B1414] group-hover:text-white"
      >
        {saved ? (
          <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
        ) : (
          <UserPlus className="h-3.5 w-3.5" strokeWidth={2.25} />
        )}
      </span>
      <span className="text-[12.5px] font-bold tracking-[-0.01em] text-[#141416] whitespace-nowrap">
        {saved ? 'Contact Ready' : 'Save Contact'}
      </span>
      <span className="text-[11.5px] font-semibold text-[#767681] tabular-nums whitespace-nowrap">
        {BRAND_CONFIG.contact.phoneDisplay}
      </span>
    </>
  );

  return (
    <div className="flex justify-center pt-0.5 animate-hub-fade animate-hub-delay-3">
      {platform === 'ios' ? (
        /* iOS / iPadOS: Direct native <a href="/The-Meat-Bros.vcf"> with NO download attribute */
        <a
          href={BRAND_CONFIG.contact.vcfPath}
          onClick={() => {
            markSavedTemporarily();
            onNotify('Opening Apple Contact Sheet');
          }}
          className={secondaryClasses}
          aria-label={`Save ${BRAND_CONFIG.brandName} contact card`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          onClick={handleAndroidOrDesktopClick}
          className={secondaryClasses}
          aria-label={`Save ${BRAND_CONFIG.brandName} contact`}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}
