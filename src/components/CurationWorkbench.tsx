import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import type { ClassificationOption, ClassificationTreeNode, IdentificationStatus, ManualOverrides, PhotoRecord } from "../types";
import { collectDefaultExpandedClassifications } from "../taxonomy";
import ClassificationTreePicker from "./ClassificationTreePicker";
import PhotoCard from "./PhotoCard";

export default function CurationWorkbench({
  records,
  classificationOptions,
  classificationTree,
  nameSuggestions,
  onSelect,
  onBatchSave,
}: {
  records: PhotoRecord[];
  classificationOptions: ClassificationOption[];
  classificationTree: ClassificationTreeNode[];
  nameSuggestions: { commonNames: string[]; scientificNames: string[] };
  onSelect: (record: PhotoRecord) => void;
  onBatchSave: (overrides: ManualOverrides) => Promise<void>;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedClassifications, setExpandedClassifications] = useState<Set<string>>(
    () => new Set(collectDefaultExpandedClassifications(classificationTree)),
  );
  const [batchForm, setBatchForm] = useState({
    commonName: "",
    scientificName: "",
    classificationId: "",
    identificationStatus: "" as IdentificationStatus | "",
    markFeatured: "" as "" | "true" | "false",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const groups = [
    { label: "待鉴定", count: records.filter((record) => record.identificationStatus === "待鉴定").length },
    { label: "疑似", count: records.filter((record) => record.identificationStatus === "疑似").length },
    { label: "粗分类", count: records.filter((record) => record.identificationStatus === "粗分类").length },
    { label: "未知/未分类", count: records.filter((record) => ["未知", "未分类"].includes(record.coarseCategory)).length },
  ];
  const selectedRecords = records.filter((record) => selectedIds.has(record.id));
  const selectedClassification = batchForm.classificationId
    ? classificationOptions.find((option) => option.id === batchForm.classificationId)
    : undefined;

  useEffect(() => {
    setExpandedClassifications((current) => new Set([...current, ...collectDefaultExpandedClassifications(classificationTree)]));
  }, [classificationTree]);

  const toggleSelected = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelectedIds((current) => (current.size === records.length ? new Set() : new Set(records.map((record) => record.id))));
  };

  const toggleClassification = (id: string) => {
    setExpandedClassifications((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const applyBatch = async () => {
    if (!selectedRecords.length) {
      setError("请先选择照片。");
      return;
    }
    if (
      !batchForm.commonName.trim() &&
      !batchForm.scientificName.trim() &&
      !selectedClassification &&
      !batchForm.identificationStatus &&
      !batchForm.markFeatured
    ) {
      setError("请至少填写一个要批量应用的字段。");
      return;
    }

    const nextOverrides: ManualOverrides = {};
    for (const record of selectedRecords) {
      const override: ManualOverrides[string] = {};
      if (batchForm.commonName.trim()) override.commonName = batchForm.commonName.trim();
      if (batchForm.scientificName.trim()) override.scientificName = batchForm.scientificName.trim();
      if (selectedClassification) {
        override.branch = selectedClassification.branch;
        override.coarseCategory = selectedClassification.coarseCategory;
        override.taxonPath = selectedClassification.taxonPath;
      }
      if (batchForm.identificationStatus) {
        override.identificationStatus = batchForm.identificationStatus;
      }
      if (batchForm.markFeatured) {
        override.isFeatured = batchForm.markFeatured === "true";
      }
      nextOverrides[record.id] = override;
    }

    setIsSaving(true);
    setError("");
    try {
      await onBatchSave(nextOverrides);
      setSelectedIds(new Set());
      setBatchForm({ commonName: "", scientificName: "", classificationId: "", identificationStatus: "", markFeatured: "" });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "批量保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="gallery workbench">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Curation Queue</p>
          <h2>待整理工作台</h2>
        </div>
        <p>{records.length} 张照片待处理</p>
      </div>

      <div className="workbench-summary">
        {groups.map((group) => (
          <div className="workbench-stat" key={group.label}>
            <span>{group.label}</span>
            <strong>{group.count}</strong>
          </div>
        ))}
      </div>

      <div className="batch-panel">
        <div className="batch-panel-head">
          <div>
            <p className="eyebrow">Batch Apply</p>
            <h3>批量应用</h3>
          </div>
          <button type="button" onClick={toggleAll}>
            {selectedIds.size === records.length ? "取消全选" : "全选当前队列"}
          </button>
        </div>
        <div className="batch-form-grid">
          <label>
            中文名
            <input
              list="common-name-suggestions"
              value={batchForm.commonName}
              onChange={(event) => setBatchForm((current) => ({ ...current, commonName: event.target.value }))}
              placeholder="留空则不改"
            />
          </label>
          <label>
            拉丁名
            <input
              className="scientific-input"
              list="scientific-name-suggestions"
              value={batchForm.scientificName}
              onChange={(event) => setBatchForm((current) => ({ ...current, scientificName: event.target.value }))}
              placeholder="留空则不改"
            />
          </label>
          <label className="batch-classification">
            分类
            <ClassificationTreePicker
              nodes={classificationTree}
              selectedId={batchForm.classificationId}
              expandedIds={expandedClassifications}
              onToggle={toggleClassification}
              onSelect={(option) =>
                setBatchForm((current) => ({
                  ...current,
                  classificationId: option.id,
                  identificationStatus: current.identificationStatus || option.identificationStatus,
                }))
              }
            />
          </label>
          <label>
            鉴定状态
            <select
              value={batchForm.identificationStatus}
              onChange={(event) => setBatchForm((current) => ({ ...current, identificationStatus: event.target.value as IdentificationStatus | "" }))}
            >
              <option value="">不修改</option>
              <option value="待鉴定">待鉴定</option>
              <option value="疑似">疑似</option>
              <option value="粗分类">粗分类</option>
              <option value="已鉴定">已鉴定</option>
            </select>
          </label>
          <label>
            代表图
            <select
              value={batchForm.markFeatured}
              onChange={(event) => setBatchForm((current) => ({ ...current, markFeatured: event.target.value as "" | "true" | "false" }))}
            >
              <option value="">不修改</option>
              <option value="true">设为代表图</option>
              <option value="false">取消代表图</option>
            </select>
          </label>
        </div>
        {error ? <div className="form-error">{error}</div> : null}
        <div className="batch-actions">
          <span>已选择 {selectedIds.size} 张</span>
          <button className="save-button" type="button" onClick={applyBatch} disabled={isSaving}>
            <Save size={16} />
            {isSaving ? "保存中..." : "应用到所选照片"}
          </button>
        </div>
      </div>

      <datalist id="common-name-suggestions">
        {nameSuggestions.commonNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <datalist id="scientific-name-suggestions">
        {nameSuggestions.scientificNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {records.length ? (
        <div className="photo-grid">
          {records.map((record) => (
            <article className={`selectable-card ${selectedIds.has(record.id) ? "selected" : ""}`} key={record.id}>
              <label className="select-card-check">
                <input checked={selectedIds.has(record.id)} onChange={() => toggleSelected(record.id)} type="checkbox" />
                选择
              </label>
              <PhotoCard record={record} onSelect={onSelect} />
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">目前没有需要整理的照片。</div>
      )}
    </section>
  );
}
