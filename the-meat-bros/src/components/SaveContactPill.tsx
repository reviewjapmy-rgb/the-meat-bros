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

  const pillClasses =
    'hub-obsidian-gradient group mx-auto flex min-h-[58px] w-full max-w-[300px] cursor-pointer items-center justify-between gap-3 rounded-full pl-6 pr-2 py-1.5 text-white shadow-[0_14px_30px_rgba(14,14,16,0.22)] ring-1 ring-inset ring-white/12 transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]';

  const innerContent = (
    <>
      <div className="min-w-0 text-left">
        <span className="block text-[14.5px] font-bold leading-tight tracking-[-0.015em] text-white">
          {saved ? 'Contact Ready' : 'Save Contact'}
        </span>
        <span className="block truncate text-[11px] font-medium text-white/65 tabular-nums">
          {BRAND_CONFIG.contact.phoneDisplay}
        </span>
      </div>

      <span
        aria-hidden="true"
        className="hub-gloss-btn-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-150 group-hover:scale-[1.04]"
      >
        {saved ? (
          <Check className="h-5 w-5" strokeWidth={2.5} />
        ) : (
          <UserPlus className="h-5 w-5" strokeWidth={2.25} />
        )}
      </span>
    </>
  );

  return (
    <div className="pt-1 animate-hub-fade animate-hub-delay-3">
      {platform === 'ios' ? (
        /* iOS / iPadOS: Direct native <a href="/The-Meat-Bros.vcf"> with NO download attribute */
        <a
          href={BRAND_CONFIG.contact.vcfPath}
          onClick={() => {
            markSavedTemporarily();
            onNotify('Opening Apple Contact Sheet');
          }}
          className={pillClasses}
          aria-label={`Save ${BRAND_CONFIG.brandName} contact card`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          onClick={handleAndroidOrDesktopClick}
          className={pillClasses}
          aria-label={`Save ${BRAND_CONFIG.brandName} contact`}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}
