import type { RefObject } from "react";
import type { TreeLabels } from "../FamilyTree";

const paths = {
  expand: "M7 9l5-5 5 5M7 15l5 5 5-5",
  collapse: "M7 4l5 5 5-5M7 20l5-5 5 5",
  fullscreen: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  exit: "M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  reset: "M3 5v6h6M3 11a9 9 0 1 1 2 7",
  fit: "M4 9V5h4m8 0h4v4M4 15v4h4m8 0h4v-4M8 9h8v6H8z",
  search: "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5",
  enter: "M20 5v10H4m5-5-5 5 5 5",
};

export function TreeIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

interface ActionProps {
  label: string;
  icon: keyof typeof paths;
  onClick: () => void;
  showLabel?: boolean;
}

function Action({ label, icon, onClick, showLabel }: ActionProps) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <TreeIcon name={icon} />
      {showLabel && <span>{label}</span>}
    </button>
  );
}

interface TreeControlsProps {
  labels: TreeLabels;
  isFullscreen: boolean;
  canFullscreen: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onToggleFullscreen: () => void;
}

export function TreeControls({
  labels, isFullscreen, canFullscreen, onExpandAll, onCollapseAll, onToggleFullscreen,
}: TreeControlsProps) {
  return (
    <div className="tree-controls">
      <Action icon="expand" label={labels.expandAll} onClick={onExpandAll} showLabel />
      <Action icon="collapse" label={labels.collapseAll} onClick={onCollapseAll} showLabel />
      {canFullscreen && (
        <Action icon={isFullscreen ? "exit" : "fullscreen"} onClick={onToggleFullscreen}
          label={isFullscreen ? labels.exitFullscreen : labels.fullscreen} showLabel />
      )}
    </div>
  );
}

interface TreeZoomControlsProps {
  labels: TreeLabels;
  zoomLabelRef: RefObject<HTMLSpanElement | null>;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onOverview: () => void;
}

export function TreeZoomControls({
  labels, zoomLabelRef, onZoomIn, onZoomOut, onReset, onOverview,
}: TreeZoomControlsProps) {
  return (
    <div className="tree-zoom">
      <Action icon="minus" label={labels.zoomOut} onClick={onZoomOut} />
      <span ref={zoomLabelRef} />
      <Action icon="plus" label={labels.zoomIn} onClick={onZoomIn} />
      <Action icon="reset" label={labels.reset} onClick={onReset} />
      <Action icon="fit" label={labels.overview} onClick={onOverview} />
    </div>
  );
}
