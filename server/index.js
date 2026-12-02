
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "1mb" }));

// Menampilkan file website dari folder utama
app.use(express.static(path.join(__dirname, "..")));

app.post("/api/translate", async (req, res) => {
  const { text, source = "jv", target = "id" } = req.body || {};

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Teks kosong." });
  }

  const url = process.env.TRANSLATION_API_URL;
  const key = process.env.TRANSLATION_API_KEY;

  if (!url) {
    return res.status(503).json({
      error: "Provider penerjemah belum dikonfigurasi."
    });
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(key ? { Authorization: "Bearer " + key } : {})
      },
      body: JSON.stringify({
        q: text,
        source,
        target,
        format: "text",
        ...(key ? { api_key: key } : {})
      })
    });

    if (!response.ok) {
      throw new Error("Provider HTTP " + response.status);
    }

    const data = await response.json();
    const translation =
      data.translatedText || data.translation || data.text;

    if (!translation) {
      throw new Error("Format respons provider tidak dikenali.");
    }

    res.json({ translation, source, target });
  } catch (error) {
    res.status(502).json({
      error: "Penerjemah gagal: " + error.message
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("ORIGIN TRANSLATE berjalan");
});
