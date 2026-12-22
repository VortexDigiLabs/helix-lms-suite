import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3000";
const OUT_DIR = path.resolve("artifacts/aurelia-walkthrough");
fs.mkdirSync(OUT_DIR, { recursive: true });

const SCALE = 2.5; // 432x768 -> 1080x1920

async function smoothScrollWindowBy(page, totalPx, durationMs = 1400) {
  const steps = Math.max(1, Math.round(durationMs / 60));
  const stepPx = totalPx / steps;
  for (let i = 0; i < steps; i++) {
    await page.evaluate((dy) => window.scrollBy(0, dy), stepPx);
    await page.waitForTimeout(60);
  }
}

async function smoothScrollElementBy(locator, page, totalPx, durationMs = 900) {
  const steps = Math.max(1, Math.round(durationMs / 60));
  const stepPx = totalPx / steps;
  for (let i = 0; i < steps; i++) {
    await locator.evaluate((el, dy) => el.scrollBy(0, dy), stepPx);
    await page.waitForTimeout(60);
  }
}

async function measureScaled(locator) {
  try {
    const box = await locator.boundingBox({ timeout: 4000 });
    if (!box) return null;
    return {
      x: Math.round(box.x * SCALE),
      y: Math.round(box.y * SCALE),
      w: Math.round(box.width * SCALE),
      h: Math.round(box.height * SCALE),
      cx: Math.round((box.x + box.width / 2) * SCALE),
      cy: Math.round((box.y + box.height / 2) * SCALE),
    };
  } catch {
    return null;
  }
}

async function recordIsolatedScene(browser, sceneFile, fn) {
  const ctx = await browser.newContext({
    viewport: { width: 432, height: 768 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 432, height: 768 },
    },
  });
  const page = await ctx.newPage();
  const res = await fn(page);
  const videoPath = await page.video().path();
  await ctx.close();
  const target = path.join(OUT_DIR, sceneFile);
  fs.copyFileSync(videoPath, target);
  if (fs.existsSync(videoPath) && path.resolve(videoPath) !== path.resolve(target)) {
    fs.rmSync(videoPath, { force: true });
  }
  const size = fs.statSync(target).size;
  console.log(`Saved ${sceneFile} (${size} bytes)`);
  return res;
}

async function main() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
  } catch {
    browser = await chromium.launch({ channel: "msedge" });
  }

  const callouts = {};

  try {
    // Scene 1 (target 3.0s): Cedar Fourways homepage -> hover STAFF PORTAL (NEVER click /portal!)
    await recordIsolatedScene(browser, "scene-01.webm", async (page) => {
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.locator('h1:has-text("Quiet Luxury")').first().waitFor({ state: "visible", timeout: 15000 });
      await page.waitForFunction(() => {
        const imgs = Array.from(document.querySelectorAll("img"));
        return imgs.length > 0 && imgs[0].complete && imgs[0].naturalWidth > 0;
      }, { timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      const portalBtn = page.locator('a[href="/portal"]:visible').first();
      callouts.staff_portal = await measureScaled(portalBtn);
      await page.waitForTimeout(1200);
      await portalBtn.hover();
      await page.waitForTimeout(2100);
    });

    // Scene 2 (target 2.8s): Helix Admin Companies -> The Cedar Boutique Hotel
    await recordIsolatedScene(browser, "scene-02.webm", async (page) => {
      await page.goto(`${BASE}/portal?view=companies`, { waitUntil: "networkidle" });
      const cedarTitle = page.locator("text=The Cedar Boutique Hotel").first();
      await cedarTitle.waitFor({ state: "visible", timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      callouts.cedar_company = await measureScaled(cedarTitle);
      await page.waitForTimeout(3100);
    });

    // Scene 3 (target 4.2s): Helix Admin Learners -> Chloe Daniels + Learner View topbar button
    await recordIsolatedScene(browser, "scene-03.webm", async (page) => {
      await page.goto(`${BASE}/portal?view=learners`, { waitUntil: "networkidle" });
      await page.locator("main").getByText("Chloe Daniels").locator("visible=true").first().waitFor({ state: "visible", timeout: 15000 }).catch(async () => {
        await page.locator('text="Chloe Daniels" >> visible=true').first().waitFor({ state: "visible", timeout: 15000 });
      });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      const lvBtn = page.locator('button:has-text("Learner View"):visible').first();
      callouts.learner_view_btn = await measureScaled(lvBtn);
      await page.waitForTimeout(1300);
      await smoothScrollWindowBy(page, 220, 1400);
      const chloeRow = page.locator('text="Chloe Daniels" >> visible=true').first();
      callouts.staff_seats = await measureScaled(chloeRow);
      await page.waitForTimeout(1800);
    });

    // Scene 4 (target 7.0s): Staff App Home -> Lesson 1 personalised morning shift brief
    await recordIsolatedScene(browser, "scene-04.webm", async (page) => {
      await page.goto(`${BASE}/portal?mode=learner`, { waitUntil: "networkidle" });
      const seatsLabel = page.locator("text=PRELOADED SEATS").first();
      await seatsLabel.waitFor({ state: "visible", timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      callouts.preloaded_seats = await measureScaled(seatsLabel);
      await page.waitForTimeout(2000);
      await page.getByRole("button", { name: /Start Today's 3-Min Training|Continue Today's Training/i }).first().click();
      await page.locator("text=Welcome to the Morning Shift").first().waitFor({ state: "visible", timeout: 15000 });
      await page.waitForTimeout(900);
      const playVideo = page.getByRole("button", { name: "Play video" }).first();
      callouts.morning_shift_play = await measureScaled(playVideo);
      if (await playVideo.isVisible().catch(() => false)) {
        await playVideo.click();
      }
      await page.waitForTimeout(4400);
    });

    // Scene 5 (target 8.0s): Lesson 2 -> Meet Mia brand avatar host
    await recordIsolatedScene(browser, "scene-05.webm", async (page) => {
      await page.goto(`${BASE}/portal?mode=learner`, { waitUntil: "networkidle" });
      await page.locator("text=PRELOADED SEATS").first().waitFor({ state: "visible", timeout: 15000 });
      await page.getByRole("button", { name: /Start Today's 3-Min Training|Continue Today's Training/i }).first().click();
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.locator("text=Meet Mia").first().waitFor({ state: "visible", timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      const playMia = page.getByRole("button", { name: /Play Mia's intro|Replay Mia's intro/i }).first();
      callouts.mia_avatar = await measureScaled(playMia);
      await page.waitForTimeout(1000);
      if (await playMia.isVisible().catch(() => false)) {
        await playMia.click();
      }
      const mobileMain = page.locator(".aurelia-mobile-portal main").first();
      await smoothScrollElementBy(mobileMain, page, 150, 900);
      await page.waitForTimeout(6400);
    });

    // Scene 6 (target 11.0s): Lesson 3 -> 4-step SOP + 3D Keycard Showcase + Confirm SOP gate
    await recordIsolatedScene(browser, "scene-06.webm", async (page) => {
      await page.goto(`${BASE}/portal?mode=learner`, { waitUntil: "networkidle" });
      await page.locator("text=PRELOADED SEATS").first().waitFor({ state: "visible", timeout: 15000 });
      await page.getByRole("button", { name: /Start Today's 3-Min Training|Continue Today's Training/i }).first().click();
      await page.waitForTimeout(450);
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.waitForTimeout(450);
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.locator("text=Warm Arrival").first().waitFor({ state: "visible", timeout: 15000 });
      const mobileMain = page.locator(".aurelia-mobile-portal main").first();
      await mobileMain.evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(900);
      const firstMark = page.getByRole("button", { name: /Mark step as practised/i }).first();
      callouts.sop_steps = await measureScaled(firstMark);
      for (let i = 0; i < 4; i++) {
        const markBtn = page.getByRole("button", { name: /Mark step as practised/i }).first();
        if (await markBtn.isVisible().catch(() => false)) {
          await markBtn.scrollIntoViewIfNeeded();
          await markBtn.click();
          await page.waitForTimeout(800);
        }
      }
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      const kcLabel = page.locator("text=3D KEYCARD PREVIEW").first();
      await kcLabel.waitFor({ state: "visible", timeout: 15000 });
      await mobileMain.evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(400);
      callouts.keycard_3d = await measureScaled(kcLabel);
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
      }
      await page.waitForTimeout(1000);
    });

    // Scene 7 (target 9.0s): Lesson 4 -> Gamified Quiz -> 300 XP READY FOR SHIFT seal
    await recordIsolatedScene(browser, "scene-07.webm", async (page) => {
      await page.goto(`${BASE}/portal?mode=learner`, { waitUntil: "networkidle" });
      await page.locator("text=PRELOADED SEATS").first().waitFor({ state: "visible", timeout: 15000 });
      await page.getByRole("button", { name: /Start Today's 3-Min Training|Continue Today's Training/i }).first().click();
      await page.waitForTimeout(350);
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.waitForTimeout(350);
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.locator("text=Warm Arrival").first().waitFor({ state: "visible", timeout: 15000 });
      for (let i = 0; i < 4; i++) {
        const markBtn = page.getByRole("button", { name: /Mark step as practised/i }).first();
        if (await markBtn.isVisible().catch(() => false)) {
          await markBtn.scrollIntoViewIfNeeded();
          await markBtn.click();
          await page.waitForTimeout(150);
        }
      }
      await page.getByRole("button", { name: /^Next$/i }).first().click();
      await page.locator("text=3D KEYCARD PREVIEW").first().waitFor({ state: "visible", timeout: 15000 });
      const confirmBtn = page.getByRole("button", { name: /Confirm SOP Understood/i }).first();
      if (await confirmBtn.isVisible().catch(() => false)) {
        await confirmBtn.scrollIntoViewIfNeeded();
        await confirmBtn.click();
        await page.waitForTimeout(250);
      }
      const takeQuiz = page.getByRole("button", { name: /Take the Gamified Quiz/i }).first();
      await takeQuiz.scrollIntoViewIfNeeded();
      await takeQuiz.click();
      await page.locator("text=Question 1 of 3").first().waitFor({ state: "visible", timeout: 15000 });
      const mobileMain = page.locator(".aurelia-mobile-portal main").first();
      await page.waitForTimeout(900);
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
      await mobileMain.evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(450);
      const seal = page.locator("text=READY FOR SHIFT").first();
      callouts.ready_seal = await measureScaled(seal);
      await page.waitForTimeout(3600);
    });

    const calloutsPath = path.join(OUT_DIR, "callouts.json");
    fs.writeFileSync(calloutsPath, JSON.stringify(callouts, null, 2));
    console.log("CALLOUTS:", JSON.stringify(callouts, null, 2));
  } finally {
    await browser.close();
  }
}

await main();
