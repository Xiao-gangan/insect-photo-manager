import type { BackupRecord, ManualOverrides, PhotoRecord } from "./types";

export function applyOverrides(records: PhotoRecord[], overrides: ManualOverrides) {
  return records.map((record) => ({ ...record, ...(overrides[record.id] ?? {}) }));
}

export function uniqueFilled(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, "zh-CN"),
  );
}

export function needsCuration(record: PhotoRecord) {
  return (
    record.identificationStatus !== "已鉴定" ||
    record.coarseCategory === "未知" ||
    record.coarseCategory === "未分类" ||
    record.commonName.includes("待鉴定") ||
    record.commonName.includes("未分类")
  );
}

export function isNonTargetRecord(record: PhotoRecord) {
  return (
    record.coarseCategory === "非目标记录" ||
    record.coarseCategory === "植物" ||
    record.branch === "plants" ||
    record.taxonPath.some((part) => ["非目标记录", "风景", "人物", "植物界 Plantae"].includes(part))
  );
}

export function isHiddenRecord(record: PhotoRecord) {
  return record.hidden === true;
}

export function resolvedSpeciesKey(record: PhotoRecord) {
  return record.speciesKey || record.speciesGroupId || record.scientificName || record.commonName || record.id;
}

export function formatDate(value: string) {
  if (!value) return "未记录时间";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function exifSummary(record: PhotoRecord) {
  return [record.fNumber, record.exposureTime, record.iso ? `ISO ${record.iso}` : "", record.focalLength]
    .filter(Boolean)
    .join(" · ");
}

export function photoNumber(record: PhotoRecord) {
  return record.id.split("_").at(-1) ?? record.id;
}

export function catalogNumber(record: PhotoRecord) {
  return record.catalogNumber ?? photoNumber(record);
}

export function photoSearchText(record: PhotoRecord) {
  const number = photoNumber(record);
  const catalog = catalogNumber(record);
  return [
    record.id,
    catalog,
    `#${catalog}`,
    number,
    String(Number(number)),
    record.title,
    record.commonName,
    record.scientificName,
    record.speciesGroupId,
    record.speciesKey,
    record.coarseCategory,
    record.taxonPath.join(" "),
    record.cameraModel,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function isPhotoNumberQuery(value: string) {
  return /^#?\d+$/.test(value.trim());
}

export function matchesPhotoSearch(record: PhotoRecord, value: string) {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return true;
  const number = photoNumber(record);
  const catalog = catalogNumber(record);
  if (isPhotoNumberQuery(normalized)) {
    const queryNumber = normalized.replace(/^#/, "");
    if (normalized.startsWith("#")) {
      return queryNumber === catalog || String(Number(queryNumber)) === String(Number(catalog));
    }
    return (
      queryNumber === catalog ||
      String(Number(queryNumber)) === String(Number(catalog)) ||
      queryNumber === number ||
      String(Number(queryNumber)) === String(Number(number))
    );
  }
  return photoSearchText(record).includes(normalized);
}

export function formatCameraModel(model: string) {
  return model
    .replace(/^NIKON CORPORATION\s+/i, "")
    .replace(/^Canon\s+/i, "")
    .replace(/^SONY\s+/i, "Sony ")
    .trim();
}

export function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function isRecentBackup(backup: BackupRecord) {
  const modified = new Date(backup.modifiedAt).getTime();
  return Date.now() - modified <= 7 * 24 * 60 * 60 * 1000;
}

export function sourceUrl(targetPath: string) {
  return `/source-file?path=${encodeURIComponent(targetPath)}`;
}

export function renderTaxonLabel(label: string) {
  return label.split(/([A-Za-z][A-Za-z.-]*)/g).map((part, index) =>
    /^[A-Za-z][A-Za-z.-]*$/.test(part) ? (
      <span className="latin-text" key={`${part}-${index}`}>
        {part}
      </span>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

export function renderSidebarTaxonLabel(label: string) {
  const latinMatches = label.match(/[A-Za-z][A-Za-z.-]*/g) ?? [];
  if (!latinMatches.length) return <span>{label}</span>;
  const latinText = latinMatches.join(" ");
  const commonText = label
    .replace(/[A-Za-z][A-Za-z.-]*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return (
    <span className="taxon-label-lines">
      <span>{commonText}</span>
      <span className="latin-text">{latinText}</span>
    </span>
  );
}
