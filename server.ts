import express from "express";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // Security headers
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // CORS configuration
  app.use(cors({
    origin: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }));

  app.use(express.json({ limit: "50kb" }));

  // Health check endpoint (purely technical status, no personal data)
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      project: "Desgolpe",
      nature: "academic_educational",
      institution: "Universidade Candido Mendes"
    });
  });

  // Explicitly deactivated legacy endpoints with 410 Gone
  const deactivatedHandler = (message: string) => (req: express.Request, res: express.Response) => {
    res.status(410).json({
      error: "Endpoint desativado",
      message,
      nature: "O Desgolpe e um trabalho academico gratuito sem cobrancas, sem intermediacao financeira e sem coleta de documentos no servidor."
    });
  };

  app.all("/api/checkout", deactivatedHandler("Checkout desativado. O Desgolpe e gratuito e nao recebe pagamentos."));
  app.all("/api/webhook", deactivatedHandler("Webhook de pagamentos desativado."));
  app.all("/api/upload-documents", deactivatedHandler("Upload de documentos desativado. A versao academica nao coleta documentos pessoais."));
  app.all("/api/generate-dossier", deactivatedHandler("Geracao de dossie no servidor desativada. O relatorio e gerado diretamente no navegador."));

  // 404 for any other /api route to ensure JSON response instead of HTML SPA
  app.all("/api/*", (req, res) => {
    res.status(404).json({
      error: "Nao encontrado",
      message: "Endpoint de API inexistente."
    });
  });

  // Static files & SPA handling
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    // Cache static assets (JS, CSS, images) with max-age, index.html with no-cache
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        } else {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      }
    }));

    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Desgolpe Server running on port ${PORT} (NODE_ENV: ${process.env.NODE_ENV || "development"})`);
  });
}

startServer();
