import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API route for hCaptcha verification
  app.post("/api/verify-captcha", async (req, res) => {
    try {
      const { token } = req.body;
      const secret = process.env.HCAPTCHA_SECRET_KEY;
      
      if (!secret) {
        return res.status(500).json({ 
          success: false, 
          error: "Server configuration error: HCAPTCHA_SECRET_KEY is missing." 
        });
      }
      
      if (!token) {
        return res.status(400).json({ success: false, error: "Captcha token is required." });
      }

      const params = new URLSearchParams();
      params.append('secret', secret);
      params.append('response', token);
      params.append('sitekey', 'a3cef8e6-6ca8-4da8-bffa-5a1c24249e96');
      
      const response = await fetch("https://api.hcaptcha.com/siteverify", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      });

      const verificationData = await response.json();
      
      if (verificationData.success) {
        res.json({ success: true, message: "Captcha verified successfully!", data: verificationData });
      } else {
        res.status(400).json({ 
          success: false, 
          error: "Captcha verification failed", 
          details: verificationData['error-codes'] 
        });
      }
    } catch (error) {
      console.error("Error verifying captcha:", error);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
