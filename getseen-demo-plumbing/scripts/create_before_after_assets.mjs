import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BEFORE_URL = "https://www.jhbnorthplumbing.co.za/";
const AFTER_URL =
  "https://jhb-north-plumbing-demo-rkzndgxdx-lisas-projects-565e1c2e.vercel.app/";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "assets", "comparison");

const raw = {
  desktopBefore: path.join(OUT_DIR, "before-desktop-raw.png"),
  desktopAfter: path.join(OUT_DIR, "after-desktop-raw.png"),
  mobileBefore: path.join(OUT_DIR, "before-mobile-raw.png"),
  mobileAfter: path.join(OUT_DIR, "after-mobile-raw.png"),
};

const final = {
  desktop: path.join(OUT_DIR, "jhb-before-after-comparison.png"),
  mobile: path.join(OUT_DIR, "jhb-before-after-mobile.png"),
};

async function screenshot(url, outPath, viewport) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.route("**/*", (route) => {
    const type = route.request().resourceType();
    if (type === "websocket" || type === "eventsource") {
      route.abort();
      return;
    }
    route.continue();
  });
  console.log(`Capturing ${url} -> ${outPath}`);
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  } catch {
    await page.goto(url, { waitUntil: "load", timeout: 120000 });
  }
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images).map((img) => {
        if (!img.currentSrc && !img.getAttribute("src")) return Promise.resolve();
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          const timeout = setTimeout(resolve, 10000);
          img.onload = img.onerror = resolve;
          img.onload = img.onerror = () => {
            clearTimeout(timeout);
            resolve();
          };
        });
      }),
    );
  });
  await page.evaluate(async () => {
    const urls = [];
    const elements = Array.from(document.querySelectorAll("*"));

    elements.forEach((el) => {
      const style = getComputedStyle(el);
      const bg = style.backgroundImage;
      if (bg && bg.includes("url(")) {
        const match = bg.match(/url\(["']?(.*?)["']?\)/);
        if (match && match[1]) urls.push(match[1]);
      }
    });

    await Promise.all(
      urls.map((src) => {
        return new Promise((resolve) => {
          const img = new Image();
          const timeout = setTimeout(resolve, 10000);
          img.onload = img.onerror = () => {
            clearTimeout(timeout);
            resolve();
          };
          img.src = src;
        });
      }),
    );
  });
  await new Promise((r) => setTimeout(r, 2500));
  await page.screenshot({ path: outPath, fullPage: true });
  await browser.close();
}

function cardSvg(width, height) {
  return Buffer.from(`
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${width}" height="${height}" rx="22" ry="22" fill="#FFFFFF"/>
  </svg>`);
}

function shadowSvg(width, height) {
  return Buffer.from(`
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="10" width="${width - 16}" height="${height - 16}" rx="22" ry="22" fill="#000000" fill-opacity="0.08"/>
  </svg>`);
}

function textSvg(width, height, lines) {
  const tspans = lines
    .map(
      (line, i) =>
        `<tspan x="${width / 2}" dy="${i === 0 ? 0 : 28}">${line}</tspan>`,
    )
    .join("");
  return Buffer.from(`
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <style>
      .title { font-family: Arial, Helvetica, sans-serif; font-size: 34px; font-weight: 700; fill: #111827; }
      .label { font-family: Arial, Helvetica, sans-serif; font-size: 24px; font-weight: 700; fill: #111827; }
      .footer { font-family: Arial, Helvetica, sans-serif; font-size: 17px; font-weight: 500; fill: #374151; }
    </style>
    <text class="title" text-anchor="middle" x="${width / 2}" y="62">${lines[0]}</text>
    <text class="label" text-anchor="middle" x="${width * 0.25}" y="118">${lines[1]}</text>
    <text class="label" text-anchor="middle" x="${width * 0.75}" y="118">${lines[2]}</text>
    <text class="footer" text-anchor="middle" x="${width / 2}" y="${height - 34}">
      ${tspans}
    </text>
  </svg>`);
}

function arrowSvg() {
  return Buffer.from(`
  <svg width="86" height="48" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="86" height="48" rx="24" fill="#FFFFFF"/>
    <path d="M20 24h42" stroke="#374151" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M52 15l12 9-12 9" fill="none" stroke="#374151" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`);
}

async function prepareCard(inputPath, width, height) {
  return sharp(inputPath).resize(width, height, { fit: "cover", position: "top" }).png().toBuffer();
}

async function buildDesktop() {
  const canvasW = 2200;
  const canvasH = 1420;
  const cardW = 980;
  const cardH = 980;
  const leftX = 90;
  const rightX = 1130;
  const topY = 170;

  const leftCard = await prepareCard(raw.desktopBefore, cardW, cardH);
  const rightCard = await prepareCard(raw.desktopAfter, cardW, cardH);

  const footerText =
    "Landing page concept only — full website can be expanded with service pages, project pages, contact, and booking flow.";
  const textLayer = Buffer.from(`
  <svg width="${canvasW}" height="${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <style>
      .title { font-family: Arial, Helvetica, sans-serif; font-size: 42px; font-weight: 700; fill: #111827; }
      .label { font-family: Arial, Helvetica, sans-serif; font-size: 26px; font-weight: 700; fill: #111827; }
      .footer { font-family: Arial, Helvetica, sans-serif; font-size: 20px; font-weight: 500; fill: #374151; }
    </style>
    <text class="title" x="${canvasW / 2}" y="68" text-anchor="middle">JHB North Plumbing Website Refresh Concept</text>
    <text class="label" x="${canvasW * 0.25}" y="132" text-anchor="middle">Before: Existing website</text>
    <text class="label" x="${canvasW * 0.75}" y="132" text-anchor="middle">After: Modern GetSeen concept</text>
    <text class="footer" x="${canvasW / 2}" y="${canvasH - 26}" text-anchor="middle">${footerText}</text>
  </svg>`);

  await sharp({
    create: { width: canvasW, height: canvasH, channels: 4, background: "#FFFFFF" },
  })
    .composite([
      { input: shadowSvg(cardW + 24, cardH + 24), left: leftX - 12, top: topY - 8 },
      { input: shadowSvg(cardW + 24, cardH + 24), left: rightX - 12, top: topY - 8 },
      { input: cardSvg(cardW, cardH), left: leftX, top: topY },
      { input: cardSvg(cardW, cardH), left: rightX, top: topY },
      { input: leftCard, left: leftX, top: topY },
      { input: rightCard, left: rightX, top: topY },
      { input: arrowSvg(), left: (canvasW - 86) / 2, top: topY + cardH / 2 - 24 },
      { input: textLayer, left: 0, top: 0 },
    ])
    .png()
    .toFile(final.desktop);
}

async function buildMobile() {
  const canvasW = 1240;
  const canvasH = 1680;
  const cardW = 500;
  const cardH = 1080;
  const leftX = 90;
  const rightX = 650;
  const topY = 180;

  const leftCard = await prepareCard(raw.mobileBefore, cardW, cardH);
  const rightCard = await prepareCard(raw.mobileAfter, cardW, cardH);

  const footerText =
    "Landing page concept only — full website can be expanded with service pages, project pages, contact, and booking flow.";
  const textLayer = Buffer.from(`
  <svg width="${canvasW}" height="${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <style>
      .title { font-family: Arial, Helvetica, sans-serif; font-size: 34px; font-weight: 700; fill: #111827; }
      .label { font-family: Arial, Helvetica, sans-serif; font-size: 21px; font-weight: 700; fill: #111827; }
      .footer { font-family: Arial, Helvetica, sans-serif; font-size: 18px; font-weight: 500; fill: #374151; }
    </style>
    <text class="title" x="${canvasW / 2}" y="62" text-anchor="middle">JHB North Plumbing Website Refresh Concept</text>
    <text class="label" x="${canvasW * 0.25}" y="125" text-anchor="middle">Before: Existing website</text>
    <text class="label" x="${canvasW * 0.75}" y="125" text-anchor="middle">After: Modern GetSeen concept</text>
    <text class="footer" x="${canvasW / 2}" y="${canvasH - 34}" text-anchor="middle">${footerText}</text>
  </svg>`);

  await sharp({
    create: { width: canvasW, height: canvasH, channels: 4, background: "#FFFFFF" },
  })
    .composite([
      { input: shadowSvg(cardW + 22, cardH + 22), left: leftX - 11, top: topY - 8 },
      { input: shadowSvg(cardW + 22, cardH + 22), left: rightX - 11, top: topY - 8 },
      { input: cardSvg(cardW, cardH), left: leftX, top: topY },
      { input: cardSvg(cardW, cardH), left: rightX, top: topY },
      { input: leftCard, left: leftX, top: topY },
      { input: rightCard, left: rightX, top: topY },
      { input: arrowSvg(), left: (canvasW - 86) / 2, top: topY + cardH / 2 - 24 },
      { input: textLayer, left: 0, top: 0 },
    ])
    .png()
    .toFile(final.mobile);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  await screenshot(BEFORE_URL, raw.desktopBefore, { width: 1600, height: 1200 });
  await screenshot(AFTER_URL, raw.desktopAfter, { width: 1600, height: 1200 });
  await screenshot(BEFORE_URL, raw.mobileBefore, { width: 430, height: 932 });
  await screenshot(AFTER_URL, raw.mobileAfter, { width: 430, height: 932 });

  await buildDesktop();
  await buildMobile();

  console.log(`Created:\n- ${final.desktop}\n- ${final.mobile}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
