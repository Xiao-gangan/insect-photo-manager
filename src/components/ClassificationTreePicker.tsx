import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ClassificationOption, ClassificationTreeNode } from "../types";
import { renderTaxonLabel } from "../utils";

function nodeMatchesSearch(node: ClassificationTreeNode, term: string): boolean {
  if (node.label.toLowerCase().includes(term)) return true;
  return node.children?.some((child) => nodeMatchesSearch(child, term)) ?? false;
}

function filterTree(nodes: ClassificationTreeNode[], term: string): ClassificationTreeNode[] {
  return nodes
    .filter((node) => nodeMatchesSearch(node, term))
    .map((node) => ({
      ...node,
      children: node.children ? filterTree(node.children, term) : undefined,
    }));
}

function collectMatchingAncestors(nodes: ClassificationTreeNode[], term: string, expanded: Set<string>): void {
  for (const node of nodes) {
    if (node.children?.some((child) => nodeMatchesSearch(child, term))) {
      expanded.add(node.id);
      collectMatchingAncestors(node.children, term, expanded);
    }
  }
}

function TreeLevel({
  nodes,
  selectedId,
  expandedIds,
  onToggle,
  onSelect,
  depth,
}: {
  nodes: ClassificationTreeNode[];
  selectedId: string;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (option: ClassificationOption) => void;
  depth: number;
}) {
  return (
    <div className={depth === 0 ? "classification-picker" : "classification-picker-nested"}>
      {nodes.map((node) => {
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = expandedIds.has(node.id);
        const isSelected = node.option?.id === selectedId;
        return (
          <div key={node.id}>
            <button
              className={`classification-node ${isSelected ? "selected" : ""}`}
              style={{ paddingLeft: `${10 + depth * 17}px` }}
              type="button"
              onClick={() => {
                if (node.option) onSelect(node.option);
                if (hasChildren) onToggle(node.id);
              }}
            >
              <span className={`node-chevron ${hasChildren ? "" : "empty"} ${isExpanded ? "expanded" : ""}`}>
                <ChevronRight size={14} />
              </span>
              <span>{renderTaxonLabel(node.label)}</span>
            </button>
            {node.children && isExpanded ? (
              <TreeLevel
                nodes={node.children}
                selectedId={selectedId}
                expandedIds={expandedIds}
                onToggle={onToggle}
                onSelect={onSelect}
                depth={depth + 1}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function ClassificationTreePicker({
  nodes,
  selectedId,
  expandedIds,
  onToggle,
  onSelect,
}: {
  nodes: ClassificationTreeNode[];
  selectedId: string;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (option: ClassificationOption) => void;
  depth?: number;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const normalizedTerm = searchTerm.trim().toLowerCase();

  const visibleNodes = useMemo(
    () => (normalizedTerm ? filterTree(nodes, normalizedTerm) : nodes),
    [nodes, normalizedTerm],
  );

  const effectiveExpandedIds = useMemo(() => {
    if (!normalizedTerm) return expandedIds;
    const merged = new Set(expandedIds);
    collectMatchingAncestors(nodes, normalizedTerm, merged);
    return merged;
  }, [nodes, normalizedTerm, expandedIds]);

  return (
    <div className="classification-picker-wrapper">
      <div className="classification-search">
        <Search size={14} />
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索分类..."
        />
      </div>
      <TreeLevel
        nodes={visibleNodes}
        selectedId={selectedId}
        expandedIds={effectiveExpandedIds}
        onToggle={onToggle}
        onSelect={onSelect}
        depth={0}
      />
    </div>
  );
}
