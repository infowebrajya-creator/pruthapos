import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Security & CORS Headers
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // REST API: SYSTEM HEALTH MONITORING
  app.get("/api/health", async (req, res) => {
    try {
      let supabaseStatus: "HEALTHY" | "DEGRADED" | "UNCONFIGURED" = "UNCONFIGURED";
      const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
      const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";

      if (supabaseUrl && supabaseKey) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2000);
          const sbRes = await fetch(`${supabaseUrl}/rest/v1/`, {
            headers: { apikey: supabaseKey },
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          supabaseStatus = sbRes.ok || sbRes.status === 404 || sbRes.status === 200 || sbRes.status === 401 ? "HEALTHY" : "DEGRADED";
        } catch {
          supabaseStatus = "DEGRADED";
        }
      }

      return res.json({
        status: supabaseStatus === "DEGRADED" ? "DEGRADED" : "HEALTHY",
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        environment: process.env.NODE_ENV || "production",
        services: {
          api: "HEALTHY",
          supabase: supabaseStatus
        }
      });
    } catch {
      return res.status(503).json({
        status: "FAILED",
        timestamp: new Date().toISOString(),
        error: "Critical failure during health evaluation"
      });
    }
  });

  // Windows Installer Download Service & Redirect
  app.get(["/download/windows", "/api/download/windows", "/download"], (req, res) => {
    const localInstaller = path.join(process.cwd(), "public", "installer", "WEBRAJYA-POS-Setup.exe");
    const distInstaller = path.join(process.cwd(), "dist_electron", "WEBRAJYA-POS-Setup.exe");
    if (fs.existsSync(localInstaller)) {
      return res.download(localInstaller, "WEBRAJYA-POS-Setup.exe");
    }
    if (fs.existsSync(distInstaller)) {
      return res.download(distInstaller, "WEBRAJYA-POS-Setup.exe");
    }
    return res.redirect("https://github.com/infowebrajya-creator/xingswebrajyapos1/releases/latest/download/WEBRAJYA-POS-Setup.exe");
  });

  // -------------------------------------------------------------------
  // 0%-FEE UPI AUTO-DETECT WEBHOOK (CAFÉ PHONE SMS / NOTIFICATION)
  // -------------------------------------------------------------------
  const detectedUpiPayments: Array<{
    id: string;
    amount: number;
    utr: string;
    rawText?: string;
    receivedAt: number;
    claimed: boolean;
  }> = [];

  app.post("/api/pos/upi-auto-detect", (req, res) => {
    const body = req.body || {};
    const expectedSecret = String(livePaymentSettings.upiWebhookSecret || "").trim();
    const providedSecret = String(body.secret || req.headers["x-webhook-secret"] || "").trim();
    if (expectedSecret && providedSecret !== expectedSecret) {
      return res.status(401).json({ error: "Invalid webhook secret" });
    }

    const rawText = String(body.text || body.message || "");
    let amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      const amtMatch = rawText.match(/(?:rs\.?|inr|₹)\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
      if (amtMatch) amount = Number(amtMatch[1]);
    }

    let utr = String(body.utr || body.ref || "").trim();
    if (!utr && rawText) {
      const utrMatch = rawText.match(/(?:utr|ref(?:erence)?(?:\s*no\.?)?|txn(?:\s*id)?)\s*[:#-]?\s*([a-z0-9]{6,22})/i);
      if (utrMatch) utr = utrMatch[1];
      else {
        const twelveDigit = rawText.match(/\b(\d{12})\b/);
        if (twelveDigit) utr = twelveDigit[1];
      }
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: "Could not determine payment amount" });
    }
    if (!utr) {
      utr = `AUTO-${Date.now().toString().slice(-8)}`;
    }

    const record = {
      id: `UPI-${Date.now()}`,
      amount: parseFloat(amount.toFixed(2)),
      utr,
      rawText: rawText.slice(0, 300),
      receivedAt: Date.now(),
      claimed: false,
    };
    detectedUpiPayments.unshift(record);
    if (detectedUpiPayments.length > 100) detectedUpiPayments.pop();
    return res.json({ ok: true, recorded: record });
  });

  app.get("/api/pos/upi-auto-detect", (req, res) => {
    const targetAmount = Number(req.query.amount);
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      return res.json({ matched: false });
    }
    const cutoff = Date.now() - 10 * 60 * 1000;
    const match = detectedUpiPayments.find(
      (p) => !p.claimed && p.receivedAt >= cutoff && Math.abs(p.amount - targetAmount) < 0.02
    );
    if (!match) return res.json({ matched: false });
    return res.json({ matched: true, id: match.id, utr: match.utr, amount: match.amount });
  });

  app.post("/api/pos/upi-auto-detect/claim", (req, res) => {
    const { id, utr } = req.body || {};
    const target = detectedUpiPayments.find((p) => (id && p.id === id) || (utr && p.utr === utr));
    if (target) target.claimed = true;
    return res.json({ ok: true });
  });

  // -------------------------------------------------------------------
  // LIVE CROSS-DEVICE ORDER BRIDGE & UPI SETTINGS (REST + SSE)
  // -------------------------------------------------------------------
  const liveOrders: any[] = [];
  const sseClients = new Set<express.Response>();
  const recentOrderSubmissions = new Map<string, number[]>();
  const SETTINGS_FILE = path.join(process.cwd(), ".pos-settings.json");
  let livePaymentSettings: Record<string, any> = {
    name: "Prutha's Cafe",
    contactNumber: "+91 84119 03756",
    ownerWhatsApp: "+91 84119 03756",
    address: "Shop No. 3, Raghokul Building, Central Bazar Road, Bajaj Nagar, Nagpur – 440010",
    businessHours: "9:00 AM - 11:00 PM Daily",
    tagline: "",
    googleMapsUrl: "",
    instagramUrl: "https://instagram.com/pruthaofficial",
    upiId: "",
    upiMerchantName: "Prutha's Cafe",
    requireUpiForWebsiteOrders: false,
    upiWebhookSecret: "prutha-upi-secret",
    websiteConfig: {
      badgeText: "100% Pure Veg",
      heroTitle: "Bajaj Nagar's Coziest Pure Veg Pizzeria & Cafe",
      heroSubtitle: "Homemade-base pizzas, crispy veg burgers, cheese corn nuggets & thick shakes — 5 mins from VNIT.",
      announcementText: "",
      storyTitle: "Crafted with Love by Chef Prutha",
      storyBody: "Born in Bajaj Nagar, Nagpur, Prutha's Cafe is a women-owned, 100% pure vegetarian kitchen where every pizza base is hand-stretched fresh daily and pets are always welcome.",
      email: "hello@pruthacafe.com",
      instagramHandle: "@pruthaofficial",
      allowOnlineOrders: true,
      allowQrOrders: true,
      showCateringSection: true,
    },
  };

  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8"));
      if (saved && typeof saved === "object") {
        livePaymentSettings = {
          ...livePaymentSettings,
          ...saved,
          websiteConfig: {
            ...(livePaymentSettings.websiteConfig || {}),
            ...(saved.websiteConfig || {}),
          },
        };
      }
    }
  } catch (err) {
    console.warn("[Settings] Could not load .pos-settings.json:", err);
  }

  app.get("/api/pos/settings", (req, res) => {
    res.json(livePaymentSettings);
  });

  app.post("/api/pos/settings", (req, res) => {
    const body = req.body || {};
    livePaymentSettings = {
      ...livePaymentSettings,
      ...body,
      upiId: String(body.upiId ?? livePaymentSettings.upiId ?? "").trim(),
      upiMerchantName: String(body.upiMerchantName ?? livePaymentSettings.upiMerchantName ?? "Prutha's Cafe").trim(),
      requireUpiForWebsiteOrders: Boolean(body.requireUpiForWebsiteOrders ?? livePaymentSettings.requireUpiForWebsiteOrders),
      websiteConfig: {
        ...(livePaymentSettings.websiteConfig || {}),
        ...(body.websiteConfig || {}),
      },
    };
    try {
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(livePaymentSettings, null, 2), "utf8");
    } catch (err) {
      console.warn("[Settings] Could not persist .pos-settings.json:", err);
    }
    res.json(livePaymentSettings);
  });

  // Staff & Roles Store (Synced across POS terminals)
  let liveStaffAccounts: any[] = [];
  app.get("/api/pos/staff", (req, res) => {
    res.json(liveStaffAccounts);
  });
  app.post("/api/pos/staff", (req, res) => {
    if (Array.isArray(req.body)) {
      liveStaffAccounts = req.body;
    }
    res.json(liveStaffAccounts);
  });

  const broadcastOrderEvent = (eventType: string, payload: any) => {
    const data = `event: ${eventType}\ndata: ${JSON.stringify(payload)}\n\n`;
    sseClients.forEach((client) => {
      try {
        client.write(data);
      } catch {
        sseClients.delete(client);
      }
    });
  };

  app.get("/api/pos/orders/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    sseClients.add(res);
    req.on("close", () => {
      sseClients.delete(res);
    });
  });

  app.get("/api/pos/orders", (req, res) => {
    res.json(liveOrders);
  });

  app.get("/api/pos/orders/:id", (req, res) => {
    const found = liveOrders.find(
      (o) => String(o.id).toLowerCase() === String(req.params.id).toLowerCase()
    );
    if (!found) return res.status(404).json({ error: "Order not found" });
    return res.json(found);
  });

  app.post("/api/pos/orders", (req, res) => {
    const order = req.body;
    if (!order || !order.id) {
      return res.status(400).json({ error: "Invalid order payload" });
    }
    const idx = liveOrders.findIndex((o) => o.id === order.id);
    if (idx !== -1) {
      liveOrders[idx] = { ...liveOrders[idx], ...order };
      broadcastOrderEvent("order_updated", liveOrders[idx]);
      return res.json(liveOrders[idx]);
    }

    // Anti-spam rate limit for customer QR / Website orders (max 4 per 10 mins per phone/IP)
    const src = String(order.source || "").toUpperCase();
    if (src === "QR" || src === "ONLINE") {
      const key = String(order.phoneNumber || req.ip || "guest").trim();
      const now = Date.now();
      const recent = (recentOrderSubmissions.get(key) || []).filter((ts) => now - ts < 10 * 60 * 1000);
      if (recent.length >= 4) {
        return res.status(429).json({
          error: "Too many recent orders from this number/device. Please wait a few minutes.",
        });
      }
      recent.push(now);
      recentOrderSubmissions.set(key, recent);
    }

    liveOrders.unshift(order);
    if (liveOrders.length > 200) liveOrders.pop();
    broadcastOrderEvent("new_order", order);
    return res.json(order);
  });

  app.patch("/api/pos/orders/:id", (req, res) => {
    const idx = liveOrders.findIndex(
      (o) => String(o.id).toLowerCase() === String(req.params.id).toLowerCase()
    );
    if (idx === -1) return res.status(404).json({ error: "Order not found" });
    liveOrders[idx] = { ...liveOrders[idx], ...req.body, updatedAt: new Date().toISOString() };
    broadcastOrderEvent("order_updated", liveOrders[idx]);
    return res.json(liveOrders[idx]);
  });

  // Vite Integration & Static Asset Serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Prutha's Cafe POS Server] Running on port ${PORT}`);
  });
}

startServer();
