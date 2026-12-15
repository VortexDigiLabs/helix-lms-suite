"use client";
import { useEffect, useRef, useState } from "react";
import { Download, FileText, PlayCircle, Presentation, AlertTriangle, RefreshCw, ShieldCheck } from "lucide-react";
import { ReactPptxViewer } from "@extend-ai/react-pptx";
import "@extend-ai/react-pptx/styles.css";
import type { Enrollment, Learner, Lesson, MediaAsset, ScormAttempt, ScormPackage } from "@/lib/types";
import { arrayBufferToBase64, getMediaRecord, getScormFilesByPackage, type StoredScormFile } from "@/lib/idb";
import { useMediaUrl } from "@/lib/use-media-url";
import { Spinner } from "./ui";

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function youtubeEmbed(url: string) {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

function vimeoEmbed(url: string) {
  const match = url.match(/vimeo\.com\/(\d+)/);
  return match ? `https://player.vimeo.com/video/${match[1]}` : null;
}

export function VideoViewer({ asset, externalUrl, onComplete }: { asset?: MediaAsset; externalUrl?: string; onComplete: () => void }) {
  const embed = externalUrl ? youtubeEmbed(externalUrl) || vimeoEmbed(externalUrl) : null;
  const { url, loading, error } = useMediaUrl(embed ? null : asset?.id);

  if (embed) {
    return (
      <div className="media-viewer">
        <iframe
          title="Video lesson"
          src={embed}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-presentation"
          className="media-frame"
        />
      </div>
    );
  }
  if (!asset) {
    return (
      <div className="media-empty">
        <PlayCircle size={28} />
        <p>Add a video file or URL to this lesson.</p>
      </div>
    );
  }
  if (loading) return <div className="media-loading"><Spinner /><p>Loading video from browser storage...</p></div>;
  if (error || !url) return <div className="media-empty"><AlertTriangle size={28} /><p>{error || "Video asset not found."}</p></div>;

  return (
    <div className="media-viewer">
      <video className="media-video" controls preload="metadata" src={url} onEnded={onComplete}>
        <track kind="captions" />
      </video>
      <div className="media-filebar">
        <span>{asset.filename} · {formatBytes(asset.sizeBytes)}</span>
        <a className="text-button green" href={url} download={asset.filename}><Download size={13} />Download</a>
      </div>
    </div>
  );
}

export function PdfViewer({ asset }: { asset: MediaAsset }) {
  const { url, loading, error } = useMediaUrl(asset.id);

  if (loading) return <div className="media-loading"><Spinner /><p>Loading PDF from browser storage...</p></div>;
  if (error || !url) return <div className="media-empty"><AlertTriangle size={28} /><p>{error || "PDF asset not found."}</p></div>;

  return (
    <div className="media-viewer">
      <iframe title={asset.filename} src={`${url}#toolbar=1&navpanes=0`} className="media-frame pdf-frame" />
      <div className="media-filebar">
        <span><FileText size={13} />{asset.filename} · {formatBytes(asset.sizeBytes)}</span>
        <a className="text-button green" href={url} download={asset.filename}><Download size={13} />Download</a>
      </div>
    </div>
  );
}

export function PresentationViewer({ asset, onComplete }: { asset: MediaAsset; onComplete: () => void }) {
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  const [error, setError] = useState("");
  const [slideCount, setSlideCount] = useState(0);
  const completedRef = useRef(false);
  const { url } = useMediaUrl(asset.id);

  useEffect(() => {
    let cancelled = false;
    setBuffer(null);
    setError("");
    setSlideCount(0);
    completedRef.current = false;

    getMediaRecord(asset.id)
      .then(async (record) => {
        if (!record) throw new Error("Presentation file not found in IndexedDB.");
        return record.blob.arrayBuffer();
      })
      .then((data) => {
        if (!cancelled) setBuffer(data);
      })
      .catch((e) => {
        if (!cancelled) setError((e as Error).message || "Couldn't load this presentation.");
      });

    return () => {
      cancelled = true;
    };
  }, [asset.id]);

  if (error) {
    return (
      <div className="media-empty">
        <AlertTriangle size={28} />
        <p>{error}</p>
        {url && <a className="button secondary" href={url} download={asset.filename}><Download size={14} />Download presentation</a>}
      </div>
    );
  }
  if (!buffer) return <div className="media-loading"><Spinner /><p>Preparing your presentation...</p></div>;

  return (
    <div className="media-viewer presentation-viewer">
      <ReactPptxViewer
        source={buffer}
        mode="slide"
        defaultZoom="fit-width"
        showToolbar
        showThumbnails={false}
        onLoad={(presentation) => setSlideCount(presentation.document.slides.length)}
        onSlideChange={(index) => {
          if (slideCount && index >= slideCount - 1 && !completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }}
        renderLoading={() => <div className="media-loading"><Spinner /><p>Rendering slides...</p></div>}
        renderError={(viewerError) => <div className="media-empty"><AlertTriangle size={28} /><p>{viewerError.message}</p></div>}
      />
      <div className="media-filebar">
        <span><Presentation size={13} />{asset.filename} · {formatBytes(asset.sizeBytes)}{slideCount ? ` · ${slideCount} slides` : ""}</span>
        {url && <a className="text-button green" href={url} download={asset.filename}><Download size={13} />Download</a>}
      </div>
    </div>
  );
}

function resolveRelativePath(baseDir: string, rel: string): string {
  let clean = rel.split("?")[0].split("#")[0].trim();
  try {
    clean = decodeURIComponent(clean);
  } catch {
    /* keep raw if malformed URI */
  }
  const parts = (baseDir ? `${baseDir}/${clean}` : clean).replace(/\\/g, "/").split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
}

function rewriteCssUrls(
  cssText: string,
  cssDir: string,
  lookupDataUrl: (baseDir: string, rawPath: string) => string | null
): string {
  return cssText.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (full, quote, val) => {
    const trimmed = String(val || "").trim();
    if (!trimmed || /^(https?:|data:|blob:|#)/i.test(trimmed)) return full;
    const resolved = lookupDataUrl(cssDir, trimmed);
    return resolved ? `url(${quote || '"'}${resolved}${quote || '"'})` : full;
  });
}

function buildScormBridgeScript(
  token: string,
  initialCmi: Record<string, string>,
  imageAssetMap: Record<string, string>,
  baseDir: string
) {
  const safeCmi = JSON.stringify(initialCmi).replace(/<\//g, "<\\/");
  const safeAssets = JSON.stringify(imageAssetMap).replace(/<\//g, "<\\/");
  const safeBaseDir = JSON.stringify(baseDir);

  return `<script>
(function(){
  var TOKEN = ${JSON.stringify(token)};
  var store = ${safeCmi};
  var ASSETS = ${safeAssets};
  var BASE_DIR = ${safeBaseDir};
  var lastErr = "0";
  function post(type, payload){
    try { window.parent.postMessage({ __lmsScorm: true, token: TOKEN, type: type, payload: payload }, "*"); } catch(e){}
  }
  var api12 = {
    LMSInitialize: function(){ lastErr="0"; post("init", { version: "1.2" }); return "true"; },
    LMSFinish: function(){ lastErr="0"; post("finish", { version: "1.2", cmi: store }); return "true"; },
    LMSGetValue: function(key){ lastErr="0"; return store[key] !== undefined ? String(store[key]) : ""; },
    LMSSetValue: function(key, val){ lastErr="0"; store[key] = String(val); post("set", { version: "1.2", key: key, value: String(val), cmi: store }); return "true"; },
    LMSCommit: function(){ lastErr="0"; post("commit", { version: "1.2", cmi: store }); return "true"; },
    LMSGetLastError: function(){ return lastErr; },
    LMSGetErrorString: function(){ return ""; },
    LMSGetDiagnostic: function(){ return ""; }
  };
  var api2004 = {
    Initialize: function(){ lastErr="0"; post("init", { version: "2004" }); return "true"; },
    Terminate: function(){ lastErr="0"; post("finish", { version: "2004", cmi: store }); return "true"; },
    GetValue: function(key){ lastErr="0"; return store[key] !== undefined ? String(store[key]) : ""; },
    SetValue: function(key, val){ lastErr="0"; store[key] = String(val); post("set", { version: "2004", key: key, value: String(val), cmi: store }); return "true"; },
    Commit: function(){ lastErr="0"; post("commit", { version: "2004", cmi: store }); return "true"; },
    GetLastError: function(){ return lastErr; },
    GetErrorString: function(){ return ""; },
    GetDiagnostic: function(){ return ""; }
  };
  window.API = api12;
  window.API_1484_11 = api2004;

  // Resolve dynamically-inserted relative SCORM image paths from the IndexedDB asset map
  function lookupAsset(raw){
    if (!raw || /^(https?:|data:|blob:|mailto:|#)/i.test(raw)) return null;
    var clean = String(raw).split("?")[0].split("#")[0].trim();
    try { clean = decodeURIComponent(clean); } catch(e){}
    clean = clean.replace(/\\\\/g, "/").replace(/^\\.\\//, "").replace(/^\\/+/, "").toLowerCase();
    if (ASSETS[clean]) return ASSETS[clean];
    if (BASE_DIR) {
      var joined = (BASE_DIR + "/" + clean).toLowerCase();
      if (ASSETS[joined]) return ASSETS[joined];
    }
    var base = clean.split("/").pop();
    if (base && ASSETS["__base__:" + base]) return ASSETS["__base__:" + base];
    return null;
  }
  function patchNode(node){
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === "IMG" || node.tagName === "SOURCE") {
      var raw = node.getAttribute("src") || node.getAttribute("data-src");
      var hit = lookupAsset(raw);
      if (hit && node.getAttribute("src") !== hit) node.setAttribute("src", hit);
    }
    if (node.style && node.style.backgroundImage && node.style.backgroundImage.indexOf("url(") !== -1) {
      node.style.backgroundImage = node.style.backgroundImage.replace(/url\\((['"]?)([^)'"]+)\\1\\)/gi, function(m, q, u){
        var hit = lookupAsset(u);
        return hit ? 'url("' + hit + '")' : m;
      });
    }
    if (node.querySelectorAll) {
      var imgs = node.querySelectorAll("img[src], img[data-src], source[src]");
      for (var i = 0; i < imgs.length; i++) patchNode(imgs[i]);
    }
  }
  if (typeof MutationObserver !== "undefined") {
    var obs = new MutationObserver(function(mutations){
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === "attributes" && m.target) patchNode(m.target);
        if (m.addedNodes) {
          for (var j = 0; j < m.addedNodes.length; j++) patchNode(m.addedNodes[j]);
        }
      }
    });
    document.addEventListener("DOMContentLoaded", function(){
      patchNode(document.body);
      obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "data-src", "style"] });
    });
  }
})();
</script>`;
}

export function ScormPlayer({
  pkg,
  enrollment,
  learner,
  lesson,
  existingAttempt,
  completed,
  onComplete,
  onCommitAttempt,
}: {
  pkg: ScormPackage;
  enrollment?: Enrollment;
  learner?: Learner;
  lesson: Lesson;
  existingAttempt?: ScormAttempt;
  completed: boolean;
  onComplete: () => void;
  onCommitAttempt?: (payload: {
    status: string;
    scoreRaw: number | null;
    sessionTimeSeconds: number;
    cmiData: Record<string, unknown>;
  }) => void;
}) {
  const [srcDoc, setSrcDoc] = useState<string>("");
  const [status, setStatus] = useState(existingAttempt?.status || "not attempted");
  const [score, setScore] = useState<number | null>(existingAttempt?.scoreRaw ?? null);
  const [sessionTime, setSessionTime] = useState(existingAttempt?.sessionTimeSeconds || 0);
  const [error, setError] = useState("");
  const tokenRef = useRef<string>("");
  const startTimeRef = useRef<number>(Date.now());
  const completedRef = useRef(completed);
  const onCompleteRef = useRef(onComplete);
  const onCommitRef = useRef(onCommitAttempt);
  onCompleteRef.current = onComplete;
  onCommitRef.current = onCommitAttempt;

  useEffect(() => {
    completedRef.current = completed;
  }, [completed]);

  useEffect(() => {
    let cancelled = false;
    setSrcDoc("");
    setError("");
    setStatus(existingAttempt?.status || "not attempted");
    setScore(existingAttempt?.scoreRaw ?? null);
    setSessionTime(existingAttempt?.sessionTimeSeconds || 0);
    startTimeRef.current = Date.now();
    const token = `${pkg.id}-${Math.random().toString(36).slice(2, 12)}`;
    tokenRef.current = token;

    async function loadPackage() {
      try {
        const files = await getScormFilesByPackage(pkg.id);
        if (!files.length) throw new Error("SCORM files not found in IndexedDB. Try re-uploading the package.");

        const fileMap = new Map<string, StoredScormFile>();
        const basenameMap = new Map<string, StoredScormFile>();
        for (const f of files) {
          const lower = f.path.toLowerCase();
          fileMap.set(lower, f);
          const base = lower.split("/").pop();
          if (base && !basenameMap.has(base)) basenameMap.set(base, f);
        }

        const entry =
          fileMap.get(pkg.launchPath.toLowerCase()) ||
          files.find((f) => /\.html?$/i.test(f.path));
        if (!entry) throw new Error(`SCORM launch file "${pkg.launchPath}" is missing.`);

        const dataUrlCache = new Map<string, string>();
        function fileToDataUrl(target: StoredScormFile): string {
          const key = target.path.toLowerCase();
          const cached = dataUrlCache.get(key);
          if (cached) return cached;
          let url: string;
          if (/^text\/css/i.test(target.mimeType) || /\.css$/i.test(target.path)) {
            const rawCss = new TextDecoder("utf-8").decode(target.data);
            const cssDir = target.path.includes("/") ? target.path.slice(0, target.path.lastIndexOf("/")) : "";
            const rewrittenCss = rewriteCssUrls(rawCss, cssDir, lookupDataUrl);
            const encoded = new TextEncoder().encode(rewrittenCss);
            url = `data:text/css;base64,${arrayBufferToBase64(encoded.buffer)}`;
          } else {
            url = `data:${target.mimeType};base64,${arrayBufferToBase64(target.data)}`;
          }
          dataUrlCache.set(key, url);
          return url;
        }

        function lookupDataUrl(dir: string, rawPath: string): string | null {
          const resolved = resolveRelativePath(dir, rawPath).toLowerCase();
          const exact = fileMap.get(resolved);
          if (exact) return fileToDataUrl(exact);
          const base = resolved.split("/").pop();
          if (base && basenameMap.has(base)) return fileToDataUrl(basenameMap.get(base)!);
          return null;
        }

        let html = new TextDecoder("utf-8").decode(entry.data);
        const baseDir = entry.path.includes("/") ? entry.path.slice(0, entry.path.lastIndexOf("/")) : "";

        // 1. Rewrite inline <style> url(...) references
        html = html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, (_full, attrs, cssBody) => {
          return `<style${attrs}>${rewriteCssUrls(cssBody, baseDir, lookupDataUrl)}</style>`;
        });

        // 2. Rewrite inline style="...url(...)..." attributes
        html = html.replace(/style=(["'])([^"']*url\([^)]*\)[^"']*)\1/gi, (_full, quote, styleVal) => {
          return `style=${quote}${rewriteCssUrls(styleVal, baseDir, lookupDataUrl)}${quote}`;
        });

        // 3. Rewrite relative src, href, poster, data-src, xlink:href references (with %20 decoding + CSS rewriting)
        html = html.replace(/(src|href|poster|data-src|xlink:href)=(["'])([^"']+)\2/gi, (full, attr, quote, val) => {
          if (/^(https?:|data:|blob:|mailto:|#)/i.test(val)) return full;
          const dataUrl = lookupDataUrl(baseDir, val);
          return dataUrl ? `${attr}=${quote}${dataUrl}${quote}` : full;
        });

        // 4. Rewrite srcset="img1.png 1x, img2.png 2x"
        html = html.replace(/srcset=(["'])([^"']+)\1/gi, (_full, quote, val) => {
          const rewritten = String(val)
            .split(",")
            .map((part) => {
              const tokens = part.trim().split(/\s+/);
              if (!tokens[0] || /^(https?:|data:|blob:)/i.test(tokens[0])) return part.trim();
              const dataUrl = lookupDataUrl(baseDir, tokens[0]);
              return dataUrl ? [dataUrl, ...tokens.slice(1)].join(" ") : part.trim();
            })
            .join(", ");
          return `srcset=${quote}${rewritten}${quote}`;
        });

        // 5. Build an image asset map for dynamically JS-loaded illustrations inside the sandboxed srcDoc
        const imageAssetMap: Record<string, string> = {};
        for (const f of files) {
          if (/^image\//i.test(f.mimeType) || /\.(png|jpe?g|webp|gif|svg)$/i.test(f.path)) {
            const lower = f.path.toLowerCase();
            const dUrl = fileToDataUrl(f);
            imageAssetMap[lower] = dUrl;
            const base = lower.split("/").pop();
            if (base && !imageAssetMap[`__base__:${base}`]) {
              imageAssetMap[`__base__:${base}`] = dUrl;
            }
          }
        }

        const initialCmi: Record<string, string> = {};
        if (existingAttempt?.data) {
          for (const [k, v] of Object.entries(existingAttempt.data)) {
            if (typeof v === "string" || typeof v === "number") initialCmi[k] = String(v);
          }
        }
        if (learner) {
          initialCmi["cmi.core.student_id"] = learner.employeeNumber || learner.id;
          initialCmi["cmi.core.student_name"] = learner.name;
          initialCmi["cmi.learner_id"] = learner.employeeNumber || learner.id;
          initialCmi["cmi.learner_name"] = learner.name;
        }

        const bridge = buildScormBridgeScript(token, initialCmi, imageAssetMap, baseDir);
        if (/<head[^>]*>/i.test(html)) {
          html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${bridge}`);
        } else {
          html = `${bridge}\n${html}`;
        }

        if (!cancelled) setSrcDoc(html);
      } catch (e) {
        if (!cancelled) setError((e as Error).message || "Couldn't launch this SCORM package.");
      }
    }

    void loadPackage();

    function onMessage(event: MessageEvent) {
      const msg = event.data;
      if (!msg || !msg.__lmsScorm || msg.token !== tokenRef.current) return;
      const cmi = (msg.payload?.cmi || {}) as Record<string, string>;
      const rawStatus =
        cmi["cmi.core.lesson_status"] ||
        cmi["cmi.completion_status"] ||
        cmi["cmi.success_status"] ||
        (msg.type === "init" ? "incomplete" : status);
      const rawScoreStr = cmi["cmi.core.score.raw"] ?? cmi["cmi.score.raw"];
      const parsedScore = rawScoreStr !== undefined && rawScoreStr !== "" && !Number.isNaN(Number(rawScoreStr)) ? Number(rawScoreStr) : null;
      const elapsed = Math.max(0, Math.round((Date.now() - startTimeRef.current) / 1000));

      setStatus(rawStatus);
      if (parsedScore !== null) setScore(parsedScore);
      setSessionTime(elapsed);

      if (enrollment && (msg.type === "commit" || msg.type === "finish" || rawStatus === "completed" || rawStatus === "passed")) {
        onCommitRef.current?.({
          status: rawStatus,
          scoreRaw: parsedScore,
          sessionTimeSeconds: elapsed,
          cmiData: cmi,
        });
      }

      if ((rawStatus === "completed" || rawStatus === "passed") && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    }

    window.addEventListener("message", onMessage);
    return () => {
      cancelled = true;
      window.removeEventListener("message", onMessage);
    };
  }, [enrollment?.id, learner?.id, lesson.id, pkg.id, pkg.launchPath]);

  return (
    <div className="media-viewer scorm-viewer">
      <div className="scorm-statusbar">
        <span>
          <span className={`tiny-dot ${status === "completed" || status === "passed" ? "" : "muted-dot"}`} />
          {status === "completed" || status === "passed" ? "Completed" : status === "failed" ? "Failed" : status === "incomplete" ? "In progress" : "Not started"}
        </span>
        {score !== null && <span>Score: {score}</span>}
        {sessionTime > 0 && <span>{Math.floor(sessionTime / 60)}m {sessionTime % 60}s</span>}
        <span className="scorm-version"><ShieldCheck size={12} /> Sandboxed · SCORM {pkg.version}</span>
        {!enrollment && <span>Preview mode</span>}
      </div>
      {error ? (
        <div className="media-empty"><AlertTriangle size={28} /><p>{error}</p></div>
      ) : !srcDoc ? (
        <div className="media-loading"><Spinner /><p>Starting sandboxed SCORM package...</p></div>
      ) : (
        <iframe
          title={`${pkg.title} SCORM lesson`}
          srcDoc={srcDoc}
          className="media-frame scorm-frame"
          sandbox="allow-scripts allow-forms"
        />
      )}
      {enrollment && (
        <div className="media-filebar">
          <span><RefreshCw size={13} />Progress saves automatically in browser storage</span>
          <span>{pkg.launchPath}</span>
        </div>
      )}
    </div>
  );
}
