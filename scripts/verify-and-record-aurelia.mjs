import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3000";
const OUT_DIR = path.resolve("artifacts/aurelia-walkthrough");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function auditViewport(browser, name, viewport) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto(BASE, { waitUntil: "networkidle" });
  const homeCheck = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);
    const text = document.body.innerText;
    return {
      broken,
      hasFourways: /Fourways/i.test(text),
      hasCapeTown: /Cape Town|Oranjezicht|Kloof Street/i.test(text),
      hasForbidden: /Vortex Digi Labs|\bVDL\b/i.test(text),
      hasStaffPortal: /STAFF PORTAL/i.test(text),
      hasCredit: /Powered by Helix LMS Suite \| Interactive Training by LD Content Solutions/i.test(text),
    };
  });

  await page.screenshot({ path: path.join(OUT_DIR, `audit-${name}-home.png`) });

  await page.goto(`${BASE}/portal`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const portalCheck = await page.evaluate(() => {
    const text = document.body.innerText;
    return {
      hasAurelia: /The Aurelia Boutique Hotel/i.test(text),
      hasPilotSeats: /10 \/ 10 Seats Active|10/i.test(text),
      hasForbidden: /Vortex Digi Labs|\bVDL\b/i.test(text),
    };
  });
  await page.screenshot({ path: path.join(OUT_DIR, `audit-${name}-portal.png`) });

  await ctx.close();
  return { name, homeCheck, portalCheck, consoleErrors, pageErrors };
}

async function recordVerticalWalkthrough(browser) {
  // 9:16 mobile frame recorded at 540x960 (exact 9:16) with 390px-like density
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 694 },
    deviceScaleFactor: 2,
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 780, height: 1388 },
    },
  });
  const page = await ctx.newPage();

  // Scene 1 (0:00-0:04): Aurelia Fourways homepage -> click STAFF PORTAL
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2600);
  const staffLink = page.locator('a[href="/portal"]:visible').first();
  await staffLink.click();
  await page.waitForURL("**/portal**", { timeout: 15000 });
  await page.waitForTimeout(1400);

  // Scene 2 (0:04-0:09): Admin View showing The Aurelia + 10 preloaded staff seats
  await page.goto(`${BASE}/portal?view=learners`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  await page.evaluate(() => window.scrollBy(0, 220));
  await page.waitForTimeout(1600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);

  // Scene 3 (0:09-0:13): Switch to Learner View -> Lesson 1 (30s Intro Video)
  await page.getByRole("button", { name: /Switch to Learner View/i }).first().click();
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /Start course|Continue learning|Review course/i }).first().click();
  await page.waitForTimeout(1200);
  const playBtn1 = page.getByRole("button", { name: /Play 30-second intro video/i });
  if (await playBtn1.isVisible().catch(() => false)) {
    await playBtn1.click();
  }
  await page.waitForTimeout(2400);

  // Scene 4 (0:13-0:18): Lesson 2 (Mia Brand Avatar intro in Dusty Plum)
  await page.getByRole("button", { name: /Meet Mia: Your Aurelia Training Host/i }).first().click();
  await page.waitForTimeout(800);
  const playMia = page.getByRole("button", { name: /Play Mia voice intro/i });
  if (await playMia.isVisible().catch(() => false)) {
    await playMia.click();
  }
  await page.waitForTimeout(3800);

  // Scene 5 (0:18-0:24): Lesson 3 (Interactive 5-Min VIP Check-In SOP + 3D Showcase)
  await page.getByRole("button", { name: /The 5-Minute VIP Check-In/i }).first().click();
  await page.waitForTimeout(700);
  for (const label of ["Warm Arrival", "Seamless Verification", "Room & Story Handover", "Instant Recovery Rule"]) {
    const btn = page.getByRole("button", { name: new RegExp(label, "i") }).first();
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await page.waitForTimeout(350);
  }
  const showcase = page.locator("canvas").first();
  await showcase.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1600);
  const confirmSop = page.getByRole("button", { name: /Confirm SOP Understood/i });
  if (await confirmSop.isVisible().catch(() => false)) {
    await confirmSop.scrollIntoViewIfNeeded();
    await confirmSop.click();
    await page.waitForTimeout(700);
  }

  // Scene 6 (0:24-0:30): Lesson 4 (Gamified Quiz -> READY FOR SHIFT badge)
  const goQuiz = page.getByRole("button", { name: /Proceed to Lesson 4 Quiz|Gamified Knowledge-Check Quiz/i }).first();
  await goQuiz.click();
  await page.waitForTimeout(700);

  // Answer all 3 questions correctly
  const correctLabels = [
    /Stand immediately, make warm eye contact within 5 seconds/i,
    /Confirm both preferences are already noted on their pre-arrival folio/i,
    /Apologise sincerely, dispatch maintenance/i,
  ];
  for (const rx of correctLabels) {
    const opt = page.getByRole("button", { name: rx }).first();
    await opt.scrollIntoViewIfNeeded();
    await opt.click();
    await page.waitForTimeout(600);
  }

  const seal = page.getByText(/READY FOR SHIFT \| Score: 3\/3 \| 300 XP/i).first();
  await seal.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(OUT_DIR, "audit-mobile-ready-for-shift.png") });
  await page.waitForTimeout(2400);

  const videoPath = await page.video().path();
  await ctx.close();
  const targetWebm = path.join(OUT_DIR, "raw-walkthrough-9x16.webm");
  fs.copyFileSync(videoPath, targetWebm);
  return targetWebm;
}

let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
} catch {
  browser = await chromium.launch({ channel: "msedge" });
}
try {
  const desktop = await auditViewport(browser, "desktop", { width: 1440, height: 900 });
  const mobile = await auditViewport(browser, "mobile", { width: 390, height: 844 });
  const rawVideo = await recordVerticalWalkthrough(browser);
  console.log(JSON.stringify({ desktop, mobile, rawVideo }, null, 2));
} finally {
  await browser.close();
}
