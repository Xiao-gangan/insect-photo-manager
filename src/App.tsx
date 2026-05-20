import { Archive, Camera, ChevronRight, Database, Eye, EyeOff, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import mainBackground from "./assets/main-bio-background.png";
import sidebarBackground from "./assets/sidebar-bio-background.png";
import topbarBanner from "./assets/topbar-bio-banner.png";
import BackupManager from "./components/BackupManager";
import CurationWorkbench from "./components/CurationWorkbench";
import DetailView from "./components/DetailView";
import PhotoCard from "./components/PhotoCard";
import TaxonomyManager from "./components/TaxonomyManager";
import TaxonList from "./components/TaxonList";
import { baseTaxonTree, buildTaxonomy, collectDefaultExpandedTaxa, flattenTaxa, taxonMatchesRecord } from "./taxonomy";
import type { BackupRecord, CustomTaxonEntry, ManualOverride, ManualOverrides, PhotoIndex, PhotoRecord } from "./types";
import { applyOverrides, isHiddenRecord, isNonTargetRecord, isPhotoNumberQuery, matchesPhotoSearch, needsCuration, uniqueFilled } from "./utils";

export default function App() {
  const [index, setIndex] = useState<PhotoIndex | null>(null);
  const [overrides, setOverrides] = useState<ManualOverrides>({});
  const [customTaxa, setCustomTaxa] = useState<CustomTaxonEntry[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [activeTaxon, setActiveTaxon] = useState("all");
  const [expandedTaxa, setExpandedTaxa] = useState<Set<string>>(() => new Set(collectDefaultExpandedTaxa(baseTaxonTree)));
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(() => new URLSearchParams(window.location.search).get("photo"));
  const [notice, setNotice] = useState("");
  const [viewMode, setViewMode] = useState<"gallery" | "taxonomy" | "workbench" | "backups">("gallery");
  const [showNonTarget, setShowNonTarget] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/data/photo-index.json").then((response) => {
        if (!response.ok) throw new Error("请先运行 npm.cmd run generate:library 生成图鉴索引");
        return response.json() as Promise<PhotoIndex>;
      }),
      fetch("/api/manual-overrides").then((response) => {
        if (!response.ok) return {};
        return response.json() as Promise<ManualOverrides>;
      }),
      fetch("/api/custom-taxonomy").then((response) => {
        if (!response.ok) return [];
        return response.json() as Promise<CustomTaxonEntry[]>;
      }),
      fetch("/api/backups").then((response) => {
        if (!response.ok) return [];
        return response.json() as Promise<BackupRecord[]>;
      }),
    ])
      .then(([nextIndex, nextOverrides, nextCustomTaxa, nextBackups]) => {
        setIndex(nextIndex);
        setOverrides(nextOverrides);
        setCustomTaxa(nextCustomTaxa);
        setBackups(nextBackups);
      })
      .catch((error) => setNotice(error instanceof Error ? error.message : "索引加载失败"));
  }, []);

  const taxonomy = useMemo(() => buildTaxonomy(customTaxa), [customTaxa]);
  const flatTaxa = useMemo(() => flattenTaxa(taxonomy.taxonTree), [taxonomy.taxonTree]);
  const activeNode = flatTaxa.find((node) => node.id === activeTaxon) ?? flatTaxa[0];
  const records = useMemo(
    () => applyOverrides(index?.records ?? [], overrides).map((record, index) => ({ ...record, catalogNumber: String(index + 1).padStart(4, "0") })),
    [index, overrides],
  );
  const selectedRecord = selectedId ? records.find((record) => record.id === selectedId) ?? null : null;
  const visibleRecords = useMemo(() => records.filter((record) => !isHiddenRecord(record)), [records]);
  const hiddenRecords = useMemo(() => records.filter(isHiddenRecord), [records]);
  const isHiddenView = activeTaxon === "hidden-records";
  const workbenchRecords = useMemo(() => visibleRecords.filter(needsCuration), [visibleRecords]);
  const activeTaxonShowsNonTarget = ["non-target-records", "landscape-records", "people-records", "plant-records"].includes(activeTaxon);
  const nameSuggestions = useMemo(
    () => ({
      commonNames: uniqueFilled(records.map((record) => record.commonName)),
      scientificNames: uniqueFilled(records.map((record) => record.scientificName)),
    }),
    [records],
  );

  useEffect(() => {
    const handlePopState = () => setSelectedId(new URLSearchParams(window.location.search).get("photo"));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    setExpandedTaxa((current) => new Set([...current, ...collectDefaultExpandedTaxa(taxonomy.taxonTree)]));
  }, [taxonomy.taxonTree]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const sourceRecords = isHiddenView ? hiddenRecords : visibleRecords;
    return sourceRecords.filter((record) => {
      if (!showNonTarget && !activeTaxonShowsNonTarget && !isPhotoNumberQuery(normalizedQuery) && isNonTargetRecord(record)) return false;
      const matchesTaxon = isHiddenView || isPhotoNumberQuery(normalizedQuery) || taxonMatchesRecord(activeNode, record);
      if (!matchesTaxon) return false;
      if (!normalizedQuery) return true;
      return matchesPhotoSearch(record, normalizedQuery);
    });
  }, [activeNode, activeTaxonShowsNonTarget, hiddenRecords, isHiddenView, query, showNonTarget, visibleRecords]);
  const detailRecords = selectedRecord && filtered.some((record) => record.id === selectedRecord.id) ? filtered : visibleRecords;
  const selectedIndex = selectedRecord ? detailRecords.findIndex((record) => record.id === selectedRecord.id) : -1;
  const previousRecord = selectedIndex > 0 ? detailRecords[selectedIndex - 1] : null;
  const nextRecord = selectedIndex >= 0 && selectedIndex < detailRecords.length - 1 ? detailRecords[selectedIndex + 1] : null;
  const activeTitle = isHiddenView ? "已移出图鉴" : activeNode.label;

  const saveOverride = async (id: string, override: ManualOverride) => {
    const response = await fetch("/api/manual-overrides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, override }),
    });
    const payload = (await response.json().catch(() => null)) as { overrides?: ManualOverrides; error?: string } | null;
    if (!response.ok) throw new Error(payload?.error ?? "保存失败");
    const nextOverrides = payload?.overrides ?? { ...overrides, [id]: override };
    setOverrides(nextOverrides);
    fetch("/api/backups")
      .then((response) => (response.ok ? response.json() : []))
      .then((nextBackups: BackupRecord[]) => setBackups(nextBackups))
      .catch(() => undefined);
    setNotice("修改已保存到 data/manual-overrides.json，保存前已自动备份。");
  };

  const saveBatchOverrides = async (nextOverrides: ManualOverrides) => {
    const response = await fetch("/api/manual-overrides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ overrides: nextOverrides }),
    });
    const payload = (await response.json().catch(() => null)) as { overrides?: ManualOverrides; error?: string } | null;
    if (!response.ok) throw new Error(payload?.error ?? "批量保存失败");
    const mergedOverrides = payload?.overrides ?? { ...overrides, ...nextOverrides };
    setOverrides(mergedOverrides);
    fetch("/api/backups")
      .then((response) => (response.ok ? response.json() : []))
      .then((nextBackups: BackupRecord[]) => setBackups(nextBackups))
      .catch(() => undefined);
    setNotice(`已批量保存 ${Object.keys(nextOverrides).length} 张照片，保存前已自动备份。`);
  };

  const setRecordHidden = async (id: string, hidden: boolean) => {
    const nextOverride: ManualOverride = { ...(overrides[id] ?? {}), hidden };
    if (!hidden) delete nextOverride.hidden;
    await saveOverride(id, nextOverride);
    setActiveTaxon(hidden ? "hidden-records" : "all");
    setSelectedId(null);
    setViewMode("gallery");
    const url = new URL(window.location.href);
    url.searchParams.delete("photo");
    window.history.pushState({}, "", url);
    setNotice(hidden ? "已移出图鉴，可在左侧“已移出图鉴”里恢复。" : "已恢复到图鉴。");
  };

  const saveCustomTaxa = async (entries: CustomTaxonEntry[]) => {
    const response = await fetch("/api/custom-taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries }),
    });
    const payload = (await response.json().catch(() => null)) as { entries?: CustomTaxonEntry[]; error?: string } | null;
    if (!response.ok) throw new Error(payload?.error ?? "分类保存失败");
    const nextEntries = payload?.entries ?? entries;
    setCustomTaxa(nextEntries);
    fetch("/api/backups")
      .then((response) => (response.ok ? response.json() : []))
      .then((nextBackups: BackupRecord[]) => setBackups(nextBackups))
      .catch(() => undefined);
    setNotice("分类目录已保存到 data/custom-taxonomy.json。");
  };

  const deleteBackup = async (name: string) => {
    const response = await fetch(`/api/backups?name=${encodeURIComponent(name)}`, { method: "DELETE" });
    const payload = (await response.json().catch(() => null)) as { backups?: BackupRecord[]; error?: string } | null;
    if (!response.ok) throw new Error(payload?.error ?? "删除备份失败");
    setBackups(payload?.backups ?? backups.filter((backup) => backup.name !== name));
    setNotice(`已删除备份 ${name}。`);
  };

  const openRecord = (record: PhotoRecord) => {
    const url = new URL(window.location.href);
    url.searchParams.set("photo", record.id);
    window.history.pushState({}, "", url);
    setSelectedId(record.id);
    setViewMode("gallery");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateRecord = (record: PhotoRecord) => {
    openRecord(record);
  };

  const closeRecord = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("photo");
    window.history.pushState({}, "", url);
    setSelectedId(null);
  };

  const openTaxonomyManager = () => {
    closeRecord();
    setViewMode("taxonomy");
  };

  const openWorkbench = () => {
    closeRecord();
    setViewMode("workbench");
  };

  const openBackupManager = () => {
    closeRecord();
    setViewMode("backups");
  };

  const toggleTaxon = (id: string) => {
    setExpandedTaxa((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="app-shell">
      <header className="topbar" style={{ backgroundImage: `linear-gradient(90deg, rgba(12, 23, 16, 0.78), rgba(12, 23, 16, 0.58)), url(${topbarBanner})` }}>
        <div className="brand-block">
          <p className="eyebrow">Macro Bio Atlas</p>
          <h1>小甘的生物图鉴</h1>
        </div>
        <div className="stats-strip">
          <span>
            <Database size={16} />
            {index?.totalJpg ?? 0} JPG
          </span>
          <span>
            <Camera size={16} />
            {index?.rawPairs ?? 0} RAW 配对
          </span>
          <span>
            <Sparkles size={16} />
            {filtered.length} 当前结果
          </span>
        </div>
        <div className="topbar-actions">
          <button type="button" onClick={viewMode === "taxonomy" ? () => setViewMode("gallery") : openTaxonomyManager}>
            {viewMode === "taxonomy" ? "返回图库" : "分类管理"}
          </button>
          <button type="button" onClick={viewMode === "backups" ? () => setViewMode("gallery") : openBackupManager}>
            {viewMode === "backups" ? "返回图库" : "备份管理"}
          </button>
        </div>
      </header>

      {notice ? <div className="notice">{notice}</div> : null}

      <main className="layout" style={{ backgroundImage: `linear-gradient(rgba(247, 250, 243, 0.82), rgba(247, 250, 243, 0.9)), url(${mainBackground})` }}>
        <aside
          className="sidebar"
          style={{ backgroundImage: `linear-gradient(rgba(251, 252, 248, 0.88), rgba(251, 252, 248, 0.92)), url(${sidebarBackground})` }}
        >
          <div className="search-box">
            <Search size={17} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索名称、分类、相机..." />
          </div>
          <button className={`sidebar-toggle ${showNonTarget ? "active" : ""}`} type="button" onClick={() => setShowNonTarget((value) => !value)}>
            {showNonTarget ? <Eye size={15} /> : <EyeOff size={15} />}
            <span>{showNonTarget ? "显示非目标记录" : "隐藏非目标记录"}</span>
          </button>
          <TaxonList
            nodes={taxonomy.taxonTree}
            activeId={activeTaxon}
            records={visibleRecords}
            onSelect={(id) => {
              setActiveTaxon(id);
              setViewMode("gallery");
              setSelectedId(null);
            }}
            expandedIds={expandedTaxa}
            onToggle={toggleTaxon}
          />
          <div className="sidebar-tools">
            <button className={`taxon-button ${isHiddenView ? "active" : ""}`} type="button" onClick={() => {
              setActiveTaxon("hidden-records");
              setViewMode("gallery");
              setSelectedId(null);
            }}>
              <span className="taxon-label">
                <span className="node-chevron empty">
                  <Archive size={14} />
                </span>
                <span>已移出图鉴</span>
              </span>
              <span>{hiddenRecords.length}</span>
            </button>
            <button className={`taxon-button ${viewMode === "workbench" ? "active" : ""}`} type="button" onClick={openWorkbench}>
              <span className="taxon-label">
                <span className="node-chevron empty">
                  <ChevronRight size={14} />
                </span>
                <span>待整理工作台</span>
              </span>
              <span>{workbenchRecords.length}</span>
            </button>
          </div>
        </aside>

        {viewMode === "taxonomy" ? (
          <TaxonomyManager entries={customTaxa} taxonTree={taxonomy.taxonTree} onSave={saveCustomTaxa} onBack={() => setViewMode("gallery")} />
        ) : viewMode === "backups" ? (
          <BackupManager backups={backups} onBack={() => setViewMode("gallery")} onDeleteBackup={deleteBackup} />
        ) : viewMode === "workbench" ? (
          <CurationWorkbench
            records={workbenchRecords}
            classificationOptions={taxonomy.classificationOptions}
            classificationTree={taxonomy.classificationTree}
            nameSuggestions={nameSuggestions}
            onSelect={openRecord}
            onBatchSave={saveBatchOverrides}
          />
        ) : selectedRecord ? (
          <DetailView
            record={selectedRecord}
            classificationOptions={taxonomy.classificationOptions}
            classificationTree={taxonomy.classificationTree}
            nameSuggestions={nameSuggestions}
            onBack={closeRecord}
            onSaveOverride={saveOverride}
            onSetHidden={setRecordHidden}
            previousRecord={previousRecord}
            nextRecord={nextRecord}
            currentPosition={selectedIndex >= 0 ? selectedIndex + 1 : undefined}
            totalRecords={detailRecords.length}
            onNavigate={navigateRecord}
          />
        ) : (
          <section className="gallery">
            <div className="section-heading">
              <div>
                <p className="eyebrow">当前分类</p>
                <h2>{activeTitle}</h2>
              </div>
              <p>{filtered.length} 张照片</p>
            </div>
              {!isHiddenView && !showNonTarget && !activeTaxonShowsNonTarget ? <span className="filter-pill">已隐藏风景 / 人物 / 植物</span> : null}

            <div className="photo-grid">
              {filtered.map((record) => (
                <PhotoCard key={record.id} record={record} onSelect={openRecord} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
