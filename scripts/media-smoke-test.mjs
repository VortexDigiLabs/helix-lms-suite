import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { chromium } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
await mkdir("artifacts", { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(20000);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
async function state() { const response = await page.request.get(`${base}/api/state`); assert.equal(response.status(), 200); return response.json(); }
async function request(path, method, data) { const response = await page.request.fetch(`${base}${path}`, { method, data }); const body = await response.json(); assert.ok(response.ok(), `${method} ${path}: ${JSON.stringify(body)}`); return body; }
async function upload(file) {
  const form = await page.evaluate(async ({ name, type, bytes }) => {
    const data = new FormData();
    data.append("file", new File([Uint8Array.from(bytes)], name, { type }));
    const response = await fetch("/api/media/upload", { method: "POST", body: data });
    return { status: response.status, body: await response.json() };
  }, { name: file.name, type: file.type, bytes: Array.from(file.bytes) });
  assert.equal(form.status, 201, JSON.stringify(form.body));
  return form.body;
}
function minimalPdf() {
  return Buffer.from(`%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 44 >> stream
BT /F1 24 Tf 72 720 Td (Hello PDF) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000360 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
430
%%EOF
`);
}
async function minimalPptx() {
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 }); pptx.layout = "WIDE";
  const slide = pptx.addSlide(); slide.addText("Hello presentation", { x: 0.5, y: 0.5, w: 8, h: 1, fontSize: 32 });
  const slide2 = pptx.addSlide(); slide2.addText("Second slide", { x: 0.5, y: 0.5, w: 8, h: 1, fontSize: 32 });
  return Buffer.from(await pptx.write({ outputType: "nodebuffer" }));
}
async function scormZip() {
  const zip = new JSZip();
  zip.file("imsmanifest.xml", `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" identifier="media-test">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1"><organization identifier="org1"><title>Media test course</title><item identifier="item1" identifierref="res1" isvisible="true"><title>Media test SCO</title></item></organization></organizations>
  <resources><resource identifier="res1" type="webcontent" adlcp:scormType="sco" href="index.html"><file href="index.html"/></resource></resources>
</manifest>`);
  zip.file("index.html", `<!doctype html><html><head><meta charset="utf-8"><title>SCORM test</title></head><body><h1>SCORM running</h1><script>
function findAPI(){var w=window;while(w&&!w.API&&w.parent!==w){w=w.parent;}return w.API;}
var api=findAPI();
if(api){api.LMSInitialize("");api.LMSSetValue("cmi.core.lesson_status","completed");api.LMSSetValue("cmi.core.score.raw","100");api.LMSCommit("");api.LMSFinish("");document.body.innerHTML="<h1>SCORM complete</h1>";}
</script></body></html>`);
  return zip.generateAsync({ type: "nodebuffer" });
}
try {
  await page.goto(base, { waitUntil: "networkidle" });
  const email = `media-test-${Date.now()}@example.test`;
  const password = `Learning-${randomBytes(12).toString("hex")}`;
  await page.getByRole("button", { name: "Your account", exact: true }).click();
  await page.getByRole("button", { name: "Create a free workspace", exact: true }).click();
  await page.getByLabel("Your full name", { exact: true }).fill("Media Tester");
  await page.getByLabel("Workspace name", { exact: true }).fill("Media lab");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: false }).first().fill(password);
  await page.getByRole("checkbox", { name: /Start with sample content/ }).uncheck();
  await page.getByRole("dialog").getByRole("button", { name: "Create your free workspace", exact: true }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  let current = await state();
  assert.equal(current.user.email, email);

  const pdfUpload = await upload({ name: "guide.pdf", type: "application/pdf", bytes: minimalPdf() });
  assert.equal(pdfUpload.asset.kind, "pdf");
  const pptxUpload = await upload({ name: "deck.pptx", type: "application/vnd.openxmlformats-officedocument.presentationml.presentation", bytes: await minimalPptx() });
  assert.equal(pptxUpload.asset.kind, "presentation");
  const scormUpload = await upload({ name: "scorm.zip", type: "application/zip", bytes: await scormZip() });
  assert.equal(scormUpload.asset.kind, "scorm");
  assert.ok(scormUpload.package);
  const videoUpload = await upload({ name: "clip.mp4", type: "video/mp4", bytes: Buffer.from("not-a-real-video-but-uploadable") });
  assert.equal(videoUpload.asset.kind, "video");

  const range = await page.request.get(`${base}/api/media/${pdfUpload.asset.id}`, { headers: { Range: "bytes=0-3" } });
  assert.equal(range.status(), 206);
  assert.equal((await range.body()).toString(), "%PDF");
  const launch = await page.request.get(`${base}/api/scorm/${scormUpload.package.id}/${scormUpload.package.launchPath}`);
  assert.equal(launch.status(), 200);
  assert.match(await launch.text(), /SCORM running/);

  const company = await request("/api/resources/companies", "POST", { name: "Media Co", industry: "Technology", website: "", contactName: "", email: "", color: "mint", status: "active" });
  const learner = await request("/api/resources/learners", "POST", { firstName: "Media", lastName: "Learner", email: "learner@media.example", companyId: company.id, employeeNumber: "EMP-0100", department: "Design", jobTitle: "Designer", status: "active", color: "mint" });
  const course = await request("/api/resources/courses", "POST", {
    title: "Media rich course", description: "A course with video, PDF, presentation, and SCORM.", category: "Onboarding", status: "published", duration: 30, color: "mint",
    lessons: [
      { id: "video-lesson", title: "Watch the intro", content: "", duration: 5, type: "video", mediaAssetId: videoUpload.asset.id, scormPackageId: null, externalUrl: "" },
      { id: "pdf-lesson", title: "Read the guide", content: "", duration: 5, type: "pdf", mediaAssetId: pdfUpload.asset.id, scormPackageId: null, externalUrl: "" },
      { id: "ppt-lesson", title: "Review the deck", content: "", duration: 5, type: "presentation", mediaAssetId: pptxUpload.asset.id, scormPackageId: null, externalUrl: "" },
      { id: "scorm-lesson", title: "Complete the SCORM", content: "", duration: 10, type: "scorm", mediaAssetId: null, scormPackageId: scormUpload.package.id, externalUrl: "" },
    ],
  });
  await request("/api/resources/enrollments", "POST", { learnerId: learner.id, courseId: course.id });
  current = await state();
  assert.equal(current.mediaAssets.length, 4);
  assert.equal(current.scormPackages.length, 1);

  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: /^Courses/ }).click();
  await page.getByRole("button", { name: "Open Media rich course", exact: true }).click();
  await page.getByRole("button", { name: /^Lessons/ }).click();
  await page.getByRole("heading", { name: "Watch the intro" }).waitFor();
  assert.ok(await page.locator("video").count());
  await page.getByRole("button", { name: "Next lesson", exact: true }).click();
  await page.getByRole("heading", { name: "Read the guide" }).waitFor();
  assert.ok(await page.locator("iframe[title='guide.pdf']").count());
  await page.getByRole("button", { name: "Mark lesson complete", exact: true }).click();
  await page.getByRole("button", { name: "Completed · Mark incomplete", exact: true }).waitFor();
  await page.getByRole("button", { name: "Review the deck" }).click();
  await page.getByRole("heading", { name: "Review the deck" }).waitFor();
  await page.waitForTimeout(2500);
  assert.ok((await page.locator(".presentation-viewer").count()) > 0);
  await page.getByRole("button", { name: "Complete the SCORM" }).click();
  await page.getByRole("heading", { name: "Complete the SCORM" }).waitFor();
  await page.waitForTimeout(5000);
  current = await state();
  const attempt = current.scormAttempts.find((item) => item.lessonId === "scorm-lesson");
  assert.ok(attempt, "SCORM attempt should exist");
  assert.equal(attempt.status, "completed");
  assert.equal(attempt.scoreRaw, 100);
  assert.ok(current.enrollments[0].completedLessonIds.includes("scorm-lesson"));
  assert.ok(current.enrollments[0].completedLessonIds.includes("pdf-lesson"));
  await page.screenshot({ path: "artifacts/scorm-player.png", fullPage: true });
  const track = await request("/api/resources/tracks", "POST", { name: "Media onboarding path", description: "Ordered path", color: "mint", courseIds: [course.id] });
  const priya = await request("/api/resources/learners", "POST", { firstName: "Priya", lastName: "Shah", email: "priya@media.example", companyId: company.id, employeeNumber: "EMP-0900", department: "Operations", jobTitle: "Coordinator", managerId: learner.id, trackId: track.id, status: "active", color: "mint" });
  assert.equal(priya.name, "Priya Shah");
  assert.equal(priya.managerId, learner.id);
  current = await state();
  assert.ok(current.enrollments.some((e) => e.learnerId === priya.id && e.courseId === course.id), "Track assignment should enrol the learner in the track courses");
  const duplicate = await page.request.post(`${base}/api/resources/learners`, { data: { firstName: "Copy", lastName: "Cat", email: "copy@media.example", companyId: company.id, employeeNumber: "EMP-0900", department: "", jobTitle: "", managerId: null, trackId: null, status: "active", color: "mint" } });
  assert.equal(duplicate.status(), 400, "Duplicate employee numbers should be rejected");
  console.log("PASS: learner tracks auto-enrol learners, manager links, and employee number uniqueness");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
  const recoloured = await page.request.patch(`${base}/api/resources/companies/${company.id}`, { data: { brandPrimary: "#1f5f8b", brandAccent: "#e1eef7" } });
  assert.ok(recoloured.ok(), await recoloured.text());
  const badColour = await page.request.patch(`${base}/api/resources/companies/${company.id}`, { data: { brandPrimary: "blue" } });
  assert.equal(badColour.status(), 400);
  const logoUpload = await page.request.post(`${base}/api/companies/${company.id}/logo`, { multipart: { file: { name: "media-co.png", mimeType: "image/png", buffer: png } } });
  assert.equal(logoUpload.status(), 201, await logoUpload.text());
  const logo = await logoUpload.json();
  const served = await page.request.get(`${base}/api/media/${logo.id}`);
  assert.equal(served.status(), 200);
  assert.equal(served.headers()["content-type"], "image/png");
  const fake = await page.request.post(`${base}/api/companies/${company.id}/logo`, { multipart: { file: { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("<html>not an image</html>") } } });
  assert.equal(fake.status(), 400, "Renamed non-image files should be rejected");
  current = await state();
  const brandedCompany = current.companies.find((c) => c.id === company.id);
  assert.equal(brandedCompany.logoAssetId, logo.id);
  assert.equal(brandedCompany.brandPrimary, "#1f5f8b");
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: /^Companies/ }).click();
  await page.locator('img[alt="Media Co logo"]').first().waitFor();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: /^Courses/ }).click();
  await page.getByRole("button", { name: "Open Media rich course", exact: true }).click();
  await page.getByRole("button", { name: /^Lessons/ }).click();
  assert.ok((await page.locator(".lesson-reader.branded").count()) > 0, "Lessons should use the learner's company branding");
  await page.keyboard.press("Escape");
  console.log("PASS: company branding, logo upload validation, and branded learner lessons");
  assert.deepEqual(errors, []);
  console.log("PASS: media uploads, file serving, PDF viewer, presentation viewer, SCORM runtime, and completion tracking");
} catch (error) {
  await page.screenshot({ path: "artifacts/media-smoke-failure.png", fullPage: true }).catch(() => {});
  console.error("MEDIA SMOKE TEST FAILED:", error);
  console.error("Visible feedback:", await page.locator(".form-error,.toast,.media-empty").allTextContents());
  process.exitCode = 1;
} finally { await browser.close(); }
