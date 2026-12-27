import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { TreeNodePerson } from "../lib/people";
import { foldSearchText } from "../lib/search";
import {
  connectorPath,
  computeLayout,
  BOX_W,
  BOX_H,
  type Layout,
} from "../lib/tree-layout";
import { TreeControls, TreeZoomControls } from "./tree/TreeControls";
import { TreePersonCard } from "./tree/TreePersonCard";
import { TreeSearch } from "./tree/TreeSearch";
import { ancestorsOf, descendantsOf, revealPathOf } from "./tree/relationships";
import { useBranchMode } from "./tree/useBranchMode";
import { useTreeData } from "./tree/useTreeData";
import { useTreeViewport } from "./tree/useTreeViewport";

export interface TreeLabels {
  hint: string;
  collapse: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
  overview: string;
  fullscreen: string;
  exitFullscreen: string;
  expandAll: string;
  collapseAll: string;
  living: string;
  deceased: string;
  born: string;
  died: string;
  bornFemale: string;
  diedFemale: string;
  birthplace: string;
  female: string;
  male: string;
  search: string;
  searchPlaceholder: string;
  searchEmpty: string;
  center: string;
  loading: string;
  branchMode: string;
  showAll: string;
  /** "+{n} more" / "još {n}" — {n} is replaced */
  showMore: string;
  otherSurname: string;
  loadError: string;
  treeRegion: string;
  keyboardHelp: string;
}

interface Props {
  people?: TreeNodePerson[];
  dataUrl?: string;
  labels: TreeLabels;
  basePath: string; // "/people" (bs) or "/en/people" (en)
}

// Side branches collapsed by default to keep the main lineage readable.
const DEFAULT_COLLAPSED = ["izo-stariji", "resid", "himzo", "pasa"];

const EMPTY_LAYOUT: Layout = {
  nodes: [],
  marriages: [],
  links: [],
  toggles: [],
  width: 1,
  height: 1,
};

export default function FamilyTree({
  people: initialPeople = [],
  dataUrl,
  labels,
  basePath,
}: Props) {
  const { people, loading, failed } = useTreeData(initialPeople, dataUrl);
  const { branchTarget, branchSet, treePeople, branchPerson, clearBranch: clearBranchMode } =
    useBranchMode(people);
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(DEFAULT_COLLAPSED),
  );
  const layout = useMemo(
    () => (treePeople.length ? computeLayout(treePeople, collapsed) : EMPTY_LAYOUT),
    [treePeople, collapsed],
  );

  // Bumped by "expand all" / "collapse all", which change the whole picture.
  const [fitRequest, setFitRequest] = useState(0);
  const viewportFitKey = `${
    branchSet ? `${branchTarget}:${branchSet.size}` : `all:${treePeople.length}`
  }:${fitRequest}`;
  const {
    containerRef,
    sceneRef,
    zoomLabelRef,
    overview,
    setTransform,
    ready,
    isDragging,
    fit,
    zoomBy,
    onKeyDown,
    revealElement,
    wheelTargetRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onClickCapture,
  } = useTreeViewport(layout, viewportFitKey, branchPerson?.id ?? null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hoverEnabled, setHoverEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [urlFocusHandled, setUrlFocusHandled] = useState(false);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const moveDomFocus = useRef(false);
  const toggleAnchor = useRef<{ id: string; x: number; y: number } | null>(null);

  // The hovered person's bloodline (ancestors + descendants + self), or null.
  const lineage = useMemo(() => {
    if (!hoverEnabled || !hovered) return null;
    return new Set([
      hovered,
      ...ancestorsOf(hovered, people),
      ...descendantsOf(hovered, people),
    ]);
  }, [hoverEnabled, hovered, people]);

  const nodeDim = (id: string) => (lineage && !lineage.has(id) ? 0.22 : 1);
  const detailLabels = useMemo(
    () => ({
      born: labels.born,
      died: labels.died,
      bornFemale: labels.bornFemale,
      diedFemale: labels.diedFemale,
      birthplace: labels.birthplace,
    }),
    [labels],
  );
  const onCardHover = useCallback(
    (id: string, on: boolean) => {
      if (hoverEnabled) setHovered(on ? id : null);
    },
    [hoverEnabled],
  );

  useEffect(() => {
    if (urlFocusHandled || !people.length) return;
    setUrlFocusHandled(true);
    // A branch opens with all descendants. Ordinary focus reveals only its path.
    const params = new URLSearchParams(window.location.search);
    const focus = params.get("focus");
    const id = treePeople.find((person) => person.id === focus)?.id ?? branchPerson?.id;
    if (!id) return;
    const path = revealPathOf(id, people);
    setCollapsed((prev) => {
      if (branchPerson) return new Set<string>();
      const next = new Set(prev);
      for (const a of path) next.delete(a);
      return next;
    });
    setFocusTarget(id);
  }, [people, treePeople, branchPerson, urlFocusHandled]);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    syncFullscreen();
    // iPhone Safari has no element fullscreen, so the button would do nothing.
    setCanFullscreen(document.fullscreenEnabled);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncHover = () => {
      setHoverEnabled(media.matches);
      if (!media.matches) setHovered(null);
    };
    syncHover();
    media.addEventListener("change", syncHover);
    return () => media.removeEventListener("change", syncHover);
  }, []);

  // Keep a selected person or branch when switching languages and views.
  useEffect(() => {
    if (!urlFocusHandled || focusTarget || !people.length) return;
    const url = new URL(location.href);
    if (highlight && highlight !== branchTarget) url.searchParams.set("focus", highlight);
    else url.searchParams.delete("focus");
    if (branchPerson) url.searchParams.set("branch", branchPerson.id);
    else url.searchParams.delete("branch");
    if (url.href !== location.href) history.replaceState(history.state, "", url);
    for (const link of document.querySelectorAll<HTMLAnchorElement>(".view-mode-toggle a, .lang-switch")) {
      const dest = new URL(link.href);
      dest.search = url.search;
      link.href = dest.href;
    }
  }, [highlight, branchPerson, branchTarget, focusTarget, people.length, urlFocusHandled]);

  const focusPerson = (id: string) => {
    const path = revealPathOf(id, people);
    setCollapsed((prev) => {
      const next = new Set(prev);
      for (const a of path) next.delete(a);
      return next;
    });
    moveDomFocus.current = true;
    setFocusTarget(id);
    setSearchQuery("");
  };

  // Center + highlight the focused node once the layout has revealed it.
  useEffect(() => {
    if (!focusTarget) return;
    const el = wheelTargetRef.current;
    if (!el) return;
    const n = layout.nodes.find((nd) => nd.person.id === focusTarget);
    if (!n) return; // path still expanding — re-runs when layout updates
    const k = 0.95;
    const cx = n.x + BOX_W / 2;
    const cy = n.y + BOX_H / 2;
    setTransform({ k, x: el.clientWidth / 2 - cx * k, y: el.clientHeight / 2 - cy * k });
    setHighlight(focusTarget);
    setFocusTarget(null);
    if (moveDomFocus.current) {
      moveDomFocus.current = false;
      // The search result that held focus disappears with the results list.
      const target = focusTarget;
      requestAnimationFrame(() => {
        el.querySelector<HTMLElement>(`a[href$="/${target}"]`)?.focus({ preventScroll: true });
      });
    }
  }, [focusTarget, layout, setTransform]);

  const toggle = useCallback((id: string) => {
    const node = layoutRef.current.nodes.find((n) => n.person.id === id);
    toggleAnchor.current = node ? { id, x: node.x, y: node.y } : null;
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  // Re-laying out moves every card; keep the toggled person under the pointer.
  useLayoutEffect(() => {
    const anchor = toggleAnchor.current;
    if (!anchor) return;
    toggleAnchor.current = null;
    const node = layout.nodes.find((n) => n.person.id === anchor.id);
    if (!node) return;
    const dx = node.x - anchor.x;
    const dy = node.y - anchor.y;
    if (dx || dy) {
      setTransform((t) => ({ ...t, x: t.x - dx * t.k, y: t.y - dy * t.k }));
    }
  }, [layout, setTransform]);

  const collapseAll = () => {
    const full = collapsed.size ? computeLayout(treePeople, new Set()) : layout;
    setCollapsed(new Set(full.toggles.map((toggle) => toggle.anchorId)));
    setFitRequest((n) => n + 1);
  };
  const expandAll = () => {
    setCollapsed(new Set());
    setFitRequest((n) => n + 1);
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el || !document.fullscreenEnabled) return;
    try {
      if (document.fullscreenElement === el) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      // Some browsers reject fullscreen without a direct user gesture.
    }
  };

  const searchIndex = useMemo(() => treePeople.map((person) => ({
    person,
    fields: [person.name, person.treeName, person.nickname, person.tagline, person.lifespan, person.birthplace]
      .map((value) => foldSearchText(value ?? "")),
  })), [treePeople]);
  const normalizedSearch = foldSearchText(searchQuery.trim());
  const searchResults = useMemo(() => {
    if (!normalizedSearch) return [];
    // A person's own name takes precedence over mentions in relatives’ descriptions.
    const direct: TreeNodePerson[] = [];
    const mentions: TreeNodePerson[] = [];
    for (const { person, fields } of searchIndex) {
      const index = fields.findIndex((field) => field.includes(normalizedSearch));
      if (index < 0) continue;
      (index < 3 ? direct : mentions).push(person);
      if (direct.length === 20) break;
    }
    return direct.concat(mentions).slice(0, 20);
  }, [normalizedSearch, searchIndex]);
  const branchLabel = branchPerson
    ? labels.branchMode.replace("{name}", branchPerson.name)
    : "";
  const clearBranch = () => {
    clearBranchMode();
    setHighlight(null);
    setCollapsed(new Set(DEFAULT_COLLAPSED));
    setSearchQuery("");
  };

  return (
    <div
      ref={containerRef}
      role="group"
      tabIndex={0}
      aria-label={labels.treeRegion}
      aria-describedby="tree-keyboard-help"
      onKeyDown={(event) => {
        onKeyDown(event);
        if (event.key === "0" && event.defaultPrevented) setHighlight(null);
      }}
      onFocusCapture={(event) => {
        const card = event.target as Element;
        if (card.matches("foreignObject :focus-visible")) revealElement(card);
      }}
      className="tree-shell"
    >
      <p id="tree-keyboard-help" className="sr-only">
        {labels.keyboardHelp}
      </p>

      {loading && (
        <div className="tree-loading" role="status">
          {labels.loading}
        </div>
      )}

      {failed && (
        <div className="tree-loading" role="alert">
          {labels.loadError}
        </div>
      )}

      <div className="tree-toolbar">
        <TreeSearch
          labels={labels}
          query={searchQuery}
          normalizedQuery={normalizedSearch}
          results={searchResults}
          onQueryChange={setSearchQuery}
          onFocusPerson={focusPerson}
        />
        <TreeControls
          labels={labels}
          isFullscreen={isFullscreen}
          canFullscreen={canFullscreen}
          onExpandAll={expandAll}
          onCollapseAll={collapseAll}
          onToggleFullscreen={toggleFullscreen}
        />
      </div>
      {branchPerson && (
        <div className="tree-branch-banner">
          <span>{branchLabel}</span>
          <button type="button" onClick={clearBranch}>
            {labels.showAll}
          </button>
        </div>
      )}

      <div className="tree-paper">
        <svg
          ref={wheelTargetRef}
          className="tree-canvas"
          style={{
            cursor: isDragging ? "grabbing" : "grab",
            opacity: ready ? 1 : 0,
            transition: "opacity 0.25s ease",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
        >
          <g ref={sceneRef}>
            <TreeEdges layout={layout} lineage={lineage} />
            {layout.nodes.map((n) => (
              <TreePersonCard
                key={n.person.id}
                node={n}
                basePath={basePath}
                livingLabel={labels.living}
                detailLabels={detailLabels}
                highlighted={(highlight ?? branchPerson?.id ?? "avdikadija") === n.person.id}
                dim={nodeDim(n.person.id)}
                onHoverChange={onCardHover}
              />
            ))}
            <TreeToggles
              toggles={layout.toggles}
              showMoreLabel={labels.showMore}
              collapseLabel={labels.collapse}
              onToggle={toggle}
            />
          </g>
        </svg>
      </div>
      <div className="tree-bottom">
        <div className="tree-legend">
          <span className="flex items-center gap-2">
            <span className="tree-legend-dot tree-legend-dot-female" />
            {labels.female}
          </span>
          <span className="flex items-center gap-2">
            <span className="tree-legend-dot tree-legend-dot-male" />
            {labels.male}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {labels.living}
          </span>
          <span className="flex items-center gap-2">
            <span className="tree-legend-dot tree-legend-dot-other" />
            {labels.otherSurname}
          </span>
        </div>
        <p className="tree-hint">{labels.hint}</p>
        <TreeZoomControls
          labels={labels}
          zoomLabelRef={zoomLabelRef}
          onZoomIn={() => zoomBy(1.25)}
          onZoomOut={() => zoomBy(0.8)}
          onReset={() => { setHighlight(null); fit(); }}
          onOverview={overview}
        />
      </div>
    </div>
  );
}

const MARRIAGE_YEAR_LINE = 12;

const marriageLabel = (married?: string, divorced?: string) => {
  if (married && divorced) return `${married} - ${divorced}`;
  return married || divorced || "";
};

/** Connectors only change with the layout or the hovered lineage, not on pan. */
const TreeEdges = memo(function TreeEdges({
  layout,
  lineage,
}: {
  layout: Layout;
  lineage: Set<string> | null;
}) {
  const linkDim = (a: string, b: string) =>
    lineage && !(lineage.has(a) && lineage.has(b)) ? 0.12 : 1;
  const marriageDim = (a: string, b: string) =>
    lineage && !(lineage.has(a) || lineage.has(b)) ? 0.12 : 1;

  return (
    <>
      {layout.toggles.map((toggle) => toggle.collapsed && toggle.couple && (
        <path key={toggle.anchorId} d={`M${toggle.x},${toggle.y - BOX_H / 2} V${toggle.y}`}
          stroke="var(--color-branch)" strokeWidth={2} />
      ))}
      {layout.links.map((l, i) => (
        <path
          key={`l${i}`}
          d={connectorPath(l)}
          fill="none"
          stroke="var(--color-branch)"
          strokeWidth={2}
          strokeLinejoin="round"
          opacity={linkDim(l.fromId, l.toId)}
          style={{ transition: "opacity 0.2s ease" }}
        />
      ))}
      {layout.marriages.map((m, i) => {
        const label = marriageLabel(m.married, m.divorcedDate);
        // The gap between spouses fits one year, so a range is stacked.
        const years = [m.married, m.divorcedDate].filter(Boolean);
        return (
          <g
            key={`m${i}`}
            className="tree-marriage-link"
            opacity={marriageDim(m.aId, m.bId)}
            style={{ transition: "opacity 0.2s ease" }}
          >
            {label && <title>{label}</title>}
            {label && (
              <line
                className="tree-marriage-hitbox"
                x1={m.x1}
                y1={m.y}
                x2={m.x2}
                y2={m.y}
                stroke="transparent"
                strokeWidth={24}
              />
            )}
            <line
              x1={m.x1}
              y1={m.y}
              x2={m.x2}
              y2={m.y}
              stroke="var(--color-branch)"
              strokeWidth={2.5}
              strokeDasharray={m.divorced ? "5 5" : undefined}
            />
            {years.map((year, line) => (
              <text
                key={line}
                x={(m.x1 + m.x2) / 2}
                y={m.y - 8 - (years.length - 1 - line) * MARRIAGE_YEAR_LINE}
                textAnchor="middle"
                className="tree-marriage-label"
              >
                {year}
              </text>
            ))}
          </g>
        );
      })}
    </>
  );
});

const TreeToggles = memo(function TreeToggles({
  toggles,
  showMoreLabel,
  collapseLabel,
  onToggle,
}: {
  toggles: Layout["toggles"];
  showMoreLabel: string;
  collapseLabel: string;
  onToggle: (id: string) => void;
}) {
  return (
    <>
      {toggles.map((tg) => {
        const moreLabel = showMoreLabel.replace("{n}", String(tg.count));
        return (
          <foreignObject
            key={`t${tg.anchorId}`}
            x={tg.x - 42}
            y={tg.y - 11}
            width={84}
            height={24}
          >
            <div className="flex h-full w-full items-center justify-center">
              <button
                type="button"
                aria-label={tg.collapsed ? moreLabel : collapseLabel}
                aria-expanded={!tg.collapsed}
                data-tree-control
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onToggle(tg.anchorId)}
                className="tree-toggle"
              >
                {tg.collapsed ? moreLabel : "\u2212"}
              </button>
            </div>
          </foreignObject>
        );
      })}
    </>
  );
});
