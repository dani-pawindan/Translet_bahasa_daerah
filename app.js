
function start() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SR) {
    $("notice").textContent =
      "Browser tidak mendukung pengenalan suara. Gunakan Chrome Android.";
    return;
  }

  rec = new SR();

  // Tes awal menggunakan Bahasa Indonesia
  rec.lang = "id-ID";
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
    if (e.error !== "aborted") {
      $("notice").textContent =
        "Kesalahan mikrofon: " + e.error;
    }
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
