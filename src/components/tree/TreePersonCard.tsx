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
        draggable={false}
        data-highlighted={highlighted || undefined}
        className={`tree-person-card ${sexClass} ${membershipClass}`}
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
          <span className="tree-person-name line-clamp-2">
            {displayName}
          </span>
          {person.lifespan && (
            <span className="tree-person-info">
              {person.lifespan}
            </span>
          )}
          {!person.lifespan && person.tagline && (
            <span className="tree-person-info">
              {person.tagline}
            </span>
          )}
        </span>
      </a>
    </foreignObject>
  );
});
