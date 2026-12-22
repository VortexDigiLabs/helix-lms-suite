import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3000";
const OUT_DIR = path.resolve("artifacts/aurelia-walkthrough");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function smoothScrollWindowBy(page, totalPx, durationMs = 1400) {
  const steps = Math.max(1, Math.round(durationMs / 60));
  const stepPx = totalPx / steps;
  for (let i = 0; i < steps; i++) {
    await page.evaluate((dy) => window.scrollBy(0, dy), stepPx);
    await page.waitForTimeout(60);
  }
}

async function smoothScrollElementBy(locator, page, totalPx, durationMs = 1000) {
  const steps = Math.max(1, Math.round(durationMs / 60));
  const stepPx = totalPx / steps;
  for (let i = 0; i < steps; i++) {
    await locator.evaluate((el, dy) => el.scrollBy(0, dy), stepPx);
    await page.waitForTimeout(60);
  }
}

async function main() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
  } catch {
    browser = await chromium.launch({ channel: "msedge" });
  }

  const segments = [];

  try {
    // Exact 1:1 edge-to-edge 9:16 ratio (zero grey margin or corner shrinking)
    const ctx = await browser.newContext({
      viewport: { width: 432, height: 768 },
      deviceScaleFactor: 1,
      recordVideo: {
        dir: OUT_DIR,
        size: { width: 432, height: 768 },
      },
    });
    const page = await ctx.newPage();
    const t0 = Date.now();
    const mark = () => +((Date.now() - t0) / 1000).toFixed(3);

    const recordSegment = async (name, targetDur, fn) => {
      const start = mark();
      await fn();
      const end = mark();
      segments.push({ name, start, end, targetDur });
      console.log(`Segment ${name}: ${start.toFixed(3)}s -> ${end.toFixed(3)}s (raw ${(end - start).toFixed(3)}s, target ${targetDur.toFixed(1)}s)`);
    };

    // s1 (target 3.0s): Aurelia Fourways homepage -> hover STAFF PORTAL (no white flash)
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.locator('h1:has-text("Quiet Luxury")').first().waitFor({ state: "visible", timeout: 15000 });
    await page.waitForFunction(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs.length > 0 && imgs[0].complete && imgs[0].naturalWidth > 0;
    }, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);
    await recordSegment("s1", 3.0, async () => {
      await page.waitForTimeout(2400);
      await page.locator('a[href="/portal"]:visible').first().hover();
      await page.waitForTimeout(600);
    });
    await page.locator('a[href="/portal"]:visible').first().click();
    await page.waitForURL("**/portal**", { timeout: 15000 });

    // s2a (target 2.8s): Helix LMS Suite Admin View -> The Aurelia tenant (zero loading skeleton)
    await page.goto(`${BASE}/portal?view=companies`, { waitUntil: "networkidle" });
    await page.locator("text=The Aurelia Boutique Hotel").first().waitFor({ state: "visible", timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await recordSegment("s2a", 2.8, async () => {
      await page.waitForTimeout(2800);
    });

    // s2b (target 4.2s): Helix LMS Suite Admin View -> 10 preloaded staff seats (zero loading skeleton)
    await page.goto(`${BASE}/portal?view=learners`, { waitUntil: "networkidle" });
    await page.locator("main").getByText("Lerato Mokoena").locator("visible=true").first().waitFor({ state: "visible", timeout: 15000 }).catch(async () => {
      await page.locator('text="Lerato Mokoena" >> visible=true').first().waitFor({ state: "visible", timeout: 15000 });
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await recordSegment("s2b", 4.2, async () => {
      await page.waitForTimeout(1400);
      await smoothScrollWindowBy(page, 220, 1400);
      await page.waitForTimeout(1400);
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    // s3 (target 7.0s): Switch to Learner View -> Aurelia mobile app -> Lesson 1 video
    await page.getByRole("button", { name: /Switch to Learner View/i }).first().click();
    await page.locator("text=PRELOADED SEATS").first().waitFor({ state: "visible", timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await recordSegment("s3", 7.0, async () => {
      await page.waitForTimeout(2200);
      await page.getByRole("button", { name: /Start Today's 3-Min Training|Continue Today's Training/i }).first().click();
      await page.waitForTimeout(900);
      const playVideo = page.getByRole("button", { name: "Play video" }).first();
      if (await playVideo.isVisible().catch(() => false)) {
        await playVideo.click();
      }
      await page.waitForTimeout(3900);
    });

    // s4 (target 8.0s): Lesson 2 (Mia Brand Avatar Host in Dusty Plum + waveform + transcript)
    await page.getByRole("button", { name: /^Next$/i }).first().click();
    await page.locator("text=Meet Mia").first().waitFor({ state: "visible", timeout: 15000 });
    await page.waitForTimeout(550);
    const mobileMain = page.locator(".aurelia-mobile-portal main").first();
    await recordSegment("s4", 8.0, async () => {
      await page.waitForTimeout(1000);
      const playMia = page.getByRole("button", { name: /Play Mia's intro|Replay Mia's intro/i }).first();
      if (await playMia.isVisible().catch(() => false)) {
        await playMia.click();
      }
      await smoothScrollElementBy(mobileMain, page, 160, 900);
      await page.waitForTimeout(6100);
    });

    // s5 (target 11.0s): Lesson 3 (5-Min VIP Check-In 4-step SOP + 3D Showcase + Confirm gate)
    await page.getByRole("button", { name: /^Next$/i }).first().click();
    await page.locator("text=Warm Arrival").first().waitFor({ state: "visible", timeout: 15000 });
    await mobileMain.evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(550);
    await recordSegment("s5", 11.0, async () => {
      for (let i = 0; i < 4; i++) {
        const markBtn = page.getByRole("button", { name: /Mark step as practised/i }).first();
        if (await markBtn.isVisible().catch(() => false)) {
          await markBtn.scrollIntoViewIfNeeded();
          await markBtn.click();
          await page.waitForTimeout(800);
        }
      }
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.locator("text=3D KEYCARD PREVIEW").first().waitFor({ state: "visible", timeout: 15000 });
      await mobileMain.evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(450);
      const slider = page.getByRole("slider", { name: /Rotate keycard/i }).first();
      if (await slider.isVisible().catch(() => false)) {
        for (const deg of [18, 70, 150, 180, 90, 12]) {
          await slider.fill(String(deg));
          await page.waitForTimeout(350);
        }
      }
      const confirmBtn = page.getByRole("button", { name: /Confirm SOP Understood/i }).first();
      if (await confirmBtn.isVisible().catch(() => false)) {
        await confirmBtn.scrollIntoViewIfNeeded();
        await confirmBtn.click();
        await page.waitForTimeout(800);
      }
    });

    // s6 (target 9.0s): Lesson 4 (Gamified Quiz -> live XP -> READY FOR SHIFT seal)
    const takeQuiz = page.getByRole("button", { name: /Take the Gamified Quiz/i }).first();
    await takeQuiz.scrollIntoViewIfNeeded();
    await takeQuiz.click();
    await page.locator("text=Question 1 of 3").first().waitFor({ state: "visible", timeout: 15000 });
    await page.waitForTimeout(550);
    await recordSegment("s6", 9.0, async () => {
      const answersToPick = [
        /Warmly welcome them by surname/i,
        /Acknowledge, own it, and resolve it before they reach the room/i,
        /When staff understand the purpose/i,
      ];
      for (let qi = 0; qi < answersToPick.length; qi++) {
        const opt = page.getByRole("button", { name: answersToPick[qi] }).first();
        await opt.scrollIntoViewIfNeeded();
        await opt.click();
        await page.waitForTimeout(1100);
        const nextBtn = page.getByRole("button", { name: qi < 2 ? /Next question/i : /See my result/i }).first();
        await nextBtn.scrollIntoViewIfNeeded();
        await nextBtn.click();
        await page.waitForTimeout(550);
      }
      await mobileMain.evaluate((el) => el.scrollTo({ top: 0, behavior: "smooth" }));
      await page.waitForTimeout(3400);
    });

    const videoPath = await page.video().path();
    await ctx.close();
    const targetWebm = path.join(OUT_DIR, "raw-walkthrough-50s.webm");
    fs.copyFileSync(videoPath, targetWebm);
    const segmentsPath = path.join(OUT_DIR, "segments.json");
    fs.writeFileSync(segmentsPath, JSON.stringify(segments, null, 2));
    const stats = fs.statSync(targetWebm);
    console.log(JSON.stringify({ rawVideo: targetWebm, bytes: stats.size, segmentsPath, totalSegments: segments.length }, null, 2));
  } finally {
    await browser.close();
  }
}

await main();
