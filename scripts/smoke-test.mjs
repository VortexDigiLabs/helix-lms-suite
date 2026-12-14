import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import JSZip from "jszip";
import { chromium } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
await mkdir("artifacts", { recursive: true });

// 1x1 PNG pixel buffer
const SAMPLE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);
const SAMPLE_SVG = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#0f4c81"/><text x="40" y="50" text-anchor="middle" fill="#ffffff" font-size="34" font-family="sans-serif">S</text></svg>`,
  "utf-8"
);

async function buildScorm12Zip() {
  const zip = new JSZip();
  zip.file(
    "imsmanifest.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" identifier="smoke-scorm">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1"><organization identifier="org1"><title>Safety SCORM</title><item identifier="item1" identifierref="res1"><title>Safety SCO</title></item></organization></organizations>
  <resources><resource identifier="res1" type="webcontent" adlcp:scormType="sco" href="index.html"><file href="index.html"/></resource></resources>
</manifest>`
  );
  zip.file(
    "index.html",
    `<!doctype html><html><head><meta charset="utf-8"><title>SCORM 1.2 Test</title></head><body><h1>Sandboxed SCORM Ready</h1><script>
if (window.API) {
  window.API.LMSInitialize("");
  window.API.LMSSetValue("cmi.core.lesson_status", "completed");
  window.API.LMSSetValue("cmi.core.score.raw", "96");
  window.API.LMSCommit("");
  window.API.LMSFinish("");
  document.body.innerHTML = "<h1>SCORM Auto-Completed (96%)</h1>";
}
</script></body></html>`
  );
  return zip.generateAsync({ type: "nodebuffer" });
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({ headless: true, channel: "chrome" });
  }
}

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(20000);

const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));

async function go(viewLabel) {
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: new RegExp(`^${viewLabel}`) }).click();
}
async function submitAndClose(buttonName) {
  await page.getByRole("dialog").getByRole("button", { name: buttonName, exact: true }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
}
async function closeDialog() {
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
}
async function getLocalState() {
  return page.evaluate(() => JSON.parse(localStorage.getItem("lms_workspace_state_v1") || "{}"));
}
async function getIdbMediaCount() {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("lms-system-master-idb", 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return new Promise((resolve, reject) => {
      const tx = db.transaction("media", "readonly");
      const req = tx.objectStore("media").count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  });
}

try {
  // 1. Initial load & Desktop responsive check
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
  const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(desktopOverflow, false, "Desktop viewport should have no horizontal overflow");
  await page.screenshot({ path: "artifacts/dashboard-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Open Workplace essentials", exact: true }).click();
  await page.getByRole("dialog").getByRole("heading", { name: "Workplace essentials", exact: true }).waitFor();
  await page.screenshot({ path: "artifacts/course-detail-modal.png" });
  await closeDialog();
  console.log("PASS 1: Zero-cost client-side boot & desktop layout (1440px)");

  // 2. Company creation + PNG & SVG logo upload (IndexedDB) + Dynamic hex colour theming & WCAG contrast
  await go("Companies");
  await page.getByRole("button", { name: "Add company", exact: true }).click();
  await page.getByLabel("Company name", { exact: true }).fill("Sagma Milling Corp");
  await page.getByLabel("Industry", { exact: true }).selectOption("Technology");
  await page.getByLabel("Contact name", { exact: true }).fill("Naledi Sithole");
  await page.getByLabel("Contact email", { exact: true }).fill("naledi@sagma.test");
  await submitAndClose("Add company");
  await page.getByRole("heading", { name: "Sagma Milling Corp", exact: true }).waitFor();

  // Open Branding modal, upload PNG then SVG logo, set light yellow hex (#f5b700) to verify auto dark contrast (#111827)
  await page.locator(".company-card").filter({ hasText: "Sagma Milling Corp" }).locator("summary").click();
  await page.getByRole("button", { name: "Branding and logo", exact: true }).click();
  const logoInput = page.locator('input[aria-label="Upload company logo"]');
  await logoInput.setInputFiles({ name: "sagma-logo.png", mimeType: "image/png", buffer: SAMPLE_PNG });
  await page.getByText("Logo saved to IndexedDB.").waitFor();

  await logoInput.setInputFiles({ name: "sagma-logo.svg", mimeType: "image/svg+xml", buffer: SAMPLE_SVG });
  await page.getByText("Logo saved to IndexedDB.").waitFor();
  assert.ok((await getIdbMediaCount()) >= 1, "Uploaded logo must be stored in IndexedDB");

  await page.getByLabel("Primary colour hex", { exact: true }).fill("#f5b700");
  await page.getByLabel("Accent colour hex", { exact: true }).fill("#fef6db");
  await page.getByText(/Dark \(#111827\)/).waitFor();
  await page.getByRole("button", { name: "Save colours", exact: true }).click();
  await page.getByText(/Brand colours saved/).waitFor();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });

  // Verify localStorage does NOT contain raw base64 logo data
  const lsRaw = await page.evaluate(() => localStorage.getItem("lms_workspace_state_v1") || "");
  assert.equal(lsRaw.includes("data:image/"), false, "localStorage must not store binary image data");
  console.log("PASS 2: Company creation, PNG/SVG IndexedDB logo upload, hex theming & WCAG auto-contrast");

  // 3. Single learner creation + Bulk CSV learner import + automatic track course enrolment
  await go("Learners");
  await page.getByRole("button", { name: "Add learner", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill("Naledi");
  await page.getByLabel("Surname", { exact: true }).fill("Sithole");
  await page.getByLabel("Email address", { exact: true }).fill("naledi.sithole@sagma.test");
  await page.getByLabel("Employee number", { exact: true }).fill("SAG-001");
  await page.getByLabel("Company", { exact: true }).selectOption({ label: "Sagma Milling Corp" });
  await page.getByLabel("Department", { exact: true }).fill("Operations");
  await page.getByLabel("Position", { exact: true }).fill("Operations Director");
  await page.getByLabel("Learning track", { exact: true }).selectOption({ label: "New Hire Onboarding" });
  await submitAndClose("Add learner");

  // Bulk CSV Import
  await page.getByRole("button", { name: "Import CSV", exact: true }).click();
  const sampleDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download sample CSV", exact: true }).click();
  const sampleDownload = await sampleDownloadPromise;
  assert.equal(sampleDownload.suggestedFilename(), "lms-learners-template.csv");

  const csvBody = [
    "First Name,Surname,Employee Number,Department,Position,Manager/Supervisor,Company,Learning Track",
    "Thabo,Mokoena,SAG-101,Milling Floor,Senior Miller,Naledi Sithole,Sagma Milling Corp,New Hire Onboarding",
    "Lerato,Dlamini,SAG-102,Quality Lab,QA Specialist,Naledi Sithole,Sagma Milling Corp,New Hire Onboarding",
  ].join("\n");
  await page.locator('input[aria-label="Upload learners CSV"]').setInputFiles({
    name: "sagma-batch.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csvBody, "utf-8"),
  });
  await page.getByText(/2 ready to import/).waitFor();
  await submitAndClose("Import 2 learners");

  const afterCsvState = await getLocalState();
  const thabo = afterCsvState.learners.find((l) => l.employeeNumber === "SAG-101");
  assert.ok(thabo, "Thabo Mokoena should be imported via CSV");
  const thaboEnrollments = afterCsvState.enrollments.filter((e) => e.learnerId === thabo.id);
  assert.ok(thaboEnrollments.length >= 2, "CSV import must auto-enrol learner in assigned Learning Track courses");
  console.log("PASS 3: Single learner creation, Bulk CSV import & automatic Learning Track enrolment");

  // 4. HR Compliance Filters & Export HR Report (CSV)
  await page.getByLabel("Filter by company", { exact: true }).selectOption({ label: "Sagma Milling Corp" });
  await page.getByLabel("Filter by department", { exact: true }).selectOption({ label: "Milling Floor" });
  const hrCsvPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export HR Report (CSV)", exact: true }).click();
  const hrCsvDownload = await hrCsvPromise;
  assert.match(hrCsvDownload.suggestedFilename(), /^hr-compliance-report-/);
  const hrCsvPath = await hrCsvDownload.path();
  const hrCsvText = await readFile(hrCsvPath, "utf-8");
  assert.ok(hrCsvText.includes("SAG-101") && hrCsvText.includes("Thabo") && hrCsvText.includes("Sagma Milling Corp"));
  console.log("PASS 4: HR compliance filters & Export HR Report (CSV)");

  // 5. Create SCORM 1.2 course, launch in strict sandbox, auto-complete & generate White-Label Certificate
  await go("Courses");
  await page.getByRole("button", { name: "New course", exact: true }).click();
  await page.getByLabel("Course title", { exact: true }).fill("Mill Safety SCORM 101");
  await page.getByLabel("A little about this course", { exact: true }).fill("Interactive SCORM safety module.");
  await page.getByLabel("Category", { exact: true }).selectOption("Security");
  await page.getByLabel("Estimated duration (minutes)", { exact: true }).fill("15");
  await page.getByLabel("Status", { exact: true }).selectOption("published");
  await page.getByRole("button", { name: /^Lessons/ }).click();
  await page.getByRole("button", { name: "Add a lesson", exact: true }).click();
  await page.getByPlaceholder("Give this lesson a title").fill("SCORM Safety Simulation");
  await page.getByLabel("Lesson type", { exact: true }).selectOption("scorm");
  const scormBuffer = await buildScorm12Zip();
  await page.locator('.media-upload-row input[type="file"]').setInputFiles({
    name: "mill-safety-scorm.zip",
    mimeType: "application/zip",
    buffer: scormBuffer,
  });
  await page.getByText(/mill-safety-scorm\.zip stored in IndexedDB/).waitFor();
  await submitAndClose("Publish course");

  // Enrol Thabo Mokoena in Mill Safety SCORM 101
  await page.getByRole("button", { name: "Open Mill Safety SCORM 101", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Enroll learners", exact: true }).last().click();
  await page.getByRole("textbox", { name: "Search learners to enroll" }).fill("Thabo");
  await page.getByRole("checkbox", { name: /Thabo Mokoena/ }).check();
  await page.getByRole("button", { name: "Enroll 1 learner", exact: true }).click();
  await page.getByRole("dialog").getByRole("heading", { name: "Mill Safety SCORM 101", exact: true }).waitFor();
  await closeDialog();

  // Switch to Learner View as Thabo Mokoena (White-label portal, stripped of admin nav)
  await page.getByLabel("Switch to Learner View", { exact: true }).selectOption({ label: "Thabo Mokoena" });
  await page.getByRole("heading", { name: /Welcome back, Thabo/ }).waitFor();
  // Confirm admin nav tabs are stripped
  assert.equal(await page.getByRole("navigation", { name: "Main navigation" }).count(), 0, "Admin nav must be hidden in Learner View");
  // Confirm dynamic CSS brand variable injected
  const brandVar = await page.locator(".learner-portal").evaluate((el) => getComputedStyle(el).getPropertyValue("--brand").trim());
  assert.equal(brandVar.toLowerCase(), "#f5b700", "Learner portal must inject company --brand color");
  await page.screenshot({ path: "artifacts/learner-portal-branded.png", fullPage: true });

  // Launch Mill Safety SCORM 101 in Learner View -> verify strict sandbox attribute (NO allow-same-origin) & auto-completion
  const scormCard = page.locator(".learner-course-card").filter({ hasText: "Mill Safety SCORM 101" });
  await scormCard.getByRole("button", { name: /Start course/ }).click();
  const scormIframe = page.locator("iframe.scorm-frame");
  await scormIframe.waitFor();
  const sandboxAttr = await scormIframe.getAttribute("sandbox");
  assert.equal(sandboxAttr, "allow-scripts allow-forms", "SCORM iframe must enforce strict sandbox without allow-same-origin");

  // Wait for SCORM postMessage auto-completion -> Download Certificate button appears!
  await page.getByRole("dialog").getByRole("button", { name: "Download Certificate", exact: true }).waitFor();
  await page.getByRole("dialog").getByRole("button", { name: "Download Certificate", exact: true }).click();
  const certDialog = page.getByRole("dialog");
  await certDialog.getByRole("heading", { name: "Certificate of completion" }).waitFor();
  await certDialog.getByText("Thabo Mokoena").waitFor();
  await certDialog.getByText("Employee #SAG-101").waitFor();
  await certDialog.getByText("Mill Safety SCORM 101").waitFor();
  await page.screenshot({ path: "artifacts/certificate-whitelabel.png", fullPage: true });

  const certPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download Certificate (HTML)", exact: true }).click();
  const certDownload = await certPromise;
  assert.match(certDownload.suggestedFilename(), /^certificate-thabo-mokoena/);
  await closeDialog();

  // Exit Learner View back to Admin
  await page.getByRole("button", { name: "Exit Learner View", exact: true }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).waitFor();
  console.log("PASS 5: White-label Learner View, strict SCORM sandbox, auto-completion & Certificate generation");

  // 6. Full JSON Backup Export + Destructive Delete + Restore (including IndexedDB assets!)
  await go("Backup");
  const backupPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download backup", exact: true }).click();
  const backupDownload = await backupPromise;
  const backupPath = await backupDownload.path();
  const backupJson = JSON.parse(await readFile(backupPath, "utf-8"));
  assert.equal(backupJson.schemaVersion, 2);
  assert.ok(backupJson.binaryAssets?.media?.length >= 2, "Backup must embed IndexedDB logo + SCORM binary assets");

  // Delete Sagma Milling Corp (testing state integrity modal + removal)
  await go("Companies");
  await page.locator(".company-card").filter({ hasText: "Sagma Milling Corp" }).locator("summary").click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await submitAndClose("Delete company");
  assert.equal(await page.locator(".company-card").filter({ hasText: "Sagma Milling Corp" }).count(), 0);

  // Restore from Backup History
  await go("Backup");
  await page.getByRole("button", { name: "Restore", exact: true }).first().click();
  await submitAndClose("Restore workspace");

  // Verify Sagma Milling Corp and its IndexedDB logo are back!
  await go("Companies");
  await page.getByRole("heading", { name: "Sagma Milling Corp", exact: true }).waitFor();
  assert.ok((await getIdbMediaCount()) >= 2, "IndexedDB binary assets must be restored from backup");
  console.log("PASS 6: Full JSON Backup & Restore (metadata + IndexedDB binary assets) + State integrity");

  // 7. Mobile Viewport (375px) responsiveness check
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base, { waitUntil: "networkidle" });
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(mobileOverflow, false, "Mobile 375px viewport should have no horizontal overflow");
  await page.screenshot({ path: "artifacts/dashboard-mobile-375.png", fullPage: true });
  console.log("PASS 7: Mobile 375px responsive verification");

  assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
  console.log("ALL E2E CHECKS PASSED WITH ZERO ERRORS!");
} finally {
  await browser.close();
}
