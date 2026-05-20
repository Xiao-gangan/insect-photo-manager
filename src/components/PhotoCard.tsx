import { ExternalLink, FileImage } from "lucide-react";
import type { PhotoRecord } from "../types";
import { catalogNumber, exifSummary, formatCameraModel, formatDate, photoNumber, sourceUrl } from "../utils";

export default function PhotoCard({ record, onSelect }: { record: PhotoRecord; onSelect: (record: PhotoRecord) => void }) {
  const sourceNumber = photoNumber(record);
  const catalog = catalogNumber(record);

  return (
    <article className="photo-card">
      <button className="photo-card-main" onClick={() => onSelect(record)} type="button">
        <div className="photo-thumb-wrap">
          <img src={record.displayImagePath || record.thumbnailPath} alt={record.commonName} loading="lazy" />
          <span className="photo-number" title={record.id}>
            #{catalog}
          </span>
        </div>
        <div className="card-content">
          <div className="card-title-row">
            <h3>{record.commonName}</h3>
            <div className="card-badges">
              {record.isFeatured ? <span className="featured-badge">代表图</span> : null}
              {record.speciesGroupId || record.speciesKey ? <span className="group-badge">同种组</span> : null}
              <span className={`status status-${record.identificationStatus}`}>{record.identificationStatus}</span>
            </div>
          </div>
          <p className="source-number">原号 {sourceNumber}</p>
          <p className="taxon-path">{record.taxonPath.join(" > ")}</p>
          <p>{formatDate(record.capturedAt)}</p>
          <p>{record.cameraModel ? formatCameraModel(record.cameraModel) : "相机型号未读取"}</p>
          <p>{exifSummary(record) || "EXIF 待读取"}</p>
        </div>
      </button>
      <div className="card-actions">
        <a href={sourceUrl(record.jpgSourcePath)} target="_blank" rel="noreferrer">
          <FileImage size={15} />
          查看 JPG
        </a>
        <a
          aria-disabled={!record.rawSourcePath}
          href={record.rawSourcePath ? sourceUrl(record.rawSourcePath) : undefined}
          onClick={(event) => {
            if (!record.rawSourcePath) event.preventDefault();
          }}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={15} />
          打开 RAW
        </a>
      </div>
    </article>
  );
}
