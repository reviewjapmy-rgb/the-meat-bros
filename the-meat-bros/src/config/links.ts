export interface TrustMetric {
  readonly value: string;
  readonly label: string;
}

export interface SocialLinkItem {
  readonly id: 'threads' | 'google' | 'whatsapp' | 'instagram' | 'tiktok';
  readonly label: string;
  readonly handle: string;
  readonly url: string;
}

export interface CataloguePagePreview {
  readonly pageNumber: 1 | 2;
  readonly label: string;
  readonly title: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export interface QuickPriceHighlight {
  readonly value: string;
  readonly label: string;
}

export interface BrandContactConfig {
  /** Full display name used for iOS/Desktop RFC 2426 vCard 3.0 */
  readonly fullName: string;
  /** Short copy name for Android clipboard (MUST be <= 14 chars for Samsung SIM 1 storage) */
  readonly shortCopyName: string;
  /** E.164 formatted phone number with leading '+' */
  readonly phoneE164: string;
  /** Formatted phone display string */
  readonly phoneDisplay: string;
  /** Digits-only E.164 phone for wa.me links */
  readonly waDigits: string;
  /** Pre-filled WhatsApp order message */
  readonly waPrefillMessage: string;
  readonly organization: string;
  readonly title: string;
  readonly website: string;
  readonly note: string;
  readonly vcfPath: string;
  readonly vcfFilename: string;
}

export const BRAND_CONFIG = {
  brandName: 'The Meat Bros',
  ssmNumber: '202603144250',
  tagline: 'Dry-Aged Tomahawk & Premium Beef — Pengzan Pengzan Makan Bhai!',
  logoSrc: '/meat-bros-logo.png',
  logoAlt: 'The Meat Bros — Premium Beef mascot emblem',

  /** Palette constants kept centralized for hero, conversion bands, and accents */
  palette: {
    canvas: '#F7F7F8',
    accentLight: '#C6221B',
    accentMid: '#9B1414',
    accentDark: '#6D0C0C',
    obsidianLight: '#1E1E20',
    obsidianMid: '#141416',
    obsidianDark: '#0E0E10',
  },

  /** 3-column Hero Trust Metrics (concise labels so narrow 360px phones never clip) */
  trustMetrics: [
    {
      value: 'RM100/kg',
      label: 'Dry-Aged\nTomahawk',
    },
    {
      value: 'Cold Chain',
      label: 'Nationwide\nCourier',
    },
    {
      value: 'Puncak Alam',
      label: '& PJ Self\nPickup',
    },
  ] as readonly TrustMetric[],

  /** Band 1 (Obsidian) — Primary CTA */
  primaryCta: {
    kicker: 'DIRECT ORDER DESK',
    title: 'Order on WhatsApp',
    subtitle: '+60 13-444 1886 • Ready & Pre-Order',
  },

  /** Band 2 (Brand Accent) — Secondary CTA (Opens Catalogue Modal) */
  secondaryCta: {
    kicker: 'CUTS & PRICE GUIDE',
    title: 'Product Catalogue PDF',
    subtitle: 'Tomahawk, Ribeye, Striploin & T-Bone',
  },

  /** Band 3 (White) — Tertiary CTA (Google Reviews) */
  tertiaryCta: {
    kicker: 'GOOGLE REVIEWS',
    title: 'Give Us a Review!',
    subtitle: 'Loved our steak? Share your review',
    url: 'https://search.google.com/local/writereview?placeid=ChIJaQU53bFZzDER48ESn4SXm4k',
  },

  /** Social Directory Card */
  socialSectionKicker: 'OFFICIAL CHANNELS',
  socialSectionTitle: 'Follow & Connect',
  socials: [
    {
      id: 'threads',
      label: 'Threads',
      handle: '@aamirulalee • Fresh Stock Drops',
      url: 'https://www.threads.com/@aamirulalee?igshid=NTc4MTIwNjQ2YQ==',
    },
    {
      id: 'google',
      label: 'Give Us a Review!',
      handle: 'Google Reviews • Rate The Meat Bros',
      url: 'https://search.google.com/local/writereview?placeid=ChIJaQU53bFZzDER48ESn4SXm4k',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Orders',
      handle: '+60 13-444 1886 • Direct Order Line',
      url: 'https://wa.me/60134441886?text=Hi%20The%20Meat%20Bros!%20Saya%20nak%20order%20Dry-Aged%20Tomahawk%20%2F%20Premium%20Beef%20cuts.%20Boleh%20share%20stok%20terkini%3F',
    },
  ] as readonly SocialLinkItem[],

  /** Cross-OS Save Contact Details */
  contact: {
    fullName: 'The Meat Bros — Amirul Hafiz',
    shortCopyName: 'The Meat Bros', // 13 chars (<= 14 chars for Samsung SIM 1 compatibility)
    phoneE164: '+60134441886',
    phoneDisplay: '+60 13-444 1886',
    waDigits: '60134441886',
    waPrefillMessage:
      'Hi The Meat Bros! Saya nak order Dry-Aged Tomahawk / Premium Beef cuts. Boleh share stok terkini?',
    organization: 'The Meat Bros',
    title: 'Dry-Aged Tomahawk & Premium Beef (SSM 202603144250)',
    website:
      'https://search.google.com/local/writereview?placeid=ChIJaQU53bFZzDER48ESn4SXm4k',
    note: 'Dry-Aged Tomahawk RM100/kg (500g-1kg++), Ribeye, Striploin & T-Bone. Self-pickup Puncak Alam / PJ & nationwide cold-chain courier. Threads: @aamirulalee',
    vcfPath: '/The-Meat-Bros.vcf',
    vcfFilename: 'The-Meat-Bros.vcf',
  } as BrandContactConfig,

  /** Product Catalogue Modal & Print-Ready A4 PDF */
  catalogue: {
    kicker: '2026 BUTCHER EDITION',
    title: 'The Meat Bros Catalogue',
    pdfPath: '/The-Meat-Bros-Catalogue.pdf',
    pdfDownloadFilename: 'The-Meat-Bros-Catalogue.pdf',
    quickPricing: [
      { value: 'RM100/kg', label: 'Tomahawk' },
      { value: '500g–1kg++', label: 'Per Cut' },
      { value: 'Cold Chain', label: 'MY Courier' },
    ] as readonly QuickPriceHighlight[],
    pages: [
      {
        pageNumber: 1,
        label: 'Page 1 • Cuts',
        title: 'Signature Dry-Aged Cuts & Price Guide',
        imageSrc: '/catalogue-page-1.jpg',
        imageAlt:
          'The Meat Bros Catalogue Page 1 — Dry-Aged Tomahawk RM100/kg, Ribeye, Striploin, and T-Bone cuts',
      },
      {
        pageNumber: 2,
        label: 'Page 2 • Guide',
        title: 'Cold-Chain Delivery, Pickup & Sear Guide',
        imageSrc: '/catalogue-page-2.jpg',
        imageAlt:
          'The Meat Bros Catalogue Page 2 — Puncak Alam & PJ Self-Pickup, Cold-Chain Courier, and Steak Sear Guide',
      },
    ] as readonly CataloguePagePreview[],
  },

  /** Share Sheet Metadata */
  share: {
    title: 'The Meat Bros — Dry-Aged Tomahawk & Premium Beef',
    text: 'Pengzan Pengzan Makan Bhai! Check out The Meat Bros dry-aged tomahawk & premium beef cuts from Puncak Alam & PJ:',
  },

  /** Footer */
  footer: {
    copyright: '© 2026 The Meat Bros',
    registration: 'SSM 202603144250',
    createdByLabel: 'Page Created by',
    createdByBrand: 'ReviewJap!',
    createdByLogoSrc: '/reviewjap-logo-white.png',
    createdByUrl: 'https://reviewjap.ai.studio',
  },
} as const;
