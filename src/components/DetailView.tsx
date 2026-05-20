import { ArchiveRestore, ArrowLeft, ChevronLeft, ChevronRight, EyeOff, FolderOpen, Save } from "lucide-react";
import { useEffect, useState } from "react";
import type { ClassificationOption, ClassificationTreeNode, IdentificationStatus, ManualOverride, PhotoRecord, SpeciesStatus } from "../types";
import { collectDefaultExpandedClassifications, optionIdForRecord } from "../taxonomy";
import { catalogNumber, formatCameraModel, formatDate, photoNumber, sourceUrl } from "../utils";
import ClassificationTreePicker from "./ClassificationTreePicker";

export default function DetailView({
  record,
  classificationOptions,
  classificationTree,
  nameSuggestions,
  onBack,
  onSaveOverride,
  onSetHidden,
  previousRecord,
  nextRecord,
  currentPosition,
  totalRecords,
  onNavigate,
}: {
  record: PhotoRecord;
  classificationOptions: ClassificationOption[];
  classificationTree: ClassificationTreeNode[];
  nameSuggestions: { commonNames: string[]; scientificNames: string[] };
  onBack: () => void;
  onSaveOverride: (id: string, override: ManualOverride) => Promise<void>;
  onSetHidden: (id: string, hidden: boolean) => Promise<void>;
  previousRecord: PhotoRecord | null;
  nextRecord: PhotoRecord | null;
  currentPosition?: number;
  totalRecords: number;
  onNavigate: (record: PhotoRecord) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [expandedClassifications, setExpandedClassifications] = useState<Set<string>>(
    () => new Set(collectDefaultExpandedClassifications(classificationTree)),
  );
  const [form, setForm] = useState({
    commonName: record.commonName,
    scientificName: record.scientificName,
    classificationId: optionIdForRecord(record, classificationOptions),
    identificationStatus: record.identificationStatus,
    location: record.location,
    notes: record.notes,
    isFeatured: record.isFeatured,
    speciesStatus: record.speciesStatus ?? "野生",
    speciesGroupId: record.speciesGroupId ?? "",
    speciesKey: record.speciesKey ?? "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setIsEditing(false);
    setForm({
      commonName: record.commonName,
      scientificName: record.scientificName,
      classificationId: optionIdForRecord(record, classificationOptions),
      identificationStatus: record.identificationStatus,
      location: record.location,
      notes: record.notes,
      isFeatured: record.isFeatured,
      speciesStatus: record.speciesStatus ?? "野生",
      speciesGroupId: record.speciesGroupId ?? "",
      speciesKey: record.speciesKey ?? "",
    });
  }, [classificationOptions, record]);

  useEffect(() => {
    setExpandedClassifications((current) => new Set([...current, ...collectDefaultExpandedClassifications(classificationTree)]));
  }, [classificationTree]);

  const selectedClassification = classificationOptions.find((option) => option.id === form.classificationId) ?? classificationOptions[0];

  const chooseClassification = (nextOption: ClassificationOption) => {
    setForm((current) => ({
      ...current,
      classificationId: nextOption.id,
      identificationStatus: nextOption.identificationStatus,
    }));
  };

  const toggleClassification = (id: string) => {
    setExpandedClassifications((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = async (advanceToNext = false) => {
    setIsSaving(true);
    try {
      await onSaveOverride(record.id, {
        commonName: form.commonName.trim() || record.commonName,
        scientificName: form.scientificName.trim(),
        branch: selectedClassification.branch,
        coarseCategory: selectedClassification.coarseCategory,
        taxonPath: selectedClassification.taxonPath,
        identificationStatus: form.identificationStatus,
        location: form.location.trim(),
        notes: form.notes.trim(),
        isFeatured: form.isFeatured,
        speciesStatus: form.speciesStatus,
        speciesGroupId: form.speciesGroupId.trim(),
        speciesKey: form.speciesKey.trim(),
        hidden: record.hidden,
      });
      setIsEditing(false);
      if (advanceToNext && nextRecord) {
        onNavigate(nextRecord);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleHiddenToggle = async () => {
    const nextHidden = !record.hidden;
    const confirmed = window.confirm(
      nextHidden
        ? "确定要把这张照片移出图鉴吗？原始 JPG/RAW 不会被删除，可在左侧“已移出图鉴”中恢复。"
        : "确定要把这张照片恢复到图鉴吗？",
    );
    if (!confirmed) return;
    setIsSaving(true);
    try {
      await onSetHidden(record.id, nextHidden);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="photo-detail-page">
      <div className="detail-page-top">
        <button className="back-button" type="button" onClick={onBack}>
          <ArrowLeft size={17} />
          返回图库
        </button>
        <div className="detail-nav">
          <button type="button" onClick={() => previousRecord && onNavigate(previousRecord)} disabled={!previousRecord}>
            <ChevronLeft size={16} />
            上一张
          </button>
          <span>
            {currentPosition ?? "-"} / {totalRecords}
          </span>
          <button type="button" onClick={() => nextRecord && onNavigate(nextRecord)} disabled={!nextRecord}>
            下一张
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="detail-header">
        <div>
          <p className="eyebrow">照片档案</p>
          <h2>{record.commonName}</h2>
          {record.isFeatured ? <span className="featured-badge detail-featured">代表图</span> : null}
        </div>
        <div className="detail-header-actions">
          <button className={record.hidden ? "restore-button" : "danger-button"} type="button" onClick={handleHiddenToggle} disabled={isSaving}>
            {record.hidden ? <ArchiveRestore size={16} /> : <EyeOff size={16} />}
            {record.hidden ? "恢复到图鉴" : "移出图鉴"}
          </button>
          <button type="button" onClick={() => setIsEditing((value) => !value)}>
            {isEditing ? "取消编辑" : "编辑"}
          </button>
        </div>
      </div>
      <div className="detail-page-grid">
        <div className="detail-media-column">
          <img className="detail-image" src={record.displayImagePath || record.previewPath} alt={record.commonName} />
          <div className="detail-actions">
            <a href={sourceUrl(record.jpgSourcePath)} target="_blank" rel="noreferrer">
              <FolderOpen size={16} />
              查看 JPG 源文件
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
              <FolderOpen size={16} />
              打开 RAW 源文件
            </a>
          </div>
        </div>

        <div className="detail-info-column">
          {isEditing ? (
            <form className="edit-form" onSubmit={(event) => event.preventDefault()}>
              <label>
                中文名
                <input
                  list="detail-common-name-suggestions"
                  value={form.commonName}
                  onChange={(event) => setForm((current) => ({ ...current, commonName: event.target.value }))}
                  placeholder="例如：兰花螳螂"
                />
              </label>
              <label>
                拉丁学名
                <input
                  className="scientific-input"
                  list="detail-scientific-name-suggestions"
                  value={form.scientificName}
                  onChange={(event) => setForm((current) => ({ ...current, scientificName: event.target.value }))}
                  placeholder="例如：Hymenopus coronatus"
                />
              </label>
              <label>
                分类下拉树
                <ClassificationTreePicker
                  nodes={classificationTree}
                  selectedId={form.classificationId}
                  expandedIds={expandedClassifications}
                  onToggle={toggleClassification}
                  onSelect={chooseClassification}
                />
              </label>
              <label>
                鉴定状态
                <select
                  value={form.identificationStatus}
                  onChange={(event) => setForm((current) => ({ ...current, identificationStatus: event.target.value as IdentificationStatus }))}
                >
                  <option value="待鉴定">待鉴定</option>
                  <option value="疑似">疑似</option>
                  <option value="粗分类">粗分类</option>
                  <option value="已鉴定">已鉴定</option>
                </select>
              </label>
              <label>
                物种状态
                <select
                  value={form.speciesStatus}
                  onChange={(event) => setForm((current) => ({ ...current, speciesStatus: event.target.value as SpeciesStatus }))}
                >
                  <option value="野生">野生</option>
                  <option value="人工养殖">人工养殖</option>
                </select>
              </label>
              <label>
                物种组 ID
                <input
                  value={form.speciesGroupId}
                  onChange={(event) => setForm((current) => ({ ...current, speciesGroupId: event.target.value }))}
                  placeholder="例如：mantis-orchid-001"
                />
              </label>
              <label>
                合并键
                <input
                  className="scientific-input"
                  value={form.speciesKey}
                  onChange={(event) => setForm((current) => ({ ...current, speciesKey: event.target.value }))}
                  placeholder="优先填拉丁名；未定种可填中文暂名"
                />
              </label>
              <label>
                地点
                <input
                  value={form.location}
                  onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
                  placeholder="例如：校园草丛"
                />
              </label>
              <label>
                备注
                <textarea
                  value={form.notes}
                  onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                  placeholder="行为、环境、鉴定依据等"
                  rows={4}
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))}
                />
                标记为精选
              </label>
              <div className="edit-form-actions">
                <button className="save-button" type="button" onClick={() => handleSave(false)} disabled={isSaving}>
                  <Save size={16} />
                  {isSaving ? "保存中..." : "保存修改"}
                </button>
                <button className="save-button save-next-button" type="button" onClick={() => handleSave(true)} disabled={isSaving || !nextRecord}>
                  <Save size={16} />
                  保存并下一张
                </button>
              </div>
              <datalist id="detail-common-name-suggestions">
                {nameSuggestions.commonNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              <datalist id="detail-scientific-name-suggestions">
                {nameSuggestions.scientificNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </form>
          ) : null}
          <dl className="detail-grid">
            <div>
              <dt>档案编号</dt>
              <dd>
                <span className="category-badge">#{catalogNumber(record)}</span>
              </dd>
            </div>
            <div>
              <dt>源编号</dt>
              <dd>{photoNumber(record)}</dd>
            </div>
            <div>
              <dt>粗分类</dt>
              <dd>
                <span className="category-badge">{record.coarseCategory}</span>
              </dd>
            </div>
            <div>
              <dt>鉴定状态</dt>
              <dd>
                <span className={`status status-${record.identificationStatus}`}>{record.identificationStatus}</span>
              </dd>
            </div>
            <div>
              <dt>物种状态</dt>
              <dd>
                <span className={`species-status species-status-${record.speciesStatus ?? "野生"}`}>{record.speciesStatus ?? "野生"}</span>
              </dd>
            </div>
            <div>
              <dt>物种组</dt>
              <dd>{record.speciesGroupId || record.speciesKey || "待建立"}</dd>
            </div>
            <div>
              <dt>拉丁学名</dt>
              <dd className="scientific-name">{record.scientificName || "待补充"}</dd>
            </div>
            <div>
              <dt>分类路径</dt>
              <dd>{record.taxonPath.join(" > ")}</dd>
            </div>
            <div>
              <dt>拍摄时间</dt>
              <dd>{formatDate(record.capturedAt)}</dd>
            </div>
            <div>
              <dt>相机</dt>
              <dd>{record.cameraModel ? formatCameraModel(record.cameraModel) : "未读取"}</dd>
            </div>
            <div>
              <dt>镜头</dt>
              <dd>{record.lensModel || "待补充"}</dd>
            </div>
            <div>
              <dt>光圈</dt>
              <dd>{record.fNumber || "未读取"}</dd>
            </div>
            <div>
              <dt>快门</dt>
              <dd>{record.exposureTime || "未读取"}</dd>
            </div>
            <div>
              <dt>ISO</dt>
              <dd>{record.iso || "未读取"}</dd>
            </div>
            <div>
              <dt>焦段</dt>
              <dd>{record.focalLength || "未读取"}</dd>
            </div>
            <div>
              <dt>地点</dt>
              <dd>{record.location || "待补充"}</dd>
            </div>
            <div>
              <dt>备注</dt>
              <dd>{record.notes || "待补充"}</dd>
            </div>
          </dl>
          <div className="path-box">
            <strong>JPG</strong>
            <span>{record.jpgSourcePath}</span>
          </div>
          {record.rawSourcePath ? (
            <div className="path-box">
              <strong>RAW</strong>
              <span>{record.rawSourcePath}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
