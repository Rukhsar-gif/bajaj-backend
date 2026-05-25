const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" })); // allow large base64 files

// ─────────────────────────────────────────
// 🔧 HELPER FUNCTIONS
// ─────────────────────────────────────────

// Check if a value is a number
function isNumber(val) {
  return !isNaN(val) && val.trim() !== "";
}

// Check if a value is a single alphabet
function isAlphabet(val) {
  return /^[a-zA-Z]$/.test(val);
}

// Check if a number is prime
function isPrime(n) {
  const num = parseInt(n);
  if (num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

// Get highest lowercase alphabet (closest to 'z')
function getHighestLowercase(alphabets) {
  const lowerOnly = alphabets.filter((a) => /^[a-z]$/.test(a));
  if (lowerOnly.length === 0) return [];
  const highest = lowerOnly.sort().reverse()[0];
  return [highest];
}

// Handle file from base64 string
function handleFile(file_b64) {
  if (!file_b64 || file_b64 === "") {
    return { file_valid: false, file_mime_type: null, file_size_kb: null };
  }

  try {
    // base64 string may have "data:image/png;base64,..." prefix — strip it
    const base64Data = file_b64.includes(",")
      ? file_b64.split(",")[1]
      : file_b64;

    const buffer = Buffer.from(base64Data, "base64");

    // Detect MIME type from file signature (magic bytes)
    let mimeType = "unknown";
    const bytes = buffer.slice(0, 4).toString("hex");

    if (bytes.startsWith("89504e47")) mimeType = "image/png";
    else if (bytes.startsWith("ffd8ff")) mimeType = "image/jpeg";
    else if (bytes.startsWith("25504446")) mimeType = "application/pdf";
    else if (bytes.startsWith("504b0304")) mimeType = "application/zip";
    else if (bytes.startsWith("47494638")) mimeType = "image/gif";

    const sizeKb = (buffer.length / 1024).toFixed(2);

    return {
      file_valid: true,
      file_mime_type: mimeType,
      file_size_kb: sizeKb,
    };
  } catch (err) {
    return { file_valid: false, file_mime_type: null, file_size_kb: null };
  }
}

// ─────────────────────────────────────────
// 🟢 GET /bfhl  — returns operation_code
// ─────────────────────────────────────────
app.get("/bfhl", (req, res) => {
  return res.status(200).json({ operation_code: 1 });
});

// ─────────────────────────────────────────
// 🟢 POST /bfhl — main logic
// ─────────────────────────────────────────
app.post("/bfhl", (req, res) => {
  try {
    const { data, file_b64 } = req.body;

    // Validate input
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        error: "Invalid input. 'data' must be an array.",
      });
    }

    // ── Separate numbers and alphabets ──
    const numbers = data.filter((item) => isNumber(item));
    const alphabets = data.filter((item) => isAlphabet(item));

    // ── Highest lowercase alphabet ──
    const highest_lowercase_alphabet = getHighestLowercase(alphabets);

    // ── Check if any prime number exists ──
    const is_prime_found = numbers.some((n) => isPrime(n));

    // ── Handle file ──
    const { file_valid, file_mime_type, file_size_kb } = handleFile(file_b64);

    // ── Build response ──
    // ⚠️ IMPORTANT: Replace these with YOUR actual details before submitting!
    const response = {
      is_success: true,
      user_id: "john_doe_17091999",      // 👈 Change: fullname_ddmmyyyy
      email: "john@college.edu",          // 👈 Change: your college email
      roll_number: "ABCD123",             // 👈 Change: your roll number
      numbers,
      alphabets,
      highest_lowercase_alphabet,
      is_prime_found,
      file_valid,
      ...(file_valid && { file_mime_type, file_size_kb }),
    };

    return res.status(200).json(response);
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      error: "Internal server error: " + err.message,
    });
  }
});

// ─────────────────────────────────────────
// 🚀 Start server
// ─────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
