const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const recentSubmissions = new Map();

app.post("/api/apply", async (req, res) => {
  if (!WEBHOOK_URL || !/^https:\/\/discord\.com\/api\/webhooks\//.test(WEBHOOK_URL)) {
    return res.status(500).json({ error: "Applications are not configured yet. Please try again later." });
  }

  const { minecraft, discord, experience, role, reason, website } = req.body || {};

  // Hidden honeypot field: real applicants should leave it blank.
  if (website) return res.json({ ok: true });

  const clean = (value, max) =>
    typeof value === "string" ? value.trim().replace(/[<>]/g, "").slice(0, max) : "";

  const mc = clean(minecraft, 32);
  const dc = clean(discord, 80);
  const exp = clean(experience, 500);
  const wantedRole = clean(role, 80);
  const why = clean(reason, 700);

  if (!mc || !dc || !exp || !wantedRole || !why) {
    return res.status(400).json({ error: "Please fill in every field." });
  }
  if (!/^[A-Za-z0-9_]{3,16}$/.test(mc)) {
    return res.status(400).json({ error: "Please enter a valid Minecraft Java username (3–16 letters, numbers or underscores)." });
  }

  // Basic per-IP cooldown to reduce spam. For larger deployments, use a shared rate limiter.
  const ip = req.ip;
  const now = Date.now();
  const last = recentSubmissions.get(ip) || 0;
  if (now - last < 60_000) {
    return res.status(429).json({ error: "Please wait a minute before submitting another application." });
  }
  recentSubmissions.set(ip, now);

  const payload = {
    username: "WINGS Applications",
    allowed_mentions: { parse: [] },
    embeds: [{
      title: "🪽 New WINGS Clan Application",
      color: 0x9b111e,
      fields: [
        { name: "Minecraft username", value: mc, inline: true },
        { name: "Discord username", value: dc, inline: true },
        { name: "Experience", value: exp },
        { name: "Preferred role", value: wantedRole, inline: true },
        { name: "Why do you want to join WINGS?", value: why }
      ],
      footer: { text: "WINGS • Fly together. Fight together." },
      timestamp: new Date().toISOString()
    }]
  };

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      console.error("Discord webhook returned", response.status);
      return res.status(502).json({ error: "Discord couldn't receive your application. Please try again later." });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error("Application delivery failed:", err.message);
    return res.status(502).json({ error: "Couldn't send your application. Please try again later." });
  }
});

app.listen(PORT, () => console.log(`WINGS website running on port ${PORT}`));