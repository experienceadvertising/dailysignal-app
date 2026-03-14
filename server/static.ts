import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { injectOgMeta } from "./og-meta";
import { storage } from "./storage";

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use("/assets", express.static(path.join(distPath, "assets"), {
    maxAge: "1y",
    immutable: true,
    setHeaders: (res) => {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  }));

  app.use(express.static(distPath, {
    maxAge: "1h",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-cache");
      } else {
        res.setHeader("Cache-Control", "public, max-age=3600");
      }
    },
  }));

  app.use("/{*path}", async (_req, res) => {
    const indexPath = path.resolve(distPath, "index.html");
    const html = fs.readFileSync(indexPath, "utf-8");

    let extraMeta: { title?: string; description?: string } | undefined;

    const toolSlugMatch = _req.path.match(/^\/tools\/([^/]+)$/);
    if (toolSlugMatch && !_req.path.startsWith("/tools/category/")) {
      try {
        const tool = await storage.getToolBySlug(toolSlugMatch[1]);
        if (tool) {
          const desc = tool.descriptionShort ?? "";
          extraMeta = {
            title: `${tool.name} — AI Tool Review & Details | DailySignal.app`,
            description: desc.length > 155 ? desc.slice(0, 152) + "..." : desc,
          };
        }
      } catch {}
    }

    const injected = injectOgMeta(html, _req.originalUrl, extraMeta);
    res.status(200)
      .set({ "Content-Type": "text/html", "Cache-Control": "no-cache" })
      .end(injected);
  });
}
