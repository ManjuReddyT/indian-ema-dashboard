/**
 * Deploy to Vercel via MCP-compatible file payload.
 * Usage: node scripts/deploy-vercel.mjs
 *
 * Prefers VERCEL_TOKEN env var. Creates a production deployment
 * of source files only (no node_modules).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const TEAM_ID = process.env.VERCEL_TEAM_ID || "team_WmucSw0kaK3ZGG69F9PT87Nd";
const PROJECT_NAME = process.env.VERCEL_PROJECT_NAME || "indian-ema-dashboard";
const TOKEN = process.env.VERCEL_TOKEN;

const SKIP = new Set([
  "package-lock.json",
  "AGENTS.md",
  "CLAUDE.md",
  "next-env.d.ts",
  ".env.example",
  "deploy-fixed.json",
  "deploy-minimal.json",
  "deploy-payload.json",
  "deploy-files.json",
  "deploy.ndjson",
  "deploy-shrunk.json",
]);

function walk(dir, base = "") {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      ent.name === "node_modules" ||
      ent.name === ".next" ||
      ent.name === ".git" ||
      ent.name === "deploy-parts" ||
      ent.name === "scripts"
    ) {
      continue;
    }
    const rel = base ? `${base}/${ent.name}` : ent.name;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out = out.concat(walk(full, rel));
    else if (!SKIP.has(ent.name) && !rel.endsWith(".ico") && !rel.endsWith(".log")) {
      if (/\.(ts|tsx|js|mjs|css|json|md|svg)$/i.test(ent.name) || ent.name === "vercel.json") {
        out.push(rel.replace(/\\/g, "/"));
      }
    }
  }
  return out;
}

function loadFiles() {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  if (pkg.devDependencies?.vercel) delete pkg.devDependencies.vercel;

  const paths = walk(root).filter((p) => p !== "package.json");
  const files = [
    {
      file: "package.json",
      data: JSON.stringify(pkg, null, 2) + "\n",
    },
  ];

  for (const rel of paths) {
    // Prefer clean package.json without vercel CLI dep
    if (rel === "package.json") continue;
    const data = fs.readFileSync(path.join(root, rel));
    if (/\.(svg|png)$/i.test(rel)) {
      files.push({
        file: rel,
        data: data.toString("base64"),
        encoding: "base64",
      });
    } else {
      files.push({ file: rel, data: data.toString("utf8") });
    }
  }
  return files;
}

async function deploy() {
  if (!TOKEN) {
    console.error("VERCEL_TOKEN is not set.");
    console.error("Create a token at https://vercel.com/account/tokens");
    console.error("Then: $env:VERCEL_TOKEN='...' ; node scripts/deploy-vercel.mjs");
    process.exit(1);
  }

  const files = loadFiles();
  console.log(`Uploading ${files.length} files to Vercel project "${PROJECT_NAME}"...`);

  // Vercel Deployments API v13 with files
  // https://vercel.com/docs/rest-api/reference/endpoints/deployments/create-a-new-deployment
  const fileMap = {};
  for (const f of files) {
    fileMap[f.file] = {
      file: f.file,
      data:
        f.encoding === "base64"
          ? f.data
          : Buffer.from(f.data, "utf8").toString("base64"),
      encoding: "base64",
    };
  }

  const body = {
    name: PROJECT_NAME,
    project: PROJECT_NAME,
    target: "production",
    files: Object.values(fileMap).map((f) => ({
      file: f.file,
      data: f.data,
      encoding: "base64",
    })),
    projectSettings: {
      framework: "nextjs",
    },
  };

  const url = new URL("https://api.vercel.com/v13/deployments");
  url.searchParams.set("teamId", TEAM_ID);
  url.searchParams.set("forceNew", "1");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    console.error(res.status, text.slice(0, 500));
    process.exit(1);
  }

  if (!res.ok) {
    console.error("Deploy failed:", res.status, JSON.stringify(json, null, 2));
    process.exit(1);
  }

  console.log("Deployment created:");
  console.log("  id:", json.id);
  console.log("  url:", json.url ? `https://${json.url}` : json.alias?.[0]);
  console.log("  inspector:", json.inspectorUrl);
  console.log(JSON.stringify({ id: json.id, url: json.url, readyState: json.readyState }, null, 2));
}

deploy().catch((err) => {
  console.error(err);
  process.exit(1);
});
