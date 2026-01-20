import express from "express";
import crypto from "crypto";

const app = express();

/**
 * We want rawBody for signature verification
 */
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf.toString();
    },
  })
);

function verifySignature(rawBody, secret, signature) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return expected === signature;
}

app.post("/webhook", (req, res) => {
  const signature = req.headers["x-webhook-signature"];
  const secret = process.env.WEBHOOK_SECRET || "whsec_test_abc123";

  const ok = signature && verifySignature(req.rawBody, secret, signature);

  console.log("📩 Webhook received:", req.body);
  console.log("✅ Signature OK:", ok);

  if (!ok) return res.status(401).json({ error: "Invalid signature" });

  return res.json({ ok: true });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(4000, () => {
  console.log("✅ Webhook receiver running on port 4000");
});
