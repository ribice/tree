import { memo } from "react";
import { BOX_H, BOX_W, type PositionedPerson } from "../../lib/tree-layout";
import { treePersonTooltip, type TreeTooltipLabels } from "./tree-person-details";

interface TreePersonCardProps {
  node: PositionedPerson;
  basePath: string;
  livingLabel: string;
  detailLabels: TreeTooltipLabels;
  highlighted: boolean;
  dim: number;
  onHoverChange: (id: string, hovering: boolean) => void;
}

export const TreePersonCard = memo(function TreePersonCard({
  node,
  basePath,
  livingLabel,
  detailLabels,
  highlighted,
  dim,
  onHoverChange,
}: TreePersonCardProps) {
  const person = node.person;
  const displayName = person.treeName || person.name;
  const tooltip = treePersonTooltip(person, detailLabels);
  const sexClass =
    person.sex === "f"
      ? "tree-person-female"
      : person.sex === "m"
        ? "tree-person-male"
        : "";
  const membershipClass = person.ribicFamily
    ? "tree-person-ribic"
    : "tree-person-married-in";

  return (
    <foreignObject
      x={node.x}
      y={node.y}
      width={BOX_W}
      height={BOX_H}
      opacity={dim}
      style={{ transition: "opacity 0.2s ease" }}
    >
      <a
        href={`${basePath}/${person.id}`}
        title={tooltip}
        onMouseEnter={() => onHoverChange(person.id, true)}
        onMouseLeave={() => onHoverChange(person.id, false)}
        className={`tree-person-card group relative flex h-full w-full items-center gap-2 rounded-lg border bg-surface px-2.5 py-2 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg ${sexClass} ${membershipClass} ${
          highlighted
            ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-paper"
            : "border-line"
        }`}
      >
        {person.living && (
          <span
            className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-surface"
            title={livingLabel}
          />
        )}
        <span
          className={`tree-person-avatar flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-base font-semibold ring-1 transition ${sexClass} ${membershipClass}`}
        >
          {person.photo ? (
            <img
              src={person.photo}
              alt=""
              draggable={false}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            person.initials
          )}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="line-clamp-2 pr-2 text-[15px] font-semibold text-ink group-hover:text-accent">
            {displayName}
          </span>
          {person.lifespan && (
            <span className="mt-0.5 block truncate text-xs font-medium text-muted">
              {person.lifespan}
            </span>
          )}
          {person.tagline && (
            <span className="mt-0.5 line-clamp-2 text-[11px] text-muted">
              {person.tagline}
            </span>
          )}
        </span>
      </a>
    </foreignObject>
  );
});
