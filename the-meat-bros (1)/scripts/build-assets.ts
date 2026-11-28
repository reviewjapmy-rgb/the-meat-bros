import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BRAND_CONFIG } from '../src/config/links';
import { buildVCard30 } from '../src/utils/contact';

const ROOT = process.cwd();
const PUBLIC_DIR = resolve(ROOT, 'public');
const CHROME_BIN =
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

const { currentBatch, bulkOffer, contact, ssmNumber } = BRAND_CONFIG;

// 1. Write static RFC 2426 vCard 3.0 file for iOS direct native Contact Sheet
const vcfContent = buildVCard30(contact);
const vcfOutPath = resolve(PUBLIC_DIR, contact.vcfFilename);
writeFileSync(vcfOutPath, vcfContent, 'utf8');
console.log('Wrote static vCard:', vcfOutPath);

// 2. Flatten transparent logo onto solid crimson (#8E1313) for zero-alpha PDF rendering on iOS Safari
const flatLogoPath = '/tmp/meat-bros-logo-flat.jpg';
execFileSync('convert', [
  resolve(PUBLIC_DIR, 'meat-bros-logo.png'),
  '-background',
  '#8E1313',
  '-alpha',
  'remove',
  '-alpha',
  'off',
  '-quality',
  '95',
  flatLogoPath,
]);
const flatLogoBase64 = readFileSync(flatLogoPath).toString('base64');

// Opaque inline SVG architectural grids (ZERO rgba, ZERO opacity)
const lightGridSvg = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">` +
    `<rect width="40" height="40" fill="#F7F7F8"/>` +
    `<path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E9E9EC" stroke-width="1"/>` +
    `</svg>`,
);

const crimsonGridSvg = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">` +
    `<rect width="56" height="56" fill="#8E1313"/>` +
    `<path d="M 56 0 L 0 0 0 56" fill="none" stroke="#A32626" stroke-width="1"/>` +
    `</svg>`,
);

// 3. Build 2-Page A4 HTML (ZERO box-shadow, ZERO rgba(), ZERO opacity, ZERO top-left header bubble)
const catalogueHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>The Meat Bros — Cuts &amp; Current Batch Catalogue</title>
<style>
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #141416;
    background-color: #F7F7F8;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 13mm 14mm 12mm 14mm;
    background-color: #F7F7F8;
    background-image: url("data:image/svg+xml,${lightGridSvg}");
    background-size: 40px 40px;
    page-break-after: always;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .page:last-child {
    page-break-after: auto;
  }
  .hero-banner {
    background-color: #8E1313;
    background-image: url("data:image/svg+xml,${crimsonGridSvg}");
    background-size: 56px 56px;
    border: 1.5px solid #6D0C0C;
    border-radius: 22px;
    padding: 20px 24px;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }
  .hero-left {
    flex: 1;
  }
  .hero-kicker {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: #FFD7D0;
    margin-bottom: 6px;
  }
  .hero-title {
    font-size: 27px;
    font-weight: 800;
    letter-spacing: -0.025em;
    line-height: 1.12;
    color: #FFFFFF;
    margin-bottom: 6px;
  }
  .hero-sub {
    font-size: 12.5px;
    font-weight: 500;
    color: #FDE8E4;
    line-height: 1.45;
  }
  .hero-logo {
    width: 98px;
    height: auto;
    display: block;
    border-radius: 14px;
  }
  .metrics-strip {
    margin-top: 14px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 9px;
  }
  .metric-box {
    background-color: #FFFFFF;
    border: 1.5px solid #E4E4E7;
    border-radius: 16px;
    padding: 11px 10px;
    text-align: center;
  }
  .metric-val {
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #141416;
    margin-bottom: 2px;
  }
  .metric-val.crimson {
    color: #9B1414;
  }
  .metric-lbl {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #52525B;
  }
  .disclaimer-note {
    margin-top: 7px;
    text-align: right;
    font-size: 10px;
    font-weight: 600;
    color: #71717A;
  }
  .section-kicker {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: #9B1414;
    margin-bottom: 4px;
  }
  .section-heading {
    font-size: 18px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #141416;
    margin-bottom: 10px;
  }
  .featured-card {
    background-color: #141416;
    border: 1.5px solid #27272A;
    border-radius: 20px;
    padding: 17px 20px;
    color: #FFFFFF;
    margin-top: 12px;
  }
  .featured-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #2A2A2E;
  }
  .featured-kicker {
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #FCA5A5;
    margin-bottom: 5px;
  }
  .featured-title {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #FFFFFF;
  }
  .featured-desc {
    font-size: 11.5px;
    color: #D4D4D8;
    line-height: 1.5;
    margin-top: 4px;
  }
  .price-callout {
    background-color: #9B1414;
    border: 1.5px solid #C6221B;
    border-radius: 16px;
    padding: 10px 15px;
    text-align: right;
    white-space: nowrap;
  }
  .price-big {
    font-size: 21px;
    font-weight: 800;
    color: #FFFFFF;
    letter-spacing: -0.02em;
  }
  .price-unit {
    font-size: 9.5px;
    font-weight: 600;
    color: #FDE8E4;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .featured-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin-top: 12px;
  }
  .feat-mini {
    background-color: #1E1E21;
    border: 1px solid #2F2F35;
    border-radius: 12px;
    padding: 9px 11px;
  }
  .feat-mini-k {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #A1A1AA;
    margin-bottom: 3px;
  }
  .feat-mini-v {
    font-size: 12px;
    font-weight: 700;
    color: #FFFFFF;
  }
  .cuts-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .cut-card {
    background-color: #FFFFFF;
    border: 1.5px solid #E4E4E7;
    border-radius: 18px;
    padding: 13px 15px;
  }
  .cut-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 6px;
  }
  .cut-name {
    font-size: 14.5px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #141416;
  }
  .cut-price {
    font-size: 10.5px;
    font-weight: 800;
    color: #9B1414;
    white-space: nowrap;
  }
  .cut-copy {
    font-size: 11px;
    color: #52525B;
    line-height: 1.46;
    margin-bottom: 7px;
  }
  .cut-meta {
    font-size: 10px;
    font-weight: 700;
    color: #141416;
    border-top: 1px solid #F0F0F2;
    padding-top: 6px;
  }
  .step-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin-top: 12px;
  }
  .step-card {
    background-color: #FFFFFF;
    border: 1.5px solid #E4E4E7;
    border-radius: 18px;
    padding: 14px 15px;
  }
  .step-num {
    display: inline-block;
    width: 26px;
    height: 26px;
    line-height: 26px;
    text-align: center;
    border-radius: 999px;
    background-color: #141416;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 800;
    margin-bottom: 8px;
  }
  .step-title {
    font-size: 13px;
    font-weight: 800;
    color: #141416;
    margin-bottom: 4px;
  }
  .step-copy {
    font-size: 11px;
    color: #52525B;
    line-height: 1.45;
  }
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 14px;
  }
  .panel {
    background-color: #FFFFFF;
    border: 1.5px solid #E4E4E7;
    border-radius: 18px;
    padding: 15px 16px;
  }
  .panel-dark {
    background-color: #141416;
    border: 1.5px solid #27272A;
    border-radius: 18px;
    padding: 15px 16px;
    color: #FFFFFF;
  }
  .list-row {
    padding: 8px 0;
    border-bottom: 1px solid #EFEFF2;
    font-size: 11px;
    line-height: 1.45;
    color: #3F3F46;
  }
  .list-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .list-row strong {
    color: #141416;
    display: block;
    font-size: 12px;
    margin-bottom: 2px;
  }
  .temp-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #2A2A2E;
    font-size: 11.5px;
  }
  .temp-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .temp-label {
    color: #E4E4E7;
    font-weight: 600;
  }
  .temp-val {
    color: #FDE68A;
    font-weight: 800;
  }
  .cta-bar {
    background-color: #8E1313;
    border: 1.5px solid #6D0C0C;
    border-radius: 18px;
    padding: 15px 18px;
    color: #FFFFFF;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    margin-top: 14px;
  }
  .cta-bar-title {
    font-size: 15px;
    font-weight: 800;
    margin-bottom: 3px;
  }
  .cta-bar-sub {
    font-size: 11px;
    color: #FDE8E4;
  }
  .cta-phone {
    background-color: #FFFFFF;
    color: #141416;
    border: 1.5px solid #E4E4E7;
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 14px;
    font-weight: 800;
    white-space: nowrap;
  }
  .page-footer {
    border-top: 1px solid #E2E2E6;
    padding-top: 9px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 9.5px;
    font-weight: 600;
    color: #71717A;
  }
</style>
</head>
<body>

  <!-- PAGE 1: CURRENT BATCH & CUTS MENU -->
  <section class="page">
    <div>
      <header class="hero-banner">
        <div class="hero-left">
          <div class="hero-kicker">THE MEAT BROS • CURRENT BATCH MENU</div>
          <h1 class="hero-title">Dry-Aged Tomahawk<br/>&amp; Premium Beef Cuts</h1>
          <p class="hero-sub">Pengzan Pengzan Makan Bhai! Self-pickup Puncak Alam &amp; PJ, plus nationwide cold-chain delivery.</p>
        </div>
        <img class="hero-logo" src="data:image/jpeg;base64,${flatLogoBase64}" alt="The Meat Bros Logo" />
      </header>

      <div class="metrics-strip">
        <div class="metric-box">
          <div class="metric-val">${currentBatch.breed}</div>
          <div class="metric-lbl">Current Breed</div>
        </div>
        <div class="metric-box">
          <div class="metric-val">${currentBatch.dryAgedDays}</div>
          <div class="metric-lbl">Dry-Aged</div>
        </div>
        <div class="metric-box">
          <div class="metric-val crimson">${currentBatch.pricePerKg}</div>
          <div class="metric-lbl">Current Batch</div>
        </div>
        <div class="metric-box">
          <div class="metric-val">${currentBatch.approxWeight}</div>
          <div class="metric-lbl">Approx. Weight</div>
        </div>
      </div>
      <div class="disclaimer-note">* ${currentBatch.disclaimer}</div>

      <div class="featured-card">
        <div class="featured-top">
          <div>
            <div class="featured-kicker">AVAILABLE NOW • ${currentBatch.breed.toUpperCase()} BATCH</div>
            <div class="featured-title">Dry-Aged Tomahawk Steak</div>
            <p class="featured-desc">Our headline long-bone ribeye aged ${currentBatch.dryAgedDays} for deep nutty beef flavour and juicy marbling. WhatsApp us to check exact available piece weights.</p>
          </div>
          <div class="price-callout">
            <div class="price-big">${currentBatch.pricePerKg}</div>
            <div class="price-unit">${currentBatch.breed} Batch</div>
          </div>
        </div>
        <div class="featured-grid">
          <div class="feat-mini">
            <div class="feat-mini-k">Approx. Weight</div>
            <div class="feat-mini-v">${currentBatch.approxWeight} / pc</div>
          </div>
          <div class="feat-mini">
            <div class="feat-mini-k">Pricing Note</div>
            <div class="feat-mini-v">Varies by Breed &amp; Batch</div>
          </div>
          <div class="feat-mini">
            <div class="feat-mini-k">Packaging</div>
            <div class="feat-mini-v">Chilled Vacuum-Sealed</div>
          </div>
        </div>
      </div>

      <div style="margin-top: 15px;">
        <div class="section-kicker">PREMIUM BUTCHER SELECTION</div>
        <h2 class="section-heading">Cuts &amp; Enquiry Menu</h2>
        <div class="cuts-grid">
          <div class="cut-card">
            <div class="cut-head">
              <div class="cut-name">Dry-Aged Tomahawk</div>
              <div class="cut-price">${currentBatch.pricePerKg}</div>
            </div>
            <p class="cut-copy">Dramatic Frenched rib bone with rich marbling and deep dry-aged crust potential. Ideal for reverse-sear or charcoal grill.</p>
            <div class="cut-meta">${currentBatch.breed} • ${currentBatch.approxWeight} • Ready Stock &amp; Pre-Order</div>
          </div>
          <div class="cut-card">
            <div class="cut-head">
              <div class="cut-name">Premium Ribeye</div>
              <div class="cut-price">Ask Batch Price</div>
            </div>
            <p class="cut-copy">Generous intramuscular fat for juicy, buttery steakhouse sear. Cut thick for cast-iron basting with garlic and herbs.</p>
            <div class="cut-meta">Boneless Steak Cut • WhatsApp for Current Stock</div>
          </div>
          <div class="cut-card">
            <div class="cut-head">
              <div class="cut-name">Prime Striploin</div>
              <div class="cut-price">Ask Batch Price</div>
            </div>
            <p class="cut-copy">Clean beefy flavour with a crisp fat cap along one edge. Versatile everyday steakhouse cut for pan-sear and slicing.</p>
            <div class="cut-meta">Thick Cut • WhatsApp for Current Stock</div>
          </div>
          <div class="cut-card">
            <div class="cut-head">
              <div class="cut-name">Classic T-Bone</div>
              <div class="cut-price">Ask Batch Price</div>
            </div>
            <p class="cut-copy">Two prized cuts in one — tenderloin on one side and hearty striploin on the other. Built for weekend BBQ sessions.</p>
            <div class="cut-meta">Bone-In Steak • WhatsApp for Current Stock</div>
          </div>
        </div>
      </div>
    </div>

    <footer class="page-footer">
      <span>© 2026 The Meat Bros • SSM ${ssmNumber} • ${currentBatch.disclaimer}</span>
      <span>WhatsApp Orders: ${contact.phoneDisplay} • Page 1 of 2</span>
    </footer>
  </section>

  <!-- PAGE 2: ORDERING, BULK PRICING & SEAR GUIDE -->
  <section class="page">
    <div>
      <header class="hero-banner">
        <div class="hero-left">
          <div class="hero-kicker">ORDERING, FULFILMENT &amp; SEAR GUIDE</div>
          <h1 class="hero-title">From Our Chiller<br/>Straight to Your Grill</h1>
          <p class="hero-sub">Self-pickup in Puncak Alam &amp; Petaling Jaya, or chilled cold-chain courier across Peninsular Malaysia.</p>
        </div>
        <img class="hero-logo" src="data:image/jpeg;base64,${flatLogoBase64}" alt="The Meat Bros Logo" />
      </header>

      <div style="margin-top: 16px;">
        <div class="section-kicker">FAST 3-STEP ORDER FLOW</div>
        <h2 class="section-heading">How to Check Stock &amp; Order</h2>
        <div class="step-grid">
          <div class="step-card">
            <div class="step-num">1</div>
            <div class="step-title">WhatsApp Us</div>
            <p class="step-copy">Message ${contact.phoneDisplay} to check current breed, available pieces, exact weights &amp; batch pricing.</p>
          </div>
          <div class="step-card">
            <div class="step-num">2</div>
            <div class="step-title">Pick Pieces &amp; Mode</div>
            <p class="step-copy">Choose your preferred cut weights (${currentBatch.approxWeight}) and select Self-Pickup or Cold-Chain Courier.</p>
          </div>
          <div class="step-card">
            <div class="step-num">3</div>
            <div class="step-title">Chilled Hand-Off</div>
            <p class="step-copy">Each steak is vacuum-sealed and packed cold so marbling and dry-aged quality stay locked in.</p>
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="panel">
          <div class="section-kicker">FULFILMENT &amp; BULK ORDERS</div>
          <h3 class="section-heading" style="font-size: 16px;">Pickup, Delivery &amp; Bulk</h3>
          <div class="list-row">
            <strong>Self-Pickup — Puncak Alam &amp; PJ</strong>
            Direct pickup from Puncak Alam or Petaling Jaya (PJ) by appointment with zero courier fee.
          </div>
          <div class="list-row">
            <strong>Nationwide Cold-Chain Courier</strong>
            Outstation buyers welcome! Delivered via dedicated temperature-controlled cold-chain courier.
          </div>
          <div class="list-row">
            <strong>${bulkOffer.title}</strong>
            ${bulkOffer.subtitle} WhatsApp ${contact.phoneDisplay} to enquire for bulk pricing.
          </div>
          <div class="list-row">
            <strong>Batch Drops on Threads</strong>
            Follow @aamirulalee on Threads for fresh breed arrivals, exact weights, and limited restocks.
          </div>
        </div>

        <div class="panel-dark">
          <div class="section-kicker" style="color: #FCA5A5;">BUTCHER SEAR GUIDE</div>
          <h3 class="section-heading" style="font-size: 16px; color: #FFFFFF;">Pengzan-Level Doneness</h3>
          <p style="font-size: 11px; color: #D4D4D8; line-height: 1.5; margin-bottom: 10px;">
            Temper steak 30 mins before cooking and pat completely dry. Season generously with coarse sea salt and cracked black pepper. Sear on smoking-hot cast iron or charcoal, then baste with butter, crushed garlic, and rosemary.
          </p>
          <div class="temp-row">
            <span class="temp-label">Rare (Cool Red Center)</span>
            <span class="temp-val">49°C – 51°C</span>
          </div>
          <div class="temp-row">
            <span class="temp-label">Medium-Rare (Recommended)</span>
            <span class="temp-val">54°C – 56°C</span>
          </div>
          <div class="temp-row">
            <span class="temp-label">Medium (Warm Pink Center)</span>
            <span class="temp-val">60°C – 62°C</span>
          </div>
          <div class="temp-row">
            <span class="temp-label">Mandatory Rest Before Slicing</span>
            <span class="temp-val">8 – 10 Mins</span>
          </div>
        </div>
      </div>

      <div class="cta-bar">
        <div>
          <div class="cta-bar-title">Check Current Stock, Weight &amp; Pricing</div>
          <div class="cta-bar-sub">Chat directly on WhatsApp • Threads @aamirulalee • Bulk pricing available</div>
        </div>
        <div class="cta-phone">${contact.phoneDisplay}</div>
      </div>
    </div>

    <footer class="page-footer">
      <span>© 2026 The Meat Bros • SSM ${ssmNumber}</span>
      <span>Threads: @aamirulalee • Page 2 of 2</span>
    </footer>
  </section>

</body>
</html>
`;

const htmlTmpPath = '/tmp/meat-bros-catalogue.html';
const rawPdfPath = '/tmp/meat-bros-catalogue-raw.pdf';
const finalPdfPath = resolve(PUBLIC_DIR, BRAND_CONFIG.catalogue.pdfDownloadFilename);

writeFileSync(htmlTmpPath, catalogueHtml, 'utf8');

// 4. Print HTML to A4 PDF using headless Chromium
execFileSync(CHROME_BIN, [
  '--headless',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--print-to-pdf-no-header',
  `--print-to-pdf=${rawPdfPath}`,
  `file://${htmlTmpPath}`,
]);
console.log('Rendered raw PDF:', rawPdfPath);

// 5. Linearize with Ghostscript for instant Fast Web View & iPhone Safari PDF 1.4 compatibility
execFileSync('gs', [
  '-sDEVICE=pdfwrite',
  '-dCompatibilityLevel=1.4',
  '-dFastWebView=true',
  '-dPDFSETTINGS=/prepress',
  '-dNOPAUSE',
  '-dQUIET',
  '-dBATCH',
  `-sOutputFile=${finalPdfPath}`,
  rawPdfPath,
]);
console.log('Linearized PDF 1.4:', finalPdfPath);

// 6. Render crisp 180 DPI JPEG previews from linearized PDF
execFileSync('gs', [
  '-sDEVICE=jpeg',
  '-r180',
  '-dJPEGQ=90',
  '-dTextAlphaBits=4',
  '-dGraphicsAlphaBits=4',
  '-dNOPAUSE',
  '-dQUIET',
  '-dBATCH',
  `-sOutputFile=${resolve(PUBLIC_DIR, 'catalogue-page-%d.jpg')}`,
  finalPdfPath,
]);
console.log('Rendered crisp JPEG previews in public/catalogue-page-1.jpg & public/catalogue-page-2.jpg');
