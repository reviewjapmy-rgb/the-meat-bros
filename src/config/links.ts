export type CutId = 'tomahawk' | 'ribeye' | 'striploin' | 't-bone' | 'brisket';

export interface TrustMetric {
  readonly value: string;
  readonly label: string;
}

export interface CurrentBatchConfig {
  /** Default batch values — overridden in real time by Firestore / Admin Stock Manager */
  readonly statusLabel: string;
  readonly batchTitle: string;
  readonly breed: string;
  readonly dryAgedDays: string;
  readonly pricePerKg: string;
  readonly approxWeight: string;
  readonly weeklyDropDate: string;
  readonly disclaimer: string;
  readonly ctaLabel: string;
  readonly waPrefillMessage: string;
}

export interface ProductCutItem {
  readonly id: CutId;
  readonly name: string;
  readonly priceLabel: string;
  readonly weightOrTag: string;
  readonly description: string;
  readonly featured?: boolean;
  readonly defaultStock: number;
  readonly waPrefillMessage: string;
}

export interface BulkOrderConfig {
  readonly kicker: string;
  readonly title: string;
  readonly subtitle: string;
  readonly ctaLabel: string;
  readonly waPrefillMessage: string;
}

export interface SocialLinkItem {
  readonly id: 'threads' | 'google';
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
  /** Default pre-filled WhatsApp order message */
  readonly waPrefillMessage: string;
  readonly organization: string;
  readonly title: string;
  readonly website: string;
  readonly note: string;
  readonly vcfPath: string;
  readonly vcfFilename: string;
}

/**
 * ============================================================================
 * EASY BATCH & ADMIN CONFIG
 * Default values used as offline fallback; live values sync from Firestore
 * whenever Amirul publishes an update in the mobile Admin Stock Manager.
 * ============================================================================
 */
const CURRENT_BATCH: CurrentBatchConfig = {
  statusLabel: 'AVAILABLE NOW',
  batchTitle: 'Current Batch — Charolais',
  breed: 'Charolais',
  dryAgedDays: '21–28 Days',
  pricePerKg: 'RM125/kg',
  approxWeight: '500g – 1.2kg+',
  weeklyDropDate: 'Fresh Drop: Friday, 4 Dec',
  disclaimer: 'Price varies by breed & batch',
  ctaLabel: 'Check Available Pieces',
  waPrefillMessage:
    'Hi The Meat Bros! Saya nak check available pieces & berat untuk Charolais batch (RM125/kg). Boleh share stok terkini?',
};

export const BRAND_CONFIG = {
  brandName: 'The Meat Bros',
  ssmNumber: '202603144250',
  heroHeadline: 'Dry-Aged Tomahawk & Premium Beef',
  tagline: 'Pengzan Pengzan Makan Bhai! • Puncak Alam & PJ',
  logoSrc: '/meat-bros-logo.png',
  logoAlt: 'The Meat Bros — Premium Beef mascot emblem',

  /** Admin Stock Manager settings (easily editable 4-digit PIN) */
  admin: {
    pin: '8822',
    bootstrapAdminEmail: 'skyepie721@gmail.com',
    inventoryCollection: 'inventory',
    inventoryDocId: 'weekly-batch',
    lowStockThreshold: 5,
  },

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

  /** Default batch info (synced live with Firestore) */
  currentBatch: CURRENT_BATCH,

  /** 3-column Hero Trust & Live Batch Strip */
  trustMetrics: [
    {
      value: CURRENT_BATCH.breed,
      label: 'Current\nBreed',
    },
    {
      value: CURRENT_BATCH.pricePerKg,
      label: 'Current\nBatch Price',
    },
    {
      value: 'Cold Chain',
      label: 'Pickup &\nMY Courier',
    },
  ] as readonly TrustMetric[],

  /** Primary Action CTA (Main Website Action — Obsidian) */
  primaryCta: {
    kicker: 'FAST WHATSAPP ORDER',
    title: 'Order on WhatsApp',
    subtitle: 'Check Current Stock, Weight & Pricing',
    waPrefillMessage:
      'Hi The Meat Bros! Saya nak check current stock, weight & pricing untuk Charolais batch (RM125/kg).',
  },

  /** On-Page Product Cuts & Live Inventory Catalogue */
  cutsSection: {
    kicker: 'LIVE WEEKLY BATCH & MENU',
    title: 'Browse Cuts',
    disclaimer: CURRENT_BATCH.disclaimer,
    pdfButtonLabel: 'PDF Menu',
    items: [
      {
        id: 'tomahawk',
        name: 'Dry-Aged Tomahawk',
        priceLabel: CURRENT_BATCH.pricePerKg,
        weightOrTag: `${CURRENT_BATCH.breed} • ${CURRENT_BATCH.approxWeight}`,
        description:
          'Signature long-bone ribeye dry-aged for concentrated beef flavour and tender marbling.',
        featured: true,
        defaultStock: 4,
        waPrefillMessage: `Hi The Meat Bros! Saya berminat dengan Dry-Aged Tomahawk (${CURRENT_BATCH.breed} • ${CURRENT_BATCH.pricePerKg}). Boleh share available pieces & berat?`,
      },
      {
        id: 'ribeye',
        name: 'Premium Ribeye',
        priceLabel: 'Ask Batch Price',
        weightOrTag: 'Thick Boneless Cut',
        description:
          'Rich intramuscular marbling cut thick for cast-iron basting or charcoal grill.',
        defaultStock: 12,
        waPrefillMessage: `Hi The Meat Bros! Saya nak check stok & harga terkini untuk Premium Ribeye (${CURRENT_BATCH.breed} batch).`,
      },
      {
        id: 'striploin',
        name: 'Prime Striploin',
        priceLabel: 'Ask Batch Price',
        weightOrTag: 'Thick Cut • Crisp Fat Cap',
        description:
          'Balanced lean-to-fat cap with clean beefy bite, ideal for quick sear and slicing.',
        defaultStock: 8,
        waPrefillMessage: `Hi The Meat Bros! Saya nak check stok & harga terkini untuk Prime Striploin (${CURRENT_BATCH.breed} batch).`,
      },
      {
        id: 't-bone',
        name: 'Classic T-Bone',
        priceLabel: 'Ask Batch Price',
        weightOrTag: 'Bone-In Dual Cut',
        description:
          'Tenderloin and striploin together on the bone — built for weekend BBQ feasts.',
        defaultStock: 3,
        waPrefillMessage: `Hi The Meat Bros! Saya nak check stok & harga terkini untuk Classic T-Bone (${CURRENT_BATCH.breed} batch).`,
      },
      {
        id: 'brisket',
        name: 'Beef Brisket',
        priceLabel: 'Ask Batch Price',
        weightOrTag: 'Low & Slow Smoker Cut',
        description:
          'Whole point-and-flat brisket ideal for backyard smoking, braising, or weekend brisket sessions.',
        defaultStock: 0,
        waPrefillMessage: `Hi The Meat Bros! Saya nak check stok & harga terkini untuk Beef Brisket (${CURRENT_BATCH.breed} batch).`,
      },
    ] as readonly ProductCutItem[],
  },

  /** Bulk Purchase Enquiry Section */
  bulkOffer: {
    kicker: 'WHOLESALE & EVENTS',
    title: 'Buying in Bulk?',
    subtitle: 'Special pricing available for bulk purchases.',
    ctaLabel: 'Enquire for Bulk Pricing',
    waPrefillMessage:
      'Hi The Meat Bros! Saya nak enquire special bulk pricing untuk pembelian bulk / event. Boleh share details & minimum order?',
  } as BulkOrderConfig,

  /** Simplified Official Channels (Threads & Google Reviews only — zero duplicate CTAs) */
  socialSectionKicker: 'OFFICIAL CHANNELS',
  socialSectionTitle: 'Follow & Review',
  socials: [
    {
      id: 'threads',
      label: 'Threads',
      handle: '@aamirulalee • Fresh Batch Drops',
      url: 'https://www.threads.com/@aamirulalee?igshid=NTc4MTIwNjQ2YQ==',
    },
    {
      id: 'google',
      label: 'Give Us a Review!',
      handle: 'Google Reviews • One-tap review',
      url: 'https://search.google.com/local/writereview?placeid=ChIJaQU53bFZzDER48ESn4SXm4k',
    },
  ] as readonly SocialLinkItem[],

  /** Cross-OS Save Contact Details (Secondary CTA) */
  contact: {
    fullName: 'The Meat Bros — Amirul Hafiz',
    shortCopyName: 'The Meat Bros', // 13 chars (<= 14 chars for Samsung SIM 1 compatibility)
    phoneE164: '+60134441886',
    phoneDisplay: '+60 13-444 1886',
    waDigits: '60134441886',
    waPrefillMessage:
      'Hi The Meat Bros! Saya nak check current stock, weight & pricing untuk Charolais batch (RM125/kg).',
    organization: 'The Meat Bros',
    title: 'Dry-Aged Tomahawk & Premium Beef (SSM 202603144250)',
    website:
      'https://search.google.com/local/writereview?placeid=ChIJaQU53bFZzDER48ESn4SXm4k',
    note: 'Dry-Aged Tomahawk (Charolais batch RM125/kg; price varies by breed & batch), Ribeye, Striploin, T-Bone & Brisket. Self-pickup Puncak Alam / PJ & nationwide cold-chain courier. Threads: @aamirulalee',
    vcfPath: '/The-Meat-Bros.vcf',
    vcfFilename: 'The-Meat-Bros.vcf',
  } as BrandContactConfig,

  /** Secondary Product Catalogue Modal & Print-Ready A4 PDF */
  catalogue: {
    kicker: 'PRINTABLE MENU (PDF)',
    title: 'The Meat Bros Catalogue',
    pdfPath: '/The-Meat-Bros-Catalogue.pdf',
    pdfDownloadFilename: 'The-Meat-Bros-Catalogue.pdf',
    quickPricing: [
      { value: CURRENT_BATCH.breed, label: 'Current Breed' },
      { value: CURRENT_BATCH.pricePerKg, label: 'Current Batch' },
      { value: CURRENT_BATCH.approxWeight, label: 'Per Cut' },
    ] as readonly QuickPriceHighlight[],
    pages: [
      {
        pageNumber: 1,
        label: 'Page 1 • Cuts',
        title: 'Signature Dry-Aged Cuts & Current Batch Guide',
        imageSrc: '/catalogue-page-1.jpg',
        imageAlt:
          'The Meat Bros Catalogue Page 1 — Current Charolais Batch RM125/kg, Dry-Aged Tomahawk, Ribeye, Striploin, and T-Bone cuts',
      },
      {
        pageNumber: 2,
        label: 'Page 2 • Guide',
        title: 'Cold-Chain Delivery, Pickup & Sear Guide',
        imageSrc: '/catalogue-page-2.jpg',
        imageAlt:
          'The Meat Bros Catalogue Page 2 — Puncak Alam & PJ Self-Pickup, Cold-Chain Courier, Bulk Pricing, and Steak Sear Guide',
      },
    ] as readonly CataloguePagePreview[],
  },

  /** Share Sheet Metadata */
  share: {
    title: 'The Meat Bros — Dry-Aged Tomahawk & Premium Beef',
    text: 'Pengzan Pengzan Makan Bhai! Check out The Meat Bros dry-aged Charolais tomahawk & premium beef cuts:',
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
