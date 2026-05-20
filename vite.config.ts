import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const workspaceRoot = __dirname;
const photoRoot = "C:\\Users\\25316\\Desktop\\5.1-5.5\\昆虫爬行动物";
const manualOverridesPath = path.join(workspaceRoot, "data", "manual-overrides.json");
const customTaxonomyPath = path.join(workspaceRoot, "data", "custom-taxonomy.json");
const backupsRoot = path.join(workspaceRoot, "data", "backups");
const allowedOpenRoots = [
  workspaceRoot,
  path.join(photoRoot, "JPG"),
  path.join(photoRoot, "RAW"),
].map((item) => path.resolve(item).toLowerCase());

function isAllowedPath(targetPath: string) {
  const resolved = path.resolve(targetPath).toLowerCase();
  return allowedOpenRoots.some((root) => resolved === root || resolved.startsWith(`${root}${path.sep}`));
}

function sendJson(res: import("node:http").ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function readJsonBody(req: import("node:http").IncomingMessage) {
  return new Promise<unknown>((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function readManualOverrides() {
  if (!fs.existsSync(manualOverridesPath)) return {};
  return JSON.parse(fs.readFileSync(manualOverridesPath, "utf8")) as Record<string, unknown>;
}

function backupJsonFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const parsed = path.parse(filePath);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.mkdirSync(backupsRoot, { recursive: true });
  fs.copyFileSync(filePath, path.join(backupsRoot, `${parsed.name}-${stamp}${parsed.ext}`));
}

function readCustomTaxonomy() {
  if (!fs.existsSync(customTaxonomyPath)) return [];
  return JSON.parse(fs.readFileSync(customTaxonomyPath, "utf8")) as Array<Record<string, unknown>>;
}

function readBackups() {
  if (!fs.existsSync(backupsRoot)) return [];
  return fs
    .readdirSync(backupsRoot, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => {
      const filePath = path.join(backupsRoot, entry.name);
      const stat = fs.statSync(filePath);
      return {
        name: entry.name,
        size: stat.size,
        modifiedAt: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
}

function backupFilePathByName(fileName: string) {
  const safeName = path.basename(fileName);
  const filePath = path.resolve(backupsRoot, safeName);
  if (!filePath.toLowerCase().startsWith(path.resolve(backupsRoot).toLowerCase() + path.sep)) return "";
  return filePath;
}

function contentTypeFor(filePath: string) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".nef" || ext === ".dng" || ext === ".arw" || ext === ".cr2" || ext === ".cr3") return "application/octet-stream";
  return "application/octet-stream";
}

function localLibraryPlugin(): Plugin {
  return {
    name: "local-library-plugin",
    configureServer(server) {
      server.middlewares.use("/data", (req, res, next) => {
        const filePath = path.join(workspaceRoot, "data", decodeURIComponent(req.url ?? "").replace(/^\/+/, ""));
        if (!filePath.startsWith(path.join(workspaceRoot, "data"))) return next();
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return next();
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        fs.createReadStream(filePath).pipe(res);
      });

      server.middlewares.use("/library", (req, res, next) => {
        const filePath = path.join(workspaceRoot, "library", decodeURIComponent(req.url ?? "").replace(/^\/+/, ""));
        if (!filePath.startsWith(path.join(workspaceRoot, "library"))) return next();
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return next();
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        fs.createReadStream(filePath).pipe(res);
      });

      server.middlewares.use("/source-file", (req, res) => {
        if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });
        try {
          const url = new URL(req.url ?? "", "http://localhost");
          const targetPath = url.searchParams.get("path") ?? "";
          if (!targetPath || !isAllowedPath(targetPath) || !fs.existsSync(targetPath)) {
            return sendJson(res, 400, { error: "Path is missing, outside the allowed roots, or unavailable." });
          }

          const fileName = path.basename(targetPath);
          res.setHeader("Content-Type", contentTypeFor(targetPath));
          res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`);
          fs.createReadStream(targetPath).pipe(res);
        } catch (error) {
          return sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" });
        }
      });

      server.middlewares.use("/api/manual-overrides", async (req, res) => {
        try {
          if (req.method === "GET") return sendJson(res, 200, readManualOverrides());
          if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

          const payload = (await readJsonBody(req)) as {
            id?: string;
            override?: Record<string, unknown>;
            overrides?: Record<string, Record<string, unknown>>;
          };
          if (
            (!payload.id || !payload.override || typeof payload.override !== "object") &&
            (!payload.overrides || typeof payload.overrides !== "object")
          ) {
            return sendJson(res, 400, { error: "Missing id or override payload." });
          }

          fs.mkdirSync(path.dirname(manualOverridesPath), { recursive: true });
          const current = readManualOverrides();
          backupJsonFile(manualOverridesPath);
          if (payload.overrides) {
            for (const [id, override] of Object.entries(payload.overrides)) {
              current[id] = { ...(current[id] ?? {}), ...override };
            }
          } else if (payload.id && payload.override) {
            current[payload.id] = { ...(current[payload.id] ?? {}), ...payload.override };
          }
          fs.writeFileSync(manualOverridesPath, `${JSON.stringify(current, null, 2)}\n`, "utf8");
          return sendJson(res, 200, { ok: true, overrides: current });
        } catch (error) {
          return sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" });
        }
      });

      server.middlewares.use("/api/custom-taxonomy", async (req, res) => {
        try {
          if (req.method === "GET") return sendJson(res, 200, readCustomTaxonomy());
          if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

          const payload = (await readJsonBody(req)) as { entries?: Array<Record<string, unknown>> };
          if (!Array.isArray(payload.entries)) {
            return sendJson(res, 400, { error: "Missing taxonomy entries." });
          }

          fs.mkdirSync(path.dirname(customTaxonomyPath), { recursive: true });
          backupJsonFile(customTaxonomyPath);
          fs.writeFileSync(customTaxonomyPath, `${JSON.stringify(payload.entries, null, 2)}\n`, "utf8");
          return sendJson(res, 200, { ok: true, entries: payload.entries });
        } catch (error) {
          return sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" });
        }
      });

      server.middlewares.use("/api/backups", async (req, res) => {
        try {
          if (req.method === "GET") return sendJson(res, 200, readBackups());
          if (req.method !== "DELETE") return sendJson(res, 405, { error: "Method not allowed" });

          const url = new URL(req.url ?? "", "http://localhost");
          const fileName = url.searchParams.get("name") ?? "";
          const filePath = backupFilePathByName(fileName);
          if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            return sendJson(res, 400, { error: "Backup file is missing or unavailable." });
          }

          fs.unlinkSync(filePath);
          return sendJson(res, 200, { ok: true, backups: readBackups() });
        } catch (error) {
          return sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" });
        }
      });

      server.middlewares.use("/api/open-path", (req, res) => {
        if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

        readJsonBody(req).then((body) => {
          try {
            const { targetPath } = body as { targetPath?: string };
            if (!targetPath || !isAllowedPath(targetPath) || !fs.existsSync(targetPath)) {
              return sendJson(res, 400, { error: "Path is missing, outside the allowed roots, or unavailable." });
            }

            spawn("explorer.exe", [`/select,${targetPath}`], {
              detached: true,
              stdio: "ignore",
              windowsHide: true,
            }).unref();
            return sendJson(res, 200, { ok: true });
          } catch (error) {
            return sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" });
          }
        }).catch((error) => sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" }));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localLibraryPlugin()],
});
