import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import type { BackupRecord } from "../types";
import { formatDate, formatFileSize, isRecentBackup } from "../utils";

export default function BackupManager({
  backups,
  onBack,
  onDeleteBackup,
}: {
  backups: BackupRecord[];
  onBack: () => void;
  onDeleteBackup: (name: string) => Promise<void>;
}) {
  const [deletingName, setDeletingName] = useState("");
  const recentBackups = backups.filter(isRecentBackup);
  const expiredBackups = backups.filter((backup) => !isRecentBackup(backup));
  const totalSize = backups.reduce((sum, backup) => sum + backup.size, 0);

  const deleteBackup = async (name: string) => {
    setDeletingName(name);
    try {
      await onDeleteBackup(name);
    } finally {
      setDeletingName("");
    }
  };

  const renderBackupList = (items: BackupRecord[], emptyText: string) =>
    items.length ? (
      <div className="backup-list">
        {items.map((backup) => (
          <article className="backup-card" key={backup.name}>
            <div>
              <h3>{backup.name}</h3>
              <p>
                {formatDate(backup.modifiedAt)} · {formatFileSize(backup.size)}
              </p>
            </div>
            <button type="button" onClick={() => deleteBackup(backup.name)} disabled={deletingName === backup.name}>
              {deletingName === backup.name ? "删除中..." : "删除这一份"}
            </button>
          </article>
        ))}
      </div>
    ) : (
      <div className="empty-state">{emptyText}</div>
    );

  return (
    <section className="backup-manager">
      <div className="detail-page-top">
        <button className="back-button" type="button" onClick={onBack}>
          <ArrowLeft size={17} />
          返回图库
        </button>
      </div>

      <div className="section-heading">
        <div>
          <p className="eyebrow">Backup Manager</p>
          <h2>备份管理</h2>
        </div>
        <p>
          {backups.length} 份备份 · {formatFileSize(totalSize)}
        </p>
      </div>

      <div className="backup-policy">
        <strong>保留策略</strong>
        <span>最近七天内的备份作为有效备份；超过七天的备份会在这里标记为过期。为了避免误删，目前只支持逐个删除。</span>
      </div>

      <div className="backup-section">
        <div className="section-heading compact">
          <h3>最近七天</h3>
          <p>{recentBackups.length} 份</p>
        </div>
        {renderBackupList(recentBackups, "最近七天内还没有备份。")}
      </div>

      <div className="backup-section">
        <div className="section-heading compact">
          <h3>已过期</h3>
          <p>{expiredBackups.length} 份</p>
        </div>
        {renderBackupList(expiredBackups, "没有超过七天的旧备份。")}
      </div>
    </section>
  );
}
