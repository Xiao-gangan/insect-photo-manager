import { ChevronRight } from "lucide-react";
import type { PhotoRecord, TaxonNode } from "../types";
import { renderSidebarTaxonLabel } from "../utils";
import { taxonMatchesRecord } from "../taxonomy";

export default function TaxonList({
  nodes,
  activeId,
  records,
  onSelect,
  expandedIds,
  onToggle,
  depth = 0,
}: {
  nodes: TaxonNode[];
  activeId: string;
  records: PhotoRecord[];
  onSelect: (id: string) => void;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  depth?: number;
}) {
  return (
    <div className="taxon-list">
      {nodes.map((node) => {
        const count = records.filter((record) => taxonMatchesRecord(node, record)).length;
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = expandedIds.has(node.id);
        return (
          <div key={node.id}>
            <button
              className={`taxon-button ${activeId === node.id ? "active" : ""}`}
              style={{ paddingLeft: `${12 + depth * 18}px` }}
              onClick={() => {
                onSelect(node.id);
                if (hasChildren) onToggle(node.id);
              }}
              type="button"
            >
              <span className="taxon-label">
                <span className={`node-chevron ${hasChildren ? "" : "empty"} ${isExpanded ? "expanded" : ""}`}>
                  <ChevronRight size={14} />
                </span>
                {renderSidebarTaxonLabel(node.label)}
              </span>
              <span>{count}</span>
            </button>
            {node.children && isExpanded ? (
              <TaxonList
                nodes={node.children}
                activeId={activeId}
                records={records}
                onSelect={onSelect}
                expandedIds={expandedIds}
                onToggle={onToggle}
                depth={depth + 1}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
