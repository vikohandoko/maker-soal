// Kisi-kisi BMP (Buku Materi Pokok) Universitas Terbuka — semuanya dibaca LOKAL, tanpa AI.
// Struktur baku setiap modul UT:
//   Pendahuluan (tujuan/kompetensi) → Kegiatan Belajar 1..n, masing-masing berisi
//   materi → Latihan + Petunjuk Jawaban Latihan → Rangkuman → Tes Formatif (pilihan ganda) → Kunci Jawaban.
// Soal UAS UT disusun dari BMP, jadi bagian-bagian inilah "kisi-kisi" yang paling bisa dipegang.
const UT_VER = 4;
const UT_HDR = /\b([A-Z]{4}\d{4})\s*\/\s*MODUL\s*(\d{1,2})\b/i;

const utClean = (s) => s.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
const utOneLine = (s) => s.replace(/\s+/g, " ").trim();

// ---------- Memecah satu PDF BMP utuh menjadi modul-modul ----------
// Halaman ganjil memuat "FSIH4105/MODUL 3  3.21", halaman genap "3.22 Judul modul".
function utSplit(pages) {
  const kodeCount = {};
  let cur = 0;
  const modOf = pages.map((p) => {
    const text = p.text.replace(/\r/g, "");
    const head = text.slice(0, 160) + " " + text.slice(-160);
    // Sampul modul: "Modul FSIH4105 Edisi 1 02" / "FSIH4105 Modul Edisi 1 01" (urutan teks beda antar-pembaca PDF)
    const cover = text.slice(0, 200).match(/^\s*(?:Modul\s+)?[A-Z]{4}\d{4}\s+(?:Modul\s+)?Edisi\s*\d+\s+0?(\d{1,2})\b/i);
    if (cover) { cur = +cover[1]; return cur; }
    // Header dengan nomor halaman di depan: "1.3 FSIH4105/MODUL 2" → modul 1 (nomor halaman lebih bisa dipercaya)
    const pre = head.match(/(?:^|\s)(\d{1,2})\.\d{1,3}\s+([A-Z]{4}\d{4})\s*\/\s*MODUL\s*\d{1,2}\b/i);
    if (pre) { kodeCount[pre[2].toUpperCase()] = (kodeCount[pre[2].toUpperCase()] || 0) + 1; cur = +pre[1]; return cur; }
    const m = head.match(new RegExp(UT_HDR.source + "(?:\\s+(\\d{1,2})\\.\\d{1,3})?", "i"));
    if (m) {
      kodeCount[m[1].toUpperCase()] = (kodeCount[m[1].toUpperCase()] || 0) + 1;
      cur = +(m[3] || m[2]); // nomor halaman "1.3" lebih bisa dipercaya daripada "MODUL 2" (kadang salah ketik)
      return cur;
    }
    const n = head.match(/(?:^|\s)(\d{1,2})\.(\d{1,3})(?=\s)/);
    if (n && cur && (+n[1] === cur || +n[1] === cur + 1) && +n[2] < 200) cur = +n[1];
    return cur;
  });
  const kode = Object.entries(kodeCount).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mods = new Map();
  pages.forEach((p, i) => { if (modOf[i]) { if (!mods.has(modOf[i])) mods.set(modOf[i], []); mods.get(modOf[i]).push(p); } });
  const modules = [...mods.entries()].sort((a, b) => a[0] - b[0]).map(([n, ps]) => ({ n, pages: ps }));
  if (!kode || modules.length < 2) return null;
  return { kode, modules, front: pages.filter((_, i) => !modOf[i]) };
}

// Judul modul dari daftar isi / Tinjauan Mata Kuliah: "Modul 3 tentang kriminalisasi ..."
function utTitles(front) {
  const t = utOneLine(front.map((p) => p.text).join(" "));
  const out = {};
  for (const m of t.matchAll(/Modul\s*0?(\d{1,2})\s+tentang\s+(.{10,200}?)(?:,?\s*(?:yang\s+)?terdiri|\.\s)/gi)) out[+m[1]] ||= m[2].trim();
  // Cadangan: Daftar Isi "Modul 01 1.1 Ruang Lingkup Pengantar Ilmu Hukum Kegiatan Belajar 1 …"
  for (const m of t.matchAll(/Modul\s*0?(\d{1,2})\s+\1\.1\s+(.{5,160}?)\s+Kegiatan\s+Belajar/gi)) out[+m[1]] ||= m[2].replace(/\s+[ivxl]+$/i, "").trim(); // buang nomor halaman romawi
  return out;
}

// ---------- Mengurai isi satu modul ----------
// Buang header/footer halaman agar tidak masuk ke soal ("FSIH4105/MODUL 1 1.21", "1.22 Judul modul")
function utPageText(p) {
  // Judul bagian yang menempel di header ("6.84 Judul Modul Rangkuman") dipisah ke barisnya sendiri dulu
  const SEC = /\s((?:Rangkuman|Latihan|Pendahuluan|Petunjuk\s+Jawaban\s+Latihan|Tes\s+Formatif\s*\d|Kunci\s+Jawaban\s+Tes\s+Formatif\s*\d))\s*$/i;
  const lines = p.text.split("\n").flatMap((l, i, a) => {
    const m = (i < 2 || i > a.length - 3) && l.match(SEC);
    return m && (UT_HDR.test(l) || /^\s*\d{1,2}\.\d{1,3}\s/.test(l)) ? [l.slice(0, m.index), m[1]] : [l];
  });
  const junk =(l) => UT_HDR.test(l) && l.length < 120 || /^\s*\d{1,2}\.\d{1,3}\s+\S.{0,110}$/.test(l) && !/[.?!:]\s*$/.test(l) || /^\s*[ivxl]+\s*$/i.test(l);
  while (lines.length && junk(lines[0])) lines.shift();
  while (lines.length && junk(lines[lines.length - 1])) lines.pop();
  return lines.join("\n");
}

// Pecah teks bernomor "1) ... 2) ..." atau "1. ... 2. ..."
// Nomor dicari BERURUTAN (1, 2, 3, …) — bisa di awal baris maupun menyambung dalam satu paragraf.
function utNumbered(text) {
  const pos = [];
  let from = 0;
  for (let k = 1; k <= 60; k++) {
    const re = new RegExp(`(?:^|[\\s.!?:;])${k}\\s*\\)\\s`, "g");
    re.lastIndex = from;
    let m = re.exec(text);
    if (!m && k === 1) { const r2 = /(?:^|\n)\s*1\s*\.\s/g; r2.lastIndex = from; m = r2.exec(text); if (m) return utNumberedDot(text); }
    if (!m) break;
    const start = m.index + m[0].length - m[0].trimStart().length;
    pos.push({ k, i: start, end: m.index + m[0].length });
    from = m.index + m[0].length;
  }
  return pos.map((p, j) => ({ no: p.k, text: text.slice(p.end, j + 1 < pos.length ? pos[j + 1].i : undefined).trim() }));
}
// Gaya "1. … 2. …" (hanya di awal baris, agar angka desimal/pasal tidak ikut terpotong)
function utNumberedDot(text) {
  const parts = ("\n" + text).split(/\n\s*(?=\d{1,2}\s*\.\s)/);
  return parts.map((s) => s.trim()).filter((s) => /^\d{1,2}\s*\.\s/.test(s)).map((s) => ({ no: parseInt(s), text: s.replace(/^\d{1,2}\s*\.\s*/, "") }));
}

// Satu soal pilihan ganda: cari A. B. C. D. berurutan
function utMcq(text) {
  const t = text.replace(/\s+/g, " ");
  const pos = [];
  let from = 0;
  for (const L of "ABCD") {
    const re = new RegExp(`(?:^|\\s)${L}[.)]\\s`, "g");
    re.lastIndex = from;
    const m = re.exec(t);
    if (!m) return null;
    pos.push({ i: m.index, end: m.index + m[0].length });
    from = m.index + m[0].length;
  }
  const opsi = pos.map((p, k) => t.slice(p.end, k < 3 ? pos[k + 1].i : undefined).trim());
  const pertanyaan = t.slice(0, pos[0].i).trim();
  if (!pertanyaan || opsi.some((o) => !o)) return null;
  return { pertanyaan, opsi };
}

function utParse(pages) {
  // Teks bersambung + penanda halaman untuk menemukan lokasi tiap bagian
  let full = "";
  const marks = [];
  for (const p of pages) { marks.push({ at: full.length, label: p.label }); full += utPageText({ text: p.text.replace(/\r/g, "") }) + "\n"; }
  const labelAt = (i) => { let l = marks[0]?.label; for (const m of marks) { if (m.at > i) break; l = m.label; } return l; };
  const find = (re, from = 0) => { re.lastIndex = from; const m = re.exec(full); return m ? { i: m.index, end: m.index + m[0].length, m } : null; };

  const ut = { v: UT_VER, tujuan: "", kb: [] };

  // Capaian Pembelajaran (tujuan resmi modul), jika tidak ada: kalimat tujuan di Pendahuluan
  const pend = find(/(^|\n)\s*Pendahuluan\s*\n/gi);
  const kb1 = find(/Kegiatan\s*\n?\s*Belajar\s*\n?\s*1\b/gi, pend ? pend.end : 0);
  const cp = find(/Capaian\s+Pembelajaran(\s+Khusus)?/gi);
  if (cp && (!kb1 || cp.i < kb1.i)) {
    const end = pend && pend.i > cp.i ? pend.i : cp.end + 2000;
    // Halaman ini berdesain kolom; buang penomoran hiasan "01 02"
    ut.tujuan = utOneLine(full.slice(cp.end, end).replace(/(^|\s)0\d(?=\s)/g, " ")).replace(/\s+([;.,])/g, "$1").slice(0, 1500);
    ut.tujuanLabel = labelAt(cp.i);
  }
  if (pend && !ut.tujuan) {
    const body = utOneLine(full.slice(pend.end, kb1 && kb1.i > pend.end ? Math.min(kb1.i, pend.end + 6000) : pend.end + 3000));
    const sent = body.split(/(?<=[.!?])\s+/).filter((s) => /tujuan|mampu|diharapkan|kompetensi|dapat (menjelaskan|memahami|menganalisis|menguraikan)/i.test(s));
    ut.tujuan = (sent.length ? sent.join(" ") : body).slice(0, 1500);
    ut.tujuanLabel = labelAt(pend.i);
  }

  // Setiap Kegiatan Belajar ditandai oleh Rangkuman + Tes Formatif n
  const tfRe = /(^|\n)\s*Tes\s+Formatif\s*(\d)\s*\n(?=[\s\S]{0,200}?(Pilihlah|jawaban|1\s*[).]))/gi;
  let tf, prevEnd = kb1 ? kb1.i : 0;
  while ((tf = find(tfRe, prevEnd))) {
    const n = +tf.m[2];
    const segStart = prevEnd;
    const kb = { n, rangkuman: "", latihan: [], tes: [] };

    // Rangkuman (sebelum Tes Formatif)
    const rk = (() => { let r = null, x; const re = /(^|\n)\s*Rangkuman\s*\n/gi; re.lastIndex = segStart; while ((x = re.exec(full)) && x.index < tf.i) r = x; return r; })();
    if (rk) { kb.rangkuman = utClean(full.slice(rk.index + rk[0].length, tf.i)).slice(0, 4000); kb.rangkumanLabel = labelAt(rk.index); }

    // Latihan + Petunjuk Jawaban Latihan
    const lat = (() => { let r = null, x; const re = /(^|\n)\s*Latihan\s*(\n|(?=Untuk\s+memperdalam))/gi; re.lastIndex = segStart; while ((x = re.exec(full)) && x.index < (rk ? rk.index : tf.i)) r = x; return r; })();
    if (lat) {
      const pj = find(/Petunjuk\s+Jawaban\s+Latihan\s*/gi, lat.index);
      const latEnd = rk ? rk.index : tf.i;
      const qs = utNumbered(full.slice(lat.index + lat[0].length, pj && pj.i < latEnd ? pj.i : latEnd));
      const ps = pj && pj.i < latEnd ? utNumbered(full.slice(pj.end, latEnd)) : [];
      kb.latihan = qs.map((q) => ({ pertanyaan: utOneLine(q.text), petunjuk: utClean(ps.find((p) => p.no === q.no)?.text || ""), label: labelAt(lat.index) }));
    }

    // Soal Tes Formatif sampai "Cocokkanlah ..." / "Kunci Jawaban"
    const stop = find(/Cocokkanlah|Kunci\s+Jawaban\s+Tes\s+Formatif|(^|\n)\s*Tes\s+Formatif\s*\d\s*\n/gi, tf.end);
    const body = full.slice(tf.end, stop ? stop.i : tf.end + 8000).replace(/^[^\n]*Pilihlah[^\n]*\n/i, "");
    const qs = utNumbered(body);
    // Kunci jawaban resmi
    // (judul di awal baris — bukan kalimat "Cocokkanlah jawaban Anda dengan Kunci Jawaban Tes Formatif 1 ...")
    const key = find(new RegExp(`(^|\\n)\\s*Kunci\\s+Jawaban\\s+Tes\\s+Formatif\\s*${n}\\s*\\n`, "gi"), tf.end);
    // Kunci bisa berupa huruf saja ("1) A") atau huruf + pembahasan resmi ("1) A. Pertama-tama …")
    const keys = {}, expl = {};
    if (key) {
      const nxt = find(/(^|\n)\s*(Tes\s+Formatif\s*\d\s*\n|Kunci\s+Jawaban\s+Tes\s+Formatif\s*\d|Kegiatan\s*\n?\s*Belajar|Daftar\s+Pustaka|Glosarium|Rangkuman\s*\n|Latihan\s*\n)/gi, key.end);
      const sec = full.slice(key.end, nxt ? Math.min(nxt.i, key.end + 20000) : key.end + 20000);
      for (const p of utNumbered(sec)) {
        const m = p.text.match(/^([A-D])\b[.)]?\s*([\s\S]*)$/);
        if (m && !keys[p.no]) { keys[p.no] = m[1]; if (m[2].trim().length > 20) expl[p.no] = utOneLine(m[2]).slice(0, 1500); }
      }
      // Kunci tanpa pembahasan (hanya huruf): teks sesudah huruf terakhir adalah isi halaman berikutnya, bukan pembahasan
      if (Object.keys(expl).length < Object.keys(keys).length * 0.6) for (const k in expl) delete expl[k];
    }
    for (const q of qs) {
      const mc = utMcq(q.text);
      if (!mc || !keys[q.no]) continue;
      kb.tes.push({ no: q.no, ...mc, jawaban: keys[q.no], ...(expl[q.no] ? { pembahasan: expl[q.no] } : {}), label: labelAt(tf.i) });
    }
    ut.kb.push(kb);
    prevEnd = Math.max(tf.end, key ? key.end : 0, stop ? stop.end : 0);
  }
  ut.nTes = ut.kb.reduce((n, k) => n + k.tes.length, 0);
  ut.nLatihan = ut.kb.reduce((n, k) => n + k.latihan.length, 0);
  return ut.kb.length || ut.tujuan ? ut : null;
}

// Pastikan doc punya hasil urai terbaru (murah, lokal). Mengembalikan true jika berubah.
function utEnsure(doc) {
  if (doc.ut?.v === UT_VER || doc.utNone === UT_VER) return false;
  const ut = utParse(doc.pages || []);
  if (ut && (ut.nTes || ut.nLatihan || ut.kb.some((k) => k.rangkuman))) { doc.ut = ut; delete doc.utNone; }
  else { delete doc.ut; doc.utNone = UT_VER; }
  return true;
}

// Kisi-kisi untuk dokumen ini (kosong jika bukan modul UT). sub = potongan materi yang dikirim ke AI.
function kisiFor(doc) {
  if (!doc?.pages) return "";
  utEnsure(doc);
  return doc.ut ? utKisiText(doc.ut) : "";
}
const withKisi = (doc, sub) => ({ ...sub, kisi: kisiFor(doc) });

// ---------- Kisi-kisi untuk prompt AI ----------
function utKisiText(ut, max = 7000) {
  if (!ut) return "";
  const ex = ut.kb.flatMap((k) => k.tes).slice(0, 3);
  let s = `Ini modul Buku Materi Pokok (BMP) Universitas Terbuka. Soal ujian akhir (UAS) UT disusun dari isi modul, terutama yang mendukung TUJUAN modul dan poin-poin RANGKUMAN tiap Kegiatan Belajar. Gunakan kisi-kisi ini untuk menentukan bagian yang PALING PENTING: penjelasan, kartu, dan soal harus mencakup poin-poin ini lebih dulu (hanya poin yang memang dibahas di MATERI yang diberikan).\n`;
  if (ut.tujuan) s += `\nTUJUAN MODUL: ${ut.tujuan.slice(0, 800)}\n`;
  for (const k of ut.kb) {
    if (k.rangkuman) s += `\nRANGKUMAN KEGIATAN BELAJAR ${k.n}:\n${k.rangkuman.slice(0, 1500)}\n`;
    if (k.latihan.length) s += `LATIHAN (bentuk esai yang diharapkan) KB ${k.n}: ${k.latihan.map((l) => l.pertanyaan).join(" | ").slice(0, 500)}\n`;
  }
  if (ex.length) s += `\nCONTOH GAYA SOAL RESMI (Tes Formatif) — tiru GAYANYA, JANGAN salin isinya:\n${ex.map((q) => `- ${q.pertanyaan} A. ${q.opsi[0]} B. ${q.opsi[1]} C. ${q.opsi[2]} D. ${q.opsi[3]}`).join("\n").slice(0, 1200)}\n`;
  s += `\nGaya soal pilihan ganda UT: kalimat pertanyaan/pernyataan rumpang diakhiri "....", 4 opsi singkat, sebagian memakai bentuk "..., kecuali ....", banyak menanyakan definisi/istilah (termasuk istilah Latin/Belanda), pendapat ahli, teori/aliran, dan ketentuan pasal. JANGAN menyalin soal Tes Formatif atau Latihan yang ada di MATERI; buat soal BARU.`;
  return s.slice(0, max);
}

// Rapikan teks hasil baca PDF: sambung baris yang terpotong, pertahankan butir bernomor
function utPretty(t) {
  return t.split("\n").reduce((out, l) => {
    l = l.trim();
    if (!l) return out;
    if (!out || /^(\d{1,2}[.)]|[a-z][.)]|[•\-–*])\s/.test(l)) return out + (out ? "\n" : "") + l;
    return out + " " + l;
  }, "").replace(/^(\d{1,2})[.)]\s/gm, "$1. ").replace(/^([a-z])[.)]\s/gm, "   - ").replace(/^(\d{1,2})\. /gm, "\n$1. ").trim();
}

// ---------- Tab "Kisi-kisi UT" di halaman modul ----------
function tabKisi() {
  const d = state.doc, ut = d.ut;
  const { tes, esai } = utOriginalSoal(ut, d);
  const ref = (label) => label ? `<button class="ref" data-act="source" data-label="${esc(label)}">${esc(label)}</button>` : "";
  return `
    <section class="card">
      <h2>Kisi-kisi dari modul</h2>
      <p class="small">Soal UAS UT disusun dari Buku Materi Pokok. Bagian modul yang paling bisa dipegang: <b>Capaian Pembelajaran</b>, <b>Rangkuman</b> tiap Kegiatan Belajar, <b>Latihan</b>, dan <b>Tes Formatif</b>. Semua di bawah ini diambil langsung dari modul, tanpa AI.</p>
      <div class="stack-sm" style="margin-top:10px">
        <button class="btn primary block" data-act="utTes" ${tes.length ? "" : "disabled"}>Kerjakan Tes Formatif asli (${tes.length} soal · kunci resmi)</button>
        <button class="btn block" data-act="utEsai" ${esai.length ? "" : "disabled"}>Latihan esai modul (${esai.length} soal · petunjuk jawaban resmi)</button>
        <button class="btn block" data-act="utGen">Soal BARU gaya UAS dengan AI (20 soal, mengikuti kisi-kisi)</button>
      </div>
      <p class="small muted" style="margin-top:8px">Soal asli & latihan esai tidak memakai kuota. Soal baru AI meniru gaya Tes Formatif dan mengutamakan poin Capaian Pembelajaran & Rangkuman.</p>
    </section>
    ${ut.tujuan ? `<section class="card"><h3>Capaian pembelajaran modul</h3><p>${esc(ut.tujuan)}</p>${ref(ut.tujuanLabel)}</section>` : ""}
    ${ut.kb.map((k) => `<section class="card">
      <h3>Kegiatan Belajar ${k.n}</h3>
      ${k.rangkuman ? `<details open><summary><b>Rangkuman</b> — wajib dikuasai</summary><div class="prose" style="margin-top:8px">${md(utPretty(k.rangkuman))}</div>${ref(k.rangkumanLabel)}</details>` : ""}
      ${k.latihan.length ? `<details style="margin-top:10px"><summary><b>Latihan</b> (${k.latihan.length} soal esai)</summary>
        <ol style="margin-top:8px">${k.latihan.map((l) => `<li style="margin-bottom:8px">${esc(l.pertanyaan)}
          ${l.petunjuk ? `<details><summary class="small">Petunjuk jawaban resmi</summary><div class="prose small">${md(utPretty(l.petunjuk))}</div></details>` : ""}</li>`).join("")}</ol></details>` : ""}
      <p class="small muted" style="margin-top:10px">Tes Formatif ${k.n}: ${k.tes.length} soal pilihan ganda ${k.tes[0] ? ref(k.tes[0].label) : ""}</p>
    </section>`).join("")}`;
}

// Buka (atau buat) set soal asli di tab Soal
async function utOpenSet(kind) {
  const d = state.doc;
  const { tes, esai } = utOriginalSoal(d.ut, d);
  const list = kind === "tes" ? tes : esai;
  const label = kind === "tes" ? "Tes Formatif asli modul (kunci resmi)" : "Latihan esai modul (petunjuk resmi)";
  let q = d.quizzes.find((x) => x.asli === kind);
  if (!q) {
    q = { id: uid(), createdAt: Date.now(), asli: kind, opts: { jumlah: list.length, tingkat: "asli", jenis: [kind === "tes" ? "pilihan_ganda" : "esai"] }, soal: list, info: { lokal: true }, label, sumber: [] };
    d.quizzes.unshift(q);
    await save();
  }
  state.quizId = q.id; state.answers = {}; state.revealAll = false; state.local = null; state.tab = "soal";
  render();
}

Object.assign(actions, {
  utTes: () => utOpenSet("tes"),
  utEsai: () => utOpenSet("esai"),
  utGen: () => {
    const d = state.doc;
    makeQuiz(withKisi(d, { pages: samplePages(d.pages, CHUNK_CHARS, usedLabels(d)) }), {
      jumlah: 20, tingkat: "sedang", jenis: ["pilihan_ganda"], periksa: AI.settings.verify,
      fokus: "gaya soal UAS Universitas Terbuka (lihat KISI-KISI): utamakan poin Capaian Pembelajaran dan Rangkuman setiap Kegiatan Belajar, sebar ke semua Kegiatan Belajar",
    }, "Gaya UAS (kisi-kisi)", "Membuat soal gaya UAS…");
  },
});

// ---------- Tes Formatif & Latihan asli → set soal siap pakai (tanpa AI) ----------
function utOriginalSoal(ut, doc) {
  const tes = ut.kb.flatMap((k) => k.tes.map((q) => ({
    jenis: "pilihan_ganda", pertanyaan: q.pertanyaan.replace(/\.{3,}\s*$/, "....").trim(), opsi: [...q.opsi], jawaban: q.jawaban,
    pembahasan: q.pembahasan ? `**Pembahasan resmi modul:** ${q.pembahasan}` : `Kunci resmi Tes Formatif ${k.n} (Kegiatan Belajar ${k.n}) dari modul.`, kutipan: "",
    cek: { status: "ok", label: q.label }, asli: true, ...(doc ? { docId: doc.id, modul: modName(doc) } : {}),
  })));
  const esai = ut.kb.flatMap((k) => k.latihan.filter((l) => l.petunjuk).map((l) => ({
    jenis: "esai", pertanyaan: l.pertanyaan, opsi: [], jawaban: l.petunjuk,
    pembahasan: `Petunjuk jawaban resmi Latihan Kegiatan Belajar ${k.n}.`, kutipan: "",
    cek: { status: "ok", label: l.label }, asli: true,
  })));
  return { tes, esai };
}
