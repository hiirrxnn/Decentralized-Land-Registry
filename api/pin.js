// Vercel serverless function: forwards file uploads to Pinata so the
// Pinata API key and secret stay on the server instead of in the browser.
// Set PINATA_API_KEY and PINATA_API_SECRET in the Vercel project settings.
const PINATA_URL = "https://api.pinata.cloud/pinning/pinFileToIPFS";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { PINATA_API_KEY, PINATA_API_SECRET } = process.env;
  if (!PINATA_API_KEY || !PINATA_API_SECRET) {
    return res.status(500).json({ error: "Pinata credentials are not configured" });
  }
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const upstream = await fetch(PINATA_URL, {
      method: "POST",
      headers: {
        "content-type": req.headers["content-type"],
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_API_SECRET,
      },
      body: Buffer.concat(chunks),
    });
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader("content-type", upstream.headers.get("content-type") || "application/json");
    return res.send(text);
  } catch (err) {
    console.error("Pinata upload failed:", err);
    return res.status(502).json({ error: "Upload to Pinata failed" });
  }
};

module.exports.config = { api: { bodyParser: false } };
