export type IdentificationStatus = "粗分类" | "待鉴定" | "疑似" | "已鉴定";

export interface PhotoRecord {
  id: string;
  title: string;
  commonName: string;
  scientificName: string;
  coarseCategory: string;
  branch: string;
  taxonPath: string[];
  identificationStatus: IdentificationStatus;
  jpgSourcePath: string;
  rawSourcePath: string;
  thumbnailPath: string;
  previewPath: string;
  capturedAt: string;
  cameraModel: string;
  lensModel: string;
  fNumber: string;
  exposureTime: string;
  iso: string;
  focalLength: string;
  location: string;
  notes: string;
  isFeatured: boolean;
}

export interface PhotoIndex {
  generatedAt: string;
  sourceRoot: string;
  jpgSourceDir: string;
  rawSourceDir: string;
  totalJpg: number;
  rawPairs: number;
  generatedThumbnails: number;
  generatedPreviews: number;
  records: PhotoRecord[];
}

export interface ManualOverride {
  commonName?: string;
  scientificName?: string;
  coarseCategory?: string;
  branch?: string;
  taxonPath?: string[];
  identificationStatus?: IdentificationStatus;
  location?: string;
  notes?: string;
  isFeatured?: boolean;
}

export type ManualOverrides = Record<string, ManualOverride>;

export interface CustomTaxonEntry {
  id: string;
  parentId: string;
  commonName: string;
  scientificName: string;
  label: string;
  branch: string;
  coarseCategory: string;
  taxonPath: string[];
  identificationStatus: IdentificationStatus;
}

export interface TaxonNode {
  id: string;
  label: string;
  match?: (record: PhotoRecord) => boolean;
  children?: TaxonNode[];
}
