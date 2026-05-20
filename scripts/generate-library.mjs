import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import exifr from "exifr";
import sharp from "sharp";

const workspaceRoot = path.resolve(".");
const sourceRoot = "C:\\Users\\25316\\Desktop\\5.1-5.5\\昆虫爬行动物";
const jpgDir = path.join(sourceRoot, "JPG");
const rawDir = path.join(sourceRoot, "RAW");
const dataDir = path.join(workspaceRoot, "data");
const thumbDir = path.join(workspaceRoot, "library", "thumbnails");
const previewDir = path.join(workspaceRoot, "library", "previews");
const indexPath = path.join(dataDir, "photo-index.json");

const subjectMeta = {
  "蛇": {
    branch: "reptiles",
    coarseCategory: "蛇",
    commonName: "蛇",
    taxonPath: ["动物界", "脊索动物门", "爬行纲", "有鳞目", "蛇亚目"],
    identificationStatus: "粗分类",
  },
  "甲虫": {
    branch: "arthropods",
    coarseCategory: "甲虫",
    commonName: "待鉴定甲虫",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "鞘翅目"],
    identificationStatus: "粗分类",
  },
  "白蚁": {
    branch: "arthropods",
    coarseCategory: "白蚁",
    commonName: "待鉴定白蚁",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "蜚蠊目", "等翅下目"],
    identificationStatus: "粗分类",
  },
  "蜗牛": {
    branch: "mollusks",
    coarseCategory: "蜗牛",
    commonName: "待鉴定蜗牛",
    taxonPath: ["动物界", "软体动物门", "腹足纲"],
    identificationStatus: "粗分类",
  },
  "未知": {
    branch: "arthropods",
    coarseCategory: "未知",
    commonName: "待鉴定生物",
    taxonPath: ["动物界", "待鉴定"],
    identificationStatus: "待鉴定",
  },
  "未分类": {
    branch: "uncategorized",
    coarseCategory: "未分类",
    commonName: "待鉴定生物",
    taxonPath: ["动物界", "待分类"],
    identificationStatus: "待鉴定",
  },
};

function parseArgs() {
  const args = new Map();
  for (let index = 2; index < process.argv.length; index += 1) {
    const arg = process.argv[index];
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      args.set(key, value ?? "true");
    }
  }
  return args;
}

function parseSubject(fileName) {
  const match = fileName.match(/^\d{8}_([^_]+)_\d+\.(jpe?g)$/i);
  return match?.[1] ?? "未分类";
}

function toId(fileName) {
  return path.basename(fileName, path.extname(fileName)).replace(/[^\p{L}\p{N}_-]+/gu, "-");
}

function rationalToNumber(value) {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && "numerator" in value && "denominator" in value) {
    return value.denominator ? value.numerator / value.denominator : undefined;
  }
  return undefined;
}

function formatExposure(value) {
  const numeric = rationalToNumber(value);
  if (!numeric) return "";
  if (numeric < 1) return `1/${Math.round(1 / numeric)}s`;
  return `${numeric}s`;
}

function formatFNumber(value) {
  const numeric = rationalToNumber(value);
  return numeric ? `f/${Number(numeric.toFixed(1))}` : "";
}

function formatFocalLength(value) {
  const numeric = rationalToNumber(value);
  return numeric ? `${Number(numeric.toFixed(1))}mm` : "";
}

function formatDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  if (typeof value === "string" && value.trim()) return value.trim();
  return "";
}

async function listFiles(dir) {
  try {
    return await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    throw new Error(`Cannot read ${dir}: ${error instanceof Error ? error.message : error}`);
  }
}

async function ensureDirs() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(thumbDir, { recursive: true });
  await fs.mkdir(previewDir, { recursive: true });
}

async function resizeIfNeeded(sourcePath, outputPath, options) {
  try {
    await fs.access(outputPath);
    return false;
  } catch {
    await sharp(sourcePath)
      .rotate()
      .resize(options)
      .webp({ quality: options.quality })
      .toFile(outputPath);
    return true;
  }
}

async function main() {
  const args = parseArgs();
  const limit = args.has("limit") ? Number(args.get("limit")) : Number.POSITIVE_INFINITY;
  await ensureDirs();

  const rawEntries = await listFiles(rawDir);
  const rawByBase = new Map();
  for (const entry of rawEntries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (![".nef", ".dng", ".arw", ".cr2", ".cr3"].includes(ext)) continue;
    rawByBase.set(path.basename(entry.name, path.extname(entry.name)), path.join(rawDir, entry.name));
  }

  const jpgEntries = (await listFiles(jpgDir))
    .filter((entry) => entry.isFile() && /\.(jpe?g)$/i.test(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
    .slice(0, limit);

  const records = [];
  let rawPairs = 0;
  let generatedThumbnails = 0;
  let generatedPreviews = 0;

  for (let index = 0; index < jpgEntries.length; index += 1) {
    const entry = jpgEntries[index];
    const id = toId(entry.name);
    const baseName = path.basename(entry.name, path.extname(entry.name));
    const subject = parseSubject(entry.name);
    const meta = subjectMeta[subject] ?? subjectMeta["未分类"];
    const jpgSourcePath = path.join(jpgDir, entry.name);
    const rawSourcePath = rawByBase.get(baseName) ?? "";
    const thumbnailFile = `${id}.webp`;
    const previewFile = `${id}.webp`;
    const thumbnailDiskPath = path.join(thumbDir, thumbnailFile);
    const previewDiskPath = path.join(previewDir, previewFile);

    const [exif, thumbCreated, previewCreated] = await Promise.all([
      exifr.parse(jpgSourcePath, {
        pick: [
          "DateTimeOriginal",
          "CreateDate",
          "Make",
          "Model",
          "LensModel",
          "Lens",
          "FNumber",
          "ExposureTime",
          "ISO",
          "FocalLength",
        ],
      }).catch(() => ({})),
      resizeIfNeeded(jpgSourcePath, thumbnailDiskPath, {
        width: 520,
        height: 390,
        fit: "inside",
        withoutEnlargement: true,
        quality: 76,
      }),
      resizeIfNeeded(jpgSourcePath, previewDiskPath, {
        width: 1800,
        height: 1400,
        fit: "inside",
        withoutEnlargement: true,
        quality: 82,
      }),
    ]);

    if (rawSourcePath) rawPairs += 1;
    if (thumbCreated) generatedThumbnails += 1;
    if (previewCreated) generatedPreviews += 1;

    records.push({
      id,
      title: entry.name,
      commonName: meta.commonName,
      scientificName: "",
      coarseCategory: meta.coarseCategory,
      branch: meta.branch,
      taxonPath: meta.taxonPath,
      identificationStatus: meta.identificationStatus,
      jpgSourcePath,
      rawSourcePath,
      thumbnailPath: `/library/thumbnails/${thumbnailFile}`,
      previewPath: `/library/previews/${previewFile}`,
      capturedAt: formatDate(exif?.DateTimeOriginal ?? exif?.CreateDate),
      cameraModel: [exif?.Make, exif?.Model].filter(Boolean).join(" ").trim(),
      lensModel: exif?.LensModel ?? exif?.Lens ?? "",
      fNumber: formatFNumber(exif?.FNumber),
      exposureTime: formatExposure(exif?.ExposureTime),
      iso: exif?.ISO ? String(exif.ISO) : "",
      focalLength: formatFocalLength(exif?.FocalLength),
      location: "",
      notes: "",
      isFeatured: false,
    });

    if ((index + 1) % 50 === 0 || index === jpgEntries.length - 1) {
      console.log(`Processed ${index + 1}/${jpgEntries.length}`);
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceRoot,
    jpgSourceDir: jpgDir,
    rawSourceDir: rawDir,
    totalJpg: records.length,
    rawPairs,
    generatedThumbnails,
    generatedPreviews,
    records,
  };

  await fs.writeFile(indexPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Wrote ${indexPath}`);
  console.log(`JPG records: ${records.length}`);
  console.log(`RAW pairs: ${rawPairs}`);
  console.log(`Generated thumbnails: ${generatedThumbnails}`);
  console.log(`Generated previews: ${generatedPreviews}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
