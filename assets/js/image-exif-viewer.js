/* WToolsBox Image EXIF Viewer.
   Reads photo metadata (EXIF, GPS, XMP, IPTC) in the browser and can save a clean copy.
   Nothing is uploaded. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_MB = 100;

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn");
  const report = $("report"), privBox = $("priv"), privHead = $("priv-head"), privList = $("priv-list");
  const summary = $("summary"), groupsEl = $("groups"), fileLine = $("file-line");
  const cleanBtn = $("clean-btn"), copyBtn = $("copy-btn"), againBtn = $("again-btn");
  const statusBox = $("status"), statusText = $("status-text");

  let current = null; // { file, bytes, info, text }

  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baseOf = (n) => String(n || "photo").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 80) || "photo";
  function say(text, kind) {
    statusBox.classList.remove("error", "success");
    if (kind) statusBox.classList.add(kind);
    statusText.textContent = text || "";
  }

  /* ---------- tag names and number formats ---------- */
  const NAMES = {
    0x010E: "Picture description", 0x010F: "Camera make", 0x0110: "Camera model", 0x0112: "Orientation", 0x011A: "X resolution", 0x011B: "Y resolution",
    0x0128: "Resolution unit", 0x0131: "Software", 0x0132: "Date and time", 0x013B: "Artist", 0x8298: "Copyright",
    0x829A: "Exposure time", 0x829D: "Aperture (F-number)", 0x8822: "Exposure program", 0x8827: "ISO", 0x9000: "Exif version", 0x9003: "Date taken",
    0x9004: "Date digitised", 0x9010: "Time zone (date and time)", 0x9011: "Time zone (date taken)", 0x9204: "Exposure compensation", 0x9207: "Metering mode",
    0x9209: "Flash", 0x920A: "Focal length", 0x927C: "Maker note", 0x9286: "User comment", 0xA001: "Colour space", 0xA002: "Picture width",
    0xA003: "Picture height", 0xA402: "Exposure mode", 0xA403: "White balance", 0xA405: "Focal length (35 mm)", 0xA406: "Scene type",
    0xA430: "Camera owner name", 0xA431: "Camera serial number", 0xA432: "Lens specification", 0xA433: "Lens make", 0xA434: "Lens model", 0xA435: "Lens serial number"
  };
  const GROUP_OF = {
    "Camera": [0x010F, 0x0110, 0xA433, 0xA434, 0xA432, 0xA431, 0xA435, 0xA430],
    "Shooting settings": [0x829A, 0x829D, 0x8822, 0x8827, 0x9204, 0x9207, 0x9209, 0x920A, 0xA405, 0xA402, 0xA403, 0xA406],
    "Date and time": [0x0132, 0x9003, 0x9004, 0x9010, 0x9011],
    "Picture": [0x0112, 0x011A, 0x011B, 0x0128, 0xA001, 0xA002, 0xA003, 0x9000],
    "Author and software": [0x0131, 0x013B, 0x8298, 0x010E, 0x9286]
  };
  const ENUM = {
    0x0112: { 1: "Normal", 2: "Mirrored", 3: "Rotated 180°", 4: "Flipped vertically", 5: "Mirrored, rotated 90° left", 6: "Rotated 90° right", 7: "Mirrored, rotated 90° right", 8: "Rotated 90° left" },
    0x0128: { 1: "None", 2: "Inches", 3: "Centimetres" },
    0x8822: { 0: "Not defined", 1: "Manual", 2: "Normal program", 3: "Aperture priority", 4: "Shutter priority", 5: "Creative", 6: "Action", 7: "Portrait", 8: "Landscape" },
    0x9207: { 0: "Unknown", 1: "Average", 2: "Centre weighted", 3: "Spot", 4: "Multi-spot", 5: "Pattern", 6: "Partial", 255: "Other" },
    0xA001: { 1: "sRGB", 65535: "Not calibrated" },
    0xA402: { 0: "Auto", 1: "Manual", 2: "Auto bracket" },
    0xA403: { 0: "Auto", 1: "Manual" },
    0xA406: { 0: "Standard", 1: "Landscape", 2: "Portrait", 3: "Night" }
  };
  const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

  /* ---------- TIFF / EXIF reader ---------- */
  function parseTiff(b, base) {
    if (base + 8 > b.length) return null;
    const le = b[base] === 0x49 && b[base + 1] === 0x49;
    if (!le && !(b[base] === 0x4d && b[base + 1] === 0x4d)) return null;
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const u16 = (o) => dv.getUint16(base + o, le), u32 = (o) => dv.getUint32(base + o, le), i32 = (o) => dv.getInt32(base + o, le);
    if (u16(2) !== 42) return null;
    const limit = b.length - base;
    function value(type, count, off) {
      const sz = (TYPE_SIZE[type] || 1) * count;
      if (!sz || off < 0 || off + sz > limit || count > 100000) return null;
      const out = [];
      if (type === 2) { let s = ""; for (let i = 0; i < count; i++) { const c = b[base + off + i]; if (c === 0) break; s += String.fromCharCode(c); } return s.trim(); }
      if (type === 1 || type === 7 || type === 6) { for (let i = 0; i < count; i++) out.push(b[base + off + i]); }
      else if (type === 3) { for (let i = 0; i < count; i++) out.push(u16(off + i * 2)); }
      else if (type === 8) { for (let i = 0; i < count; i++) out.push(dv.getInt16(base + off + i * 2, le)); }
      else if (type === 4) { for (let i = 0; i < count; i++) out.push(u32(off + i * 4)); }
      else if (type === 9) { for (let i = 0; i < count; i++) out.push(i32(off + i * 4)); }
      else if (type === 5) { for (let i = 0; i < count; i++) out.push({ n: u32(off + i * 8), d: u32(off + i * 8 + 4) }); }
      else if (type === 10) { for (let i = 0; i < count; i++) out.push({ n: i32(off + i * 8), d: i32(off + i * 8 + 4) }); }
      else return null;
      return out;
    }
    function ifd(off) {
      const res = { tags: {}, next: 0 };
      if (off <= 0 || off + 2 > limit) return res;
      const n = u16(off);
      for (let k = 0; k < n && k < 400; k++) {
        const e = off + 2 + k * 12;
        if (e + 12 > limit) break;
        const tag = u16(e), type = u16(e + 2), count = u32(e + 4);
        const sz = (TYPE_SIZE[type] || 1) * count;
        const v = value(type, count, sz <= 4 ? e + 8 : u32(e + 8));
        res.tags[tag] = { type, count, v, raw: sz <= 4 ? e + 8 : u32(e + 8) };
      }
      if (off + 2 + n * 12 + 4 <= limit) res.next = u32(off + 2 + n * 12);
      return res;
    }
    const ifd0 = ifd(u32(4));
    const out = { ifd0: ifd0.tags, exif: {}, gps: {}, hasThumb: ifd0.next > 0 };
    if (ifd0.tags[0x8769] && ifd0.tags[0x8769].v) out.exif = ifd(ifd0.tags[0x8769].v[0]).tags;
    if (ifd0.tags[0x8825] && ifd0.tags[0x8825].v) out.gps = ifd(ifd0.tags[0x8825].v[0]).tags;
    return out;
  }
  const num = (r) => (r && typeof r === "object") ? (r.d ? r.n / r.d : 0) : Number(r);
  const first = (t) => !t || !t.v ? undefined : (Array.isArray(t.v) ? t.v[0] : t.v);

  function fmtValue(tag, t) {
    let v = t.v;
    if (v == null) return "";
    if (typeof v === "string") return (tag === 0x0132 || tag === 0x9003 || tag === 0x9004) ? v.replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3") : v;
    if (ENUM[tag] && ENUM[tag][v[0]] != null && v.length === 1) return ENUM[tag][v[0]];
    if (tag === 0x829A) { const x = num(v[0]); return x >= 1 ? x + " s" : x > 0 ? "1/" + Math.round(1 / x) + " s" : "0 s"; }
    if (tag === 0x829D) return "f/" + (+num(v[0]).toFixed(1));
    if (tag === 0x920A) return +num(v[0]).toFixed(1) + " mm";
    if (tag === 0xA405) return v[0] + " mm";
    if (tag === 0x9204) return (num(v[0]) > 0 ? "+" : "") + +num(v[0]).toFixed(2) + " EV";
    if (tag === 0x8827) return String(v[0]);
    if (tag === 0x9209) return (v[0] & 1) ? "Flash fired" : "Flash did not fire";
    if (tag === 0x9000) return String.fromCharCode.apply(null, v).replace(/^0*(\d)(\d)(\d*)$/, "$1.$2$3");
    if (tag === 0x927C) return "Present (" + t.count + " bytes, camera-specific data)";
    if (tag === 0x9286) { const s = String.fromCharCode.apply(null, v.slice(8)).replace(/\0/g, "").trim(); return s || "Present"; }
    if (tag === 0xA432) { const a = v.map((x) => +num(x).toFixed(1)); return a.length === 4 ? `${a[0]}-${a[1]} mm, f/${a[2]}-${a[3]}` : a.join(", "); }
    if (tag === 0x011A || tag === 0x011B) return +num(v[0]).toFixed(2) + "";
    if (v.length && typeof v[0] === "object") return v.map((x) => +num(x).toFixed(4)).join(", ");
    return v.join(", ");
  }
  const dmsOf = (arr) => arr && arr.length === 3 ? arr.map(num) : null;
  function toDecimal(dms, ref) { if (!dms) return null; let d = dms[0] + dms[1] / 60 + dms[2] / 3600; if (ref === "S" || ref === "W") d = -d; return d; }
  const dmsText = (dms, ref) => dms ? `${Math.round(dms[0])}° ${Math.round(dms[1])}′ ${+dms[2].toFixed(2)}″ ${ref || ""}`.trim() : "";

  /* ---------- containers ---------- */
  const ascii = (b, o, n) => { let s = ""; for (let i = 0; i < n && o + i < b.length; i++) s += String.fromCharCode(b[o + i]); return s; };
  function readFile(b) {
    const info = { format: "unknown", tiff: null, xmp: false, iptc: false, icc: false, comment: false, texts: [], orientation: 1, width: 0, height: 0 };
    if (b[0] === 0xff && b[1] === 0xd8) {
      info.format = "jpeg";
      let p = 2;
      while (p + 4 < b.length) {
        if (b[p] !== 0xff) { p++; continue; }
        const m = b[p + 1];
        if (m === 0xff) { p++; continue; }
        if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { p += 2; continue; }
        if (m === 0xd9 || m === 0xda) break;
        const len = (b[p + 2] << 8) | b[p + 3];
        if (m === 0xe1) {
          if (ascii(b, p + 4, 6) === "Exif\0\0") { if (!info.tiff) info.tiff = parseTiff(b, p + 10); }
          else if (ascii(b, p + 4, 28).indexOf("http://ns.adobe.com/xap/1.0/") === 0) info.xmp = true;
        } else if (m === 0xed && ascii(b, p + 4, 13) === "Photoshop 3.0") info.iptc = true;
        else if (m === 0xe2 && ascii(b, p + 4, 11) === "ICC_PROFILE") info.icc = true;
        else if (m === 0xfe) info.comment = true;
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { info.height = (b[p + 5] << 8) | b[p + 6]; info.width = (b[p + 7] << 8) | b[p + 8]; }
        p += 2 + len;
      }
    } else if (b[0] === 0x89 && ascii(b, 1, 3) === "PNG") {
      info.format = "png";
      let p = 8;
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      while (p + 12 <= b.length) {
        const len = dv.getUint32(p), type = ascii(b, p + 4, 4);
        if (type === "IHDR") { info.width = dv.getUint32(p + 8); info.height = dv.getUint32(p + 12); }
        if (type === "eXIf" && !info.tiff) info.tiff = parseTiff(b.subarray(p + 8, p + 8 + len), 0);
        if (type === "iCCP") info.icc = true;
        if (type === "tEXt" || type === "iTXt") {
          const s = ascii(b, p + 8, Math.min(len, 400)), key = s.split("\0")[0];
          if (/^XML:com\.adobe\.xmp/.test(key)) info.xmp = true; else if (key) info.texts.push([key, s.slice(key.length + 1).replace(/\0/g, " ").trim().slice(0, 160)]);
        }
        if (type === "IEND") break;
        p += 12 + len;
      }
    } else if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") {
      info.format = "webp";
      let p = 12;
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      while (p + 8 <= b.length) {
        const type = ascii(b, p, 4), len = dv.getUint32(p + 4, true);
        if (type === "EXIF" && !info.tiff) { const o = ascii(b, p + 8, 6) === "Exif\0\0" ? p + 14 : p + 8; info.tiff = parseTiff(b, o); }
        if (type === "XMP ") info.xmp = true;
        if (type === "ICCP") info.icc = true;
        p += 8 + len + (len % 2);
      }
    } else if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a) || (b[0] === 0x4d && b[1] === 0x4d && b[3] === 0x2a)) {
      info.format = "tiff"; info.tiff = parseTiff(b, 0);
    } else if (ascii(b, 4, 4) === "ftyp") info.format = "heif";
    const o = info.tiff && info.tiff.ifd0[0x0112] ? first(info.tiff.ifd0[0x0112]) : 1;
    info.orientation = o || 1;
    return info;
  }

  /* ---------- turn the tags into groups ---------- */
  function buildGroups(file, info, dims) {
    const groups = [];
    const fileRows = [["File name", file.name], ["File size", fmtBytes(file.size)], ["File type", info.format === "jpeg" ? "JPEG" : info.format === "png" ? "PNG" : info.format === "webp" ? "WebP" : info.format === "tiff" ? "TIFF" : file.type || "Unknown"]];
    if (dims.w) fileRows.push(["Pixel size", dims.w + " × " + dims.h + " px"]);
    groups.push({ title: "File", rows: fileRows });
    const t = info.tiff, flags = { gps: false, serial: false, owner: false, thumb: false, maker: false };
    let lat = null, lon = null;
    if (t) {
      const all = Object.assign({}, t.ifd0, t.exif);
      Object.keys(GROUP_OF).forEach((title) => {
        const rows = [];
        GROUP_OF[title].forEach((tag) => { if (all[tag] && all[tag].v != null) { const val = fmtValue(tag, all[tag]); if (val !== "") rows.push([NAMES[tag] || "Tag " + tag, val]); } });
        if (rows.length) groups.push({ title, rows });
      });
      flags.serial = !!(t.exif[0xA431] && t.exif[0xA431].v) || !!(t.exif[0xA435] && t.exif[0xA435].v);
      flags.owner = !!(t.exif[0xA430] && t.exif[0xA430].v);
      flags.maker = !!t.exif[0x927C];
      flags.thumb = !!t.hasThumb;
      const g = t.gps;
      if (g && Object.keys(g).length) {
        const latD = dmsOf(g[2] && g[2].v), lonD = dmsOf(g[4] && g[4].v);
        lat = toDecimal(latD, first(g[1])); lon = toDecimal(lonD, first(g[3]));
        const rows = [];
        if (lat != null && lon != null && isFinite(lat) && isFinite(lon)) {
          flags.gps = true;
          rows.push(["Latitude", dmsText(latD, first(g[1])) + "  (" + lat.toFixed(6) + ")"], ["Longitude", dmsText(lonD, first(g[3])) + "  (" + lon.toFixed(6) + ")"]);
        }
        if (g[6] && g[6].v) rows.push(["Altitude", +num(g[6].v[0]).toFixed(1) + " m " + (first(g[5]) === 1 ? "below sea level" : "above sea level")]);
        if (g[7] && g[7].v && g[7].v.length === 3) rows.push(["GPS time (UTC)", g[7].v.map((x) => String(Math.round(num(x))).padStart(2, "0")).join(":")]);
        if (g[29] && g[29].v) rows.push(["GPS date", g[29].v]);
        if (g[13] && g[13].v) rows.push(["Speed", +num(g[13].v[0]).toFixed(1) + " " + ({ K: "km/h", M: "mph", N: "knots" }[first(g[12])] || "")]);
        if (g[17] && g[17].v) rows.push(["Direction", +num(g[17].v[0]).toFixed(0) + "°"]);
        if (rows.length) groups.push({ title: "Location (GPS)", rows, gps: true });
      }
    }
    const other = [];
    if (info.xmp) other.push(["XMP data", "Found (editing history or descriptive text)"]);
    if (info.iptc) other.push(["IPTC data", "Found (captions, keywords or credits)"]);
    if (info.icc) other.push(["Colour profile", "Found (only describes colours)"]);
    if (info.comment) other.push(["JPEG comment", "Found"]);
    if (flags.maker) other.push(["Maker note", "Found (camera-specific data that this tool does not decode)"]);
    if (flags.thumb) other.push(["Embedded thumbnail", "Found (a small copy of the picture)"]);
    info.texts.slice(0, 12).forEach(([k, v]) => other.push([k, v || "(empty)"]));
    if (other.length) groups.push({ title: "Other metadata found", rows: other });
    return { groups, flags, lat, lon };
  }

  function privacyOf(flags, info, hasTags) {
    const items = [];
    if (flags.gps) items.push("The exact location where the photo was taken (GPS)");
    if (flags.serial) items.push("A serial number of your camera or lens");
    if (flags.owner) items.push("The name of the camera owner");
    const has = (tag) => info.tiff && ((info.tiff.ifd0[tag] && info.tiff.ifd0[tag].v) || (info.tiff.exif[tag] && info.tiff.exif[tag].v));
    if (has(0x010F) || has(0x0110)) items.push("Your phone or camera model");
    if (has(0x9003) || has(0x0132)) items.push("The date and time the photo was taken");
    if (has(0x0131)) items.push("The software that saved the picture");
    if (has(0x013B) || has(0x8298)) items.push("An author or copyright name");
    if (info.xmp || info.iptc) items.push("Extra descriptive data (XMP or IPTC)");
    if (flags.thumb) items.push("A small embedded copy of the picture");
    let level = "clean";
    if (items.length) level = "notice";
    if (flags.gps || flags.serial || flags.owner) level = "warning";
    return { level, items };
  }

  /* ---------- show the report ---------- */
  function mapLinks(lat, lon) {
    const la = lat.toFixed(6), lo = lon.toFixed(6);
    return `<a class="button secondary small" href="https://www.google.com/maps?q=${la},${lo}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a> <a class="button secondary small" href="https://www.openstreetmap.org/?mlat=${la}&amp;mlon=${lo}#map=16/${la}/${lo}" target="_blank" rel="noopener noreferrer">Open in OpenStreetMap</a>`;
  }
  function render(file, info, dims) {
    const { groups, flags, lat, lon } = buildGroups(file, info, dims);
    const pv = privacyOf(flags, info);
    privBox.hidden = false;
    privHead.className = "status " + (pv.level === "warning" ? "error" : pv.level === "clean" ? "success" : "");
    privHead.textContent = pv.level === "warning" ? "Warning: this photo contains private details" : pv.level === "notice" ? "Notice: this photo carries some details about you or your device" : "Clean: no personal metadata was found";
    privList.innerHTML = pv.items.length ? "<p>This file shows:</p><ul>" + pv.items.map((i) => `<li>${esc(i)}</li>`).join("") + "</ul>" : "<p>No EXIF, GPS, XMP or IPTC details were found. Many apps and websites remove this data when a picture is saved or shared.</p>";
    // summary cards
    const get = (title, label) => { const g = groups.find((x) => x.title === title); const r = g && g.rows.find((x) => x[0] === label); return r ? r[1] : ""; };
    const cam = [get("Camera", "Camera make"), get("Camera", "Camera model")].filter(Boolean).join(" ");
    const cards = [
      ["Camera", cam || "Not found"],
      ["Taken", get("Date and time", "Date taken") || get("Date and time", "Date and time") || "Not found"],
      ["Settings", [get("Shooting settings", "Exposure time"), get("Shooting settings", "Aperture (F-number)"), get("Shooting settings", "ISO") && "ISO " + get("Shooting settings", "ISO")].filter(Boolean).join(" · ") || "Not found"],
      ["Location", flags.gps ? lat.toFixed(5) + ", " + lon.toFixed(5) : "No GPS found"],
      ["Pixels", dims.w ? dims.w + " × " + dims.h : "Unknown"]
    ];
    summary.innerHTML = cards.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
    // groups
    groupsEl.innerHTML = groups.map((g) => `<h3>${esc(g.title)}</h3><div class="table-scroll"><table class="data-table"><tbody>${g.rows.map(([k, v]) => `<tr><th scope="row" style="width:38%">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div>${g.gps && lat != null ? `<p class="row">${mapLinks(lat, lon)}</p><p class="hint">The map buttons open another website. Only click them if you are happy to share these coordinates with that site.</p>` : ""}`).join("");
    if (!info.tiff && info.format !== "unknown" && !info.xmp && !info.iptc) groupsEl.innerHTML += `<p class="hint">No EXIF tags were found in this ${esc(info.format.toUpperCase())} file.</p>`;
    if (info.format === "heif") groupsEl.innerHTML += `<p class="hint">HEIC and HEIF photos cannot be read here. On an iPhone, share the photo as a JPG and try again.</p>`;
    current.text = groups.map((g) => g.title.toUpperCase() + "\n" + g.rows.map(([k, v]) => `${k}: ${v}`).join("\n")).join("\n\n");
    fileLine.textContent = `${file.name} · ${fmtBytes(file.size)}`;
    report.hidden = false;
    upload.hidden = true;
    cleanBtn.textContent = "Remove all metadata and save a clean copy";
  }

  /* ---------- open a file ---------- */
  function loadImage(file) {
    return new Promise((res) => {
      const u = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(u); res({ w: img.naturalWidth, h: img.naturalHeight }); };
      img.onerror = () => { URL.revokeObjectURL(u); res({ w: 0, h: 0 }); };
      img.src = u;
    });
  }
  async function open(file) {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|tiff?|heic|heif|avif)$/i.test(file.name)) { say("Please choose a photo, for example a JPG, PNG or WebP file.", "error"); return; }
    if (file.size > MAX_MB * 1048576) { say(`That file is larger than ${MAX_MB} MB. Please choose a smaller photo.`, "error"); return; }
    say("Reading the photo...");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = readFile(bytes);
      const dims = (await loadImage(file));
      if (!dims.w && info.width) { dims.w = info.width; dims.h = info.height; }
      current = { file, bytes, info, dims, text: "" };
      render(file, info, dims);
      say("");
      report.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      say("This file could not be read. It may be damaged or not a photo.", "error");
    }
  }

  /* ---------- clean copy ---------- */
  function stripJpeg(b) {
    const out = [b.subarray(0, 2)];
    let p = 2;
    while (p + 2 <= b.length) {
      if (b[p] !== 0xff) break;
      const m = b[p + 1];
      if (m === 0xff) { p++; continue; }
      if (m === 0xd9) break; // end of picture: anything after it is left out
      if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { out.push(b.subarray(p, p + 2)); p += 2; continue; }
      const len = (b[p + 2] << 8) | b[p + 3];
      // keep only JFIF (E0), colour profile (E2 ICC) and Adobe colour info (EE) among app blocks
      const drop = m === 0xfe || (m >= 0xe1 && m <= 0xef && m !== 0xee && !(m === 0xe2 && ascii(b, p + 4, 11) === "ICC_PROFILE"));
      let end = p + 2 + len;
      if (!drop) out.push(b.subarray(p, end));
      if (m === 0xda) { // copy the compressed picture data up to the next real marker
        let q = end;
        while (q + 1 < b.length && !(b[q] === 0xff && b[q + 1] !== 0x00 && b[q + 1] !== 0xff && !(b[q + 1] >= 0xd0 && b[q + 1] <= 0xd7))) q++;
        if (q + 1 >= b.length) q = b.length;
        out.push(b.subarray(end, q)); end = q;
      }
      p = end;
    }
    out.push(new Uint8Array([0xff, 0xd9]));
    let total = 0; out.forEach((x) => total += x.length);
    const res = new Uint8Array(total); let o = 0; out.forEach((x) => { res.set(x, o); o += x.length; });
    return res;
  }
  async function viaCanvas(file, mime, q) {
    const u = URL.createObjectURL(file), img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = u; });
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext("2d");
    if (mime === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(img, 0, 0);
    URL.revokeObjectURL(u);
    const blob = await new Promise((r) => c.toBlob(r, mime, q));
    c.width = c.height = 1;
    if (!blob || blob.type !== mime) throw new Error("This browser could not save that format.");
    return blob;
  }
  async function makeClean() {
    const { file, bytes, info } = current;
    let blob, ext, lossless = false;
    if (info.format === "jpeg" && info.orientation <= 1) { blob = new Blob([stripJpeg(bytes)], { type: "image/jpeg" }); ext = "jpg"; lossless = true; }
    else if (info.format === "jpeg") { blob = await viaCanvas(file, "image/jpeg", 0.95); ext = "jpg"; }
    else if (info.format === "webp") { blob = await viaCanvas(file, "image/webp", 0.95); ext = "webp"; }
    else { blob = await viaCanvas(file, "image/png"); ext = "png"; }
    return { blob, ext, lossless };
  }
  cleanBtn.addEventListener("click", async () => {
    if (!current) return;
    cleanBtn.disabled = true; say("Removing the metadata...");
    try {
      const { blob, ext, lossless } = await makeClean();
      const check = readFile(new Uint8Array(await blob.arrayBuffer()));
      const left = check.tiff && (Object.keys(check.tiff.gps).length || Object.keys(check.tiff.exif).length || Object.keys(check.tiff.ifd0).length > 1);
      const u = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = u; a.download = baseOf(current.file.name) + "-clean." + ext; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000);
      say((left || check.xmp || check.iptc ? "A clean copy was saved, but some data may remain. " : "Done. The clean copy has no EXIF, GPS, XMP or IPTC data. ") + (lossless ? "The picture itself was not changed." : "The picture was saved again, so it may differ very slightly."), left || check.xmp || check.iptc ? "error" : "success");
    } catch (e) { say(e.message || "The clean copy could not be created.", "error"); }
    cleanBtn.disabled = false;
  });
  copyBtn.addEventListener("click", () => {
    if (!current) return;
    const done = () => say("Details copied to the clipboard.", "success");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(current.text).then(done, () => say("Copy failed. Select the text and copy it yourself.", "error"));
    else { const t = document.createElement("textarea"); t.value = current.text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { say("Copy failed.", "error"); } t.remove(); }
  });
  againBtn.addEventListener("click", () => { current = null; report.hidden = true; upload.hidden = false; say(""); window.scrollTo({ top: 0, behavior: "smooth" }); });

  fileInput.addEventListener("change", () => { const f = fileInput.files && fileInput.files[0]; open(f).then(() => { fileInput.value = ""; }); });
  selectBtn.addEventListener("click", () => fileInput.click());
  ["dragenter", "dragover"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove("dragover"); }));
  upload.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); });
  document.addEventListener("paste", (e) => { const f = e.clipboardData && e.clipboardData.files && e.clipboardData.files[0]; if (f && /^image\//.test(f.type)) { e.preventDefault(); open(f); } });
})();
