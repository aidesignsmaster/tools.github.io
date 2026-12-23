/* WToolsBox Image Sharpener and Upscaler.
   Classic sharpening (unsharp mask on brightness) and smooth enlargement. Runs fully in the browser. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_MB = 40, MAX_SIDE = 10000, MAX_PIXELS = 40000000;

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn"), panel = $("panel"), imgInfo = $("img-info");
  const cmpBox = $("cmp"), cvBefore = $("cv-before"), cvAfter = $("cv-after"), cmpRange = $("cmp-range");
  const strengthChips = $("strength-chips"), scaleChips = $("scale-chips"), outInfo = $("out-info");
  const amountIn = $("amount"), amountVal = $("amount-val"), radiusSel = $("radius"), thrIn = $("threshold"), thrVal = $("thr-val");
  const fmtSel = $("fmt"), quality = $("quality"), qVal = $("q-val");
  const applyBtn = $("apply-btn"), clearBtn = $("clear-btn");
  const statusBox = $("status"), statusText = $("status-text"), bar = $("bar"), barFill = $("bar-fill");
  const resultsBox = $("results"), resultInfo = $("result-info"), resultImg = $("result-img"), dlBtn = $("dl-btn"), againBtn = $("again-btn");

  let img = null, file = null, scale = 2, busy = false, result = null;

  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const baseOf = (n) => String(n || "image").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 80) || "image";
  function say(text, kind) {
    statusBox.classList.remove("error", "success");
    if (kind) statusBox.classList.add(kind);
    statusText.textContent = text || "";
  }
  function progress(p) {
    if (p == null) { bar.hidden = true; barFill.style.width = "0"; return; }
    bar.hidden = false; barFill.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + "%";
  }
  function setBusy(b) { busy = b; [applyBtn, clearBtn, selectBtn, dlBtn, againBtn].forEach((el) => { if (el) el.disabled = b; }); }
  function clearResult() { if (result) URL.revokeObjectURL(result.url); result = null; resultImg.removeAttribute("src"); resultsBox.classList.remove("active"); }

  /* ---------- the maths ---------- */
  function boxesForGauss(sigma, n) {
    const w = Math.sqrt((12 * sigma * sigma / n) + 1);
    let wl = Math.floor(w); if (wl % 2 === 0) wl--;
    const wu = wl + 2, m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
    const sizes = []; for (let i = 0; i < n; i++) sizes.push(i < m ? wl : wu);
    return sizes;
  }
  // Box blur of every line with clamped edges (works for any radius and any image size).
  function blurLines(src, dst, lines, len, lineStep, itemStep, r) {
    const iarr = 1 / (2 * r + 1), last = len - 1;
    for (let l = 0; l < lines; l++) {
      const s = l * lineStep;
      let val = 0;
      for (let k = -r; k <= r; k++) val += src[s + (k < 0 ? 0 : k > last ? last : k) * itemStep];
      for (let i = 0; i < len; i++) {
        dst[s + i * itemStep] = val * iarr;
        const add = i + r + 1, sub = i - r;
        val += src[s + (add > last ? last : add) * itemStep] - src[s + (sub < 0 ? 0 : sub) * itemStep];
      }
    }
  }
  function gaussBlur(src, w, h, sigma) {
    let a = Float32Array.from(src), b = new Float32Array(src.length);
    boxesForGauss(Math.max(0.3, sigma), 3).forEach((bs) => {
      const r = Math.max(0, (bs - 1) / 2 | 0);
      if (r === 0) return;
      blurLines(a, b, h, w, w, 1, r);   // along each row
      blurLines(b, a, w, h, 1, w, r);   // along each column
    });
    return a;
  }
  // Unsharp mask on brightness only, so colours do not get halos.
  function unsharp(data, w, h, amount, radius, threshold) {
    if (amount <= 0) return;
    const n = w * h, Y = new Float32Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) Y[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    const B = gaussBlur(Y, w, h, radius), k = amount / 100;
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const diff = Y[i] - B[i];
      if (diff > -threshold && diff < threshold) continue;
      const add = diff * k;
      let v = data[p] + add; data[p] = v < 0 ? 0 : v > 255 ? 255 : v;
      v = data[p + 1] + add; data[p + 1] = v < 0 ? 0 : v > 255 ? 255 : v;
      v = data[p + 2] + add; data[p + 2] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }
  const radiusFor = (sc, previewK) => Math.max(0.5, Number(radiusSel.value) * (1 + (sc - 1) * 0.6) * previewK);
  function resampled(src, sw, sh, dw, dh) {
    let cur = src, cw = sw, ch = sh;
    while (dw > cw * 2 || dh > ch * 2) {
      const nw = Math.min(dw, cw * 2), nh = Math.min(dh, ch * 2);
      const c = document.createElement("canvas"); c.width = nw; c.height = nh;
      const x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh);
      cur = c; cw = nw; ch = nh;
    }
    while (dw < cw / 2 || dh < ch / 2) {
      const nw = Math.max(dw, Math.floor(cw / 2)), nh = Math.max(dh, Math.floor(ch / 2));
      const c = document.createElement("canvas"); c.width = nw; c.height = nh;
      const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh);
      cur = c; cw = nw; ch = nh;
    }
    const out = document.createElement("canvas"); out.width = dw; out.height = dh;
    const ox = out.getContext("2d", { willReadFrequently: true }); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = "high";
    ox.drawImage(cur, 0, 0, cw, ch, 0, 0, dw, dh);
    return out;
  }

  /* ---------- preview with before / after ---------- */
  function outSize() { return { w: Math.round(img.naturalWidth * scale), h: Math.round(img.naturalHeight * scale) }; }
  function drawPreview() {
    if (!img) return;
    const maxW = 900, k = Math.min(1, maxW / img.naturalWidth), pw = Math.max(1, Math.round(img.naturalWidth * k)), ph = Math.max(1, Math.round(img.naturalHeight * k));
    cvBefore.width = cvAfter.width = pw; cvBefore.height = cvAfter.height = ph;
    const bx = cvBefore.getContext("2d"); bx.imageSmoothingQuality = "high"; bx.drawImage(img, 0, 0, pw, ph);
    const ax = cvAfter.getContext("2d", { willReadFrequently: true }); ax.imageSmoothingQuality = "high"; ax.drawImage(img, 0, 0, pw, ph);
    const id = ax.getImageData(0, 0, pw, ph);
    // the preview shows the sharpening as it will look at the original size
    unsharp(id.data, pw, ph, Number(amountIn.value), radiusFor(1, k) , Number(thrIn.value));
    ax.putImageData(id, 0, 0);
    const o = outSize(), mp = (o.w * o.h) / 1000000;
    const tooBig = o.w > MAX_SIDE || o.h > MAX_SIDE || o.w * o.h > MAX_PIXELS;
    outInfo.textContent = `Result: ${o.w} × ${o.h} pixels (${mp.toFixed(1)} megapixels)` + (tooBig ? ". This is too large for a browser. Choose a smaller enlargement." : scale > 1 ? ". The preview shows the sharpening, not the enlargement." : "");
    outInfo.className = "help" + (tooBig ? " status error" : "");
    applyBtn.disabled = busy || tooBig;
    applyBtn.textContent = scale > 1 ? `Sharpen and Enlarge ${scale}×` : "Sharpen Image";
    amountVal.textContent = amountIn.value + "%"; thrVal.textContent = thrIn.value;
  }
  const drawSoon = (() => { let q = 0; return () => { if (q) return; q = requestAnimationFrame(() => { q = 0; drawPreview(); }); }; })();
  function setSlider() { cvAfter.style.clipPath = `inset(0 0 0 ${cmpRange.value}%)`; $("cmp-line").style.left = cmpRange.value + "%"; }
  cmpRange.addEventListener("input", setSlider);

  /* ---------- loading ---------- */
  async function load(f) {
    if (busy || !f) return;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)) { say("Please choose a picture such as a JPG, PNG or WebP file.", "error"); return; }
    if (f.size > MAX_MB * 1048576) { say(`That picture is larger than ${MAX_MB} MB. Please choose a smaller one.`, "error"); return; }
    say("Reading the picture...");
    const u = URL.createObjectURL(f), im = new Image();
    try { await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = u; }); }
    catch (e) { URL.revokeObjectURL(u); say("This picture could not be opened. It may be damaged or in a format your browser cannot read.", "error"); return; }
    URL.revokeObjectURL(u);
    if (!im.naturalWidth || !im.naturalHeight) { say("This picture could not be read.", "error"); return; }
    clearResult(); img = im; file = f;
    imgInfo.textContent = `${f.name} · ${im.naturalWidth} × ${im.naturalHeight} px · ${fmtBytes(f.size)}`;
    panel.hidden = false; upload.classList.add("compact"); selectBtn.textContent = "Choose a Different Picture";
    cmpRange.value = 50; setSlider(); say(""); drawPreview();
  }

  /* ---------- controls ---------- */
  strengthChips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c || busy) return;
    amountIn.value = c.dataset.a; syncStrength(); clearResult(); drawSoon();
  });
  function syncStrength() { strengthChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.a === amountIn.value))); }
  scaleChips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c || busy) return;
    scale = Number(c.dataset.s); scaleChips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === c))); clearResult(); drawSoon();
  });
  [amountIn, radiusSel, thrIn].forEach((el) => el.addEventListener("input", () => { syncStrength(); clearResult(); drawSoon(); }));
  fmtSel.addEventListener("change", () => { $("q-field").hidden = fmtSel.value === "png"; });
  quality.addEventListener("input", () => { qVal.textContent = quality.value + "%"; });

  /* ---------- full size result ---------- */
  function typeFor() {
    const v = fmtSel.value;
    if (v === "jpg") return { mime: "image/jpeg", ext: "jpg" };
    if (v === "webp") return { mime: "image/webp", ext: "webp" };
    if (v === "png") return { mime: "image/png", ext: "png" };
    if (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name)) return { mime: "image/jpeg", ext: "jpg" };
    if (file.type === "image/webp" || /\.webp$/i.test(file.name)) return { mime: "image/webp", ext: "webp" };
    return { mime: "image/png", ext: "png" };
  }
  async function apply() {
    if (busy || !img) return;
    const o = outSize();
    if (o.w > MAX_SIDE || o.h > MAX_SIDE || o.w * o.h > MAX_PIXELS) { say("That size is too large for a browser. Choose a smaller enlargement.", "error"); return; }
    clearResult(); say(""); setBusy(true);
    try {
      say("Enlarging..."); progress(0.15); await tick();
      const canvas = resampled(img, img.naturalWidth, img.naturalHeight, o.w, o.h);
      const x = canvas.getContext("2d", { willReadFrequently: true });
      say("Sharpening..."); progress(0.5); await tick();
      const id = x.getImageData(0, 0, o.w, o.h);
      unsharp(id.data, o.w, o.h, Number(amountIn.value), radiusFor(scale, 1), Number(thrIn.value));
      x.putImageData(id, 0, 0);
      say("Saving..."); progress(0.85); await tick();
      const t = typeFor();
      let out = canvas;
      if (t.mime === "image/jpeg") { out = document.createElement("canvas"); out.width = o.w; out.height = o.h; const ox = out.getContext("2d"); ox.fillStyle = "#fff"; ox.fillRect(0, 0, o.w, o.h); ox.drawImage(canvas, 0, 0); }
      const blob = await new Promise((r) => out.toBlob(r, t.mime, t.mime === "image/png" ? undefined : Number(quality.value) / 100));
      if (!blob || blob.type !== t.mime) throw new Error(`Your browser cannot save ${t.ext.toUpperCase()} files. Please try Chrome, Edge or Firefox.`);
      canvas.width = canvas.height = 1; if (out !== canvas) out.width = out.height = 1;
      const name = `${baseOf(file.name)}-${scale > 1 ? scale + "x-" : ""}sharp.${t.ext}`;
      result = { blob, name, url: URL.createObjectURL(blob), w: o.w, h: o.h };
      resultImg.src = result.url; resultImg.alt = "Sharpened picture";
      resultInfo.textContent = `${name} · ${o.w} × ${o.h} px · ${fmtBytes(blob.size)}`;
      resultsBox.classList.add("active");
      say("Done. Your picture is ready to download.", "success");
      resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) { say(e.message || "The picture could not be processed. Try a smaller picture or a smaller enlargement.", "error"); }
    progress(null); setBusy(false); drawPreview();
  }
  dlBtn.addEventListener("click", () => {
    if (!result) return;
    const a = document.createElement("a"); a.href = result.url; a.download = result.name; document.body.appendChild(a); a.click(); a.remove();
  });
  applyBtn.addEventListener("click", apply);
  clearBtn.addEventListener("click", () => { if (busy) return; img = null; file = null; clearResult(); panel.hidden = true; upload.classList.remove("compact"); selectBtn.textContent = "Select a Picture"; say(""); });
  againBtn.addEventListener("click", () => { if (!busy) window.scrollTo({ top: 0, behavior: "smooth" }); });
  fileInput.addEventListener("change", () => { const f = fileInput.files && fileInput.files[0]; load(f).then(() => { fileInput.value = ""; }); });
  selectBtn.addEventListener("click", () => fileInput.click());
  ["dragenter", "dragover"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove("dragover"); }));
  upload.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });
  document.addEventListener("paste", (e) => { const f = e.clipboardData && e.clipboardData.files && e.clipboardData.files[0]; if (f && /^image\//.test(f.type)) { e.preventDefault(); load(f); } });
  syncStrength();
})();
