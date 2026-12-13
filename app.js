const $ = (id) => document.getElementById(id);

const codes = {
  jv: "jv-ID",
  su: "su-ID",
  "id-x-betawi": "id-ID",
  min: "id-ID",
  ban: "id-ID",
  "ban-x-bali": "id-ID",
  mad: "id-ID",
  bbc: "id-ID",
  bug: "id-ID",
  ace: "id-ID",
  mak: "id-ID"
};

let rec = null;
let active = false;
let lastTranslation = "";

let items = [];
try {
  items = JSON.parse(localStorage.getItem("originVoiceHistory") || "[]");
} catch (e) {
  items = [];
}

const apiBase = "";

function renderHistory() {
  const h = $("history");
  h.innerHTML = "";

  if (!items.length) {
    h.textContent = "Belum ada riwayat.";
    return;
  }

  items.slice(0, 10).forEach((x) => {
    const d = document.createElement("div");
    d.className = "entry";

    const b = document.createElement("b");
    b.textContent = x.heard;

    const p = document.createElement("div");
    p.textContent = x.translation;

    d.append(b, p);
    h.append(d);
  });
}

function save(h, t) {
  items.unshift({ heard: h, translation: t });
  items = items.slice(0, 30);

  localStorage.setItem("originVoiceHistory", JSON.stringify(items));
  renderHistory();
}

async function translate(text) {
  const sourceLang = $("language").value;
  $("translated").textContent = "Sedang menerjemahkan…";

  try {
    const r = await fetch(`${apiBase}/api/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        source: sourceLang,
        target: "id"
      })
    });

    const raw = await r.text();
    let d = {};
    try {
      d = raw ? JSON.parse(raw) : {};
    } catch {
      throw new Error(`Respons server tidak valid (${r.status})`);
    }

    if (!r.ok) {
      throw new Error(d.error || "Layanan terjemahan belum tersedia");
    }

    lastTranslation = (d.translation || "").trim();
    if (!lastTranslation) {
      throw new Error("Hasil terjemahan kosong");
    }

    $("translated").textContent = lastTranslation;
    $("speak").disabled = false;
    save(text, lastTranslation);
  } catch (e) {
    $("translated").textContent =
      "Ucapan sudah tertangkap, tetapi layanan terjemahan belum tersedia.";

    lastTranslation = "";
    $("speak").disabled = true;
    $("notice").textContent = e.message;
  }
}

function setActive(v) {
  active = v;

  $("mic").classList.toggle("active", v);
  $("bars").classList.toggle("active", v);

  $("status").textContent = v ? "Mikrofon aktif" : "Siap mendengarkan";
  $("micLabel").textContent = v ? "Sedang mendengarkan…" : "Tekan untuk berbicara";
}

function getSpeechLang(selectedLang) {
  if (selectedLang === "auto") return "id-ID";
  return codes[selectedLang] || "id-ID";
}

function start() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SR) {
    $("notice").textContent =
      "Browser tidak mendukung pengenalan suara. Gunakan Chrome Android.";
    return;
  }

  rec = new SR();
  rec.lang = getSpeechLang($("language").value);
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    $("notice").textContent = "";
    setActive(true);
  };

  rec.onresult = (e) => {
    const text = e.results[0][0].transcript.trim();
    if (text) {
      $("heard").textContent = text;
      translate(text);
    }
  };

  rec.onerror = (e) => {
    $("notice").textContent = "Kesalahan pengenalan suara: " + e.error;
    setActive(false);
  };

  rec.onend = () => {
    setActive(false);
  };

  try {
    rec.start();
  } catch (e) {
    $("notice").textContent = e.message;
    setActive(false);
  }
}

$("mic").addEventListener("click", () => {
  if (active && rec) {
    try {
      rec.stop();
    } catch (e) {}
    setActive(false);
  } else {
    start();
  }
});

$("speak").onclick = () => {
  if (!lastTranslation || !window.speechSynthesis) return;

  speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(lastTranslation);
  u.lang = "id-ID";
  u.rate = 0.95;

  speechSynthesis.speak(u);
};

$("clear").onclick = () => {
  $("heard").textContent = "Ucapan yang dikenali akan muncul di sini…";
  $("translated").textContent = "Terjemahan akan muncul di sini.";
  lastTranslation = "";
  $("speak").disabled = true;
};

$("clearHistory").onclick = () => {
  items = [];
  localStorage.removeItem("originVoiceHistory");
  renderHistory();
};

$("language").onchange = () => {
  $("notice").textContent =
    "Bahasa dipilih: " +
    $("language").selectedOptions[0].text +
    ". Dukungan pengenalan suara bergantung pada browser.";
};

renderHistory();
