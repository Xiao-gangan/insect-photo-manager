import { ArrowLeft, ChevronRight, Save, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { CustomTaxonEntry, IdentificationStatus, TaxonNode } from "../types";
import { flattenTaxonPaths } from "../taxonomy";

function ParentPicker({
  choices,
  selectedId,
  onSelect,
}: {
  choices: Array<{ id: string; label: string; path: string[] }>;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selectedChoice = choices.find((c) => c.id === selectedId);

  const filtered = search.trim()
    ? choices.filter((c) => {
        const term = search.trim().toLowerCase();
        return c.label.toLowerCase().includes(term) || c.path.join(" > ").toLowerCase().includes(term);
      })
    : choices;

  return (
    <label>
      上级目录
      <div className="parent-picker">
        <button
          type="button"
          className="parent-picker-trigger"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{selectedChoice ? selectedChoice.path.join(" > ") || selectedChoice.label : "请选择"}</span>
          <ChevronRight size={14} style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.15s" }} />
        </button>
        {open ? (
          <div className="parent-picker-dropdown">
            <div className="classification-search">
              <Search size={14} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索上级目录..."
                autoFocus
              />
            </div>
            <div className="parent-picker-list">
              {filtered.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`parent-picker-option ${choice.id === selectedId ? "active" : ""}`}
                  onClick={() => {
                    onSelect(choice.id);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  {choice.path.join(" > ") || choice.label}
                </button>
              ))}
              {!filtered.length ? <div className="parent-picker-empty">无匹配结果</div> : null}
            </div>
          </div>
        ) : null}
      </div>
    </label>
  );
}

function cascadeTaxonPath(
  entries: CustomTaxonEntry[],
  parentId: string,
  parentTaxonPath: string[],
): CustomTaxonEntry[] {
  const result = entries.map((e) => ({ ...e }));
  const queue: Array<{ parentId: string; parentTaxonPath: string[] }> = [{ parentId, parentTaxonPath }];
  while (queue.length) {
    const current = queue.shift()!;
    for (let i = 0; i < result.length; i++) {
      if (result[i].parentId === current.parentId) {
        const newTaxonPath = [...current.parentTaxonPath, result[i].label];
        result[i] = { ...result[i], taxonPath: newTaxonPath };
        queue.push({ parentId: result[i].id, parentTaxonPath: newTaxonPath });
      }
    }
  }
  return result;
}

export default function TaxonomyManager({
  entries,
  taxonTree,
  onSave,
  onBack,
}: {
  entries: CustomTaxonEntry[];
  taxonTree: TaxonNode[];
  onSave: (entries: CustomTaxonEntry[]) => Promise<void>;
  onBack: () => void;
}) {
  const parentChoices = useMemo(() => flattenTaxonPaths(taxonTree).filter((node) => node.id !== "all"), [taxonTree]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    parentId: "animalia",
    commonName: "",
    scientificName: "",
    branch: "arthropods",
    coarseCategory: "",
    identificationStatus: "待鉴定" as IdentificationStatus,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [entrySearch, setEntrySearch] = useState("");

  const visibleParentChoices = parentChoices.filter((choice) => choice.id !== editingId);
  const selectedParent = visibleParentChoices.find((choice) => choice.id === form.parentId) ?? visibleParentChoices[0];
  const displayLabel = [form.commonName.trim(), form.scientificName.trim()].filter(Boolean).join(" ");
  const previewPath = [...(selectedParent?.path ?? []), displayLabel || "新分类"];

  const resetForm = () => {
    setEditingId(null);
    setForm({
      parentId: "animalia",
      commonName: "",
      scientificName: "",
      branch: "arthropods",
      coarseCategory: "",
      identificationStatus: "待鉴定",
    });
    setError("");
  };

  const editEntry = (entry: CustomTaxonEntry) => {
    setEditingId(entry.id);
    setForm({
      parentId: entry.parentId,
      commonName: entry.commonName,
      scientificName: entry.scientificName,
      branch: entry.branch,
      coarseCategory: entry.coarseCategory,
      identificationStatus: entry.identificationStatus,
    });
    setError("");
  };

  function collectDescendantIds(parentId: string): Set<string> {
    const ids = new Set<string>();
    const queue = [parentId];
    while (queue.length) {
      const pid = queue.shift()!;
      for (const entry of entries) {
        if (entry.parentId === pid && !ids.has(entry.id)) {
          ids.add(entry.id);
          queue.push(entry.id);
        }
      }
    }
    return ids;
  }

  const deleteEntry = async (id: string) => {
    const descendantIds = collectDescendantIds(id);
    descendantIds.add(id);
    const nextEntries = entries.filter((entry) => !descendantIds.has(entry.id));
    if (editingId && descendantIds.has(editingId)) resetForm();

    setIsSaving(true);
    try {
      await onSave(nextEntries);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "删除失败");
    } finally {
      setIsSaving(false);
    }
  };

  const saveEntry = async () => {
    const commonName = form.commonName.trim();
    const scientificName = form.scientificName.trim();
    if (!commonName) {
      setError("请先填写中文名。");
      return;
    }

    const parent = selectedParent ?? parentChoices[0];
    const label = [commonName, scientificName].filter(Boolean).join(" ");
    const nextEntry: CustomTaxonEntry = {
      id: editingId ?? `custom-${Date.now()}`,
      parentId: parent.id,
      commonName,
      scientificName,
      label,
      branch: form.branch,
      coarseCategory: form.coarseCategory.trim() || commonName,
      taxonPath: [...parent.path, label],
      identificationStatus: form.identificationStatus,
    };

    let nextEntries: CustomTaxonEntry[];
    if (editingId) {
      const oldEntry = entries.find((e) => e.id === editingId);
      nextEntries = entries.map((entry) => (entry.id === editingId ? nextEntry : entry));
      if (oldEntry && (oldEntry.parentId !== nextEntry.parentId || oldEntry.label !== nextEntry.label)) {
        nextEntries = cascadeTaxonPath(nextEntries, editingId, nextEntry.taxonPath);
      }
    } else {
      nextEntries = [...entries, nextEntry];
    }

    setIsSaving(true);
    try {
      await onSave(nextEntries);
      resetForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="taxonomy-manager">
      <div className="detail-page-top">
        <button className="back-button" type="button" onClick={onBack}>
          <ArrowLeft size={17} />
          返回图库
        </button>
      </div>

      <div className="section-heading">
        <div>
          <p className="eyebrow">Taxonomy Editor</p>
          <h2>分类目录管理</h2>
        </div>
        <p>{entries.length} 个自定义目录</p>
      </div>

      <div className="taxonomy-editor-grid">
        <form className="edit-form taxonomy-form" onSubmit={(event) => event.preventDefault()}>
          <ParentPicker
            choices={visibleParentChoices}
            selectedId={form.parentId}
            onSelect={(id) => setForm((current) => ({ ...current, parentId: id }))}
          />

          <div className="two-column-form">
            <label>
              中文名
              <input
                value={form.commonName}
                onChange={(event) => setForm((current) => ({ ...current, commonName: event.target.value }))}
                placeholder="例如：兰花螳螂"
              />
            </label>
            <label>
              拉丁名
              <input
                className="scientific-input"
                value={form.scientificName}
                onChange={(event) => setForm((current) => ({ ...current, scientificName: event.target.value }))}
                placeholder="例如：Hymenopus coronatus"
              />
            </label>
          </div>

          <div className="two-column-form">
            <label>
              分支
              <select value={form.branch} onChange={(event) => setForm((current) => ({ ...current, branch: event.target.value }))}>
                <option value="arthropods">节肢动物</option>
                <option value="reptiles">爬行动物</option>
                <option value="birds">鸟类</option>
                <option value="mollusks">软体动物</option>
                <option value="uncategorized">待分类</option>
              </select>
            </label>
            <label>
              粗分类显示
              <input
                value={form.coarseCategory}
                onChange={(event) => setForm((current) => ({ ...current, coarseCategory: event.target.value }))}
                placeholder="留空则使用中文名"
              />
            </label>
          </div>

          <label>
            默认鉴定状态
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

          <div className="taxonomy-preview">
            <span>路径预览</span>
            <strong>{previewPath.join(" > ")}</strong>
          </div>

          {error ? <div className="form-error">{error}</div> : null}

          <div className="form-actions">
            <button className="save-button" type="button" onClick={saveEntry} disabled={isSaving}>
              <Save size={16} />
              {isSaving ? "保存中..." : editingId ? "保存编辑" : "添加目录"}
            </button>
            {editingId ? (
              <button type="button" onClick={resetForm}>
                取消编辑
              </button>
            ) : null}
          </div>
        </form>

        <div className="custom-taxon-list">
          <div className="classification-search">
            <Search size={14} />
            <input
              value={entrySearch}
              onChange={(e) => setEntrySearch(e.target.value)}
              placeholder="搜索已有分类..."
            />
          </div>
          {entries.length ? (
            entries
              .filter((entry) => {
                if (!entrySearch.trim()) return true;
                const term = entrySearch.trim().toLowerCase();
                return (
                  entry.commonName.toLowerCase().includes(term) ||
                  entry.scientificName.toLowerCase().includes(term) ||
                  entry.taxonPath.join(" > ").toLowerCase().includes(term)
                );
              })
              .map((entry) => (
              <article className="custom-taxon-card" key={entry.id}>
                <div>
                  <h3>
                    <span>{entry.commonName}</span>
                    {entry.scientificName ? <span className="latin-text">{entry.scientificName}</span> : null}
                  </h3>
                  <p>{entry.taxonPath.join(" > ")}</p>
                </div>
                <div className="custom-taxon-actions">
                  <button type="button" onClick={() => editEntry(entry)}>
                    编辑
                  </button>
                  <button
                    className="delete-taxon-button"
                    type="button"
                    disabled={isSaving}
                    onClick={() => deleteEntry(entry.id)}
                    title={collectDescendantIds(entry.id).size ? "删除此项及其所有子分类" : "删除此项"}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">还没有自定义目录。先从左侧表单添加一个下级分类。</div>
          )}
        </div>
      </div>
    </section>
  );
}
