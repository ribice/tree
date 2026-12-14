import { useEffect, useRef, useState } from "react";
import type { TreeNodePerson } from "../../lib/people";
import type { TreeLabels } from "../FamilyTree";
import { TreeIcon } from "./TreeControls";

interface TreeSearchProps {
  labels: TreeLabels;
  query: string;
  normalizedQuery: string;
  results: TreeNodePerson[];
  onQueryChange: (value: string) => void;
  onFocusPerson: (id: string) => void;
}

export function TreeSearch({
  labels, query, normalizedQuery, results, onQueryChange, onFocusPerson,
}: TreeSearchProps) {
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const expanded = open && Boolean(normalizedQuery);
  const selected = expanded ? results[active] : undefined;

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.altKey || event.ctrlKey) return;
      if ((event.target as Element).closest("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      input.current?.focus();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  function select(id: string) {
    setOpen(false);
    setActive(0);
    onFocusPerson(id);
  }

  return (
    <div className="tree-search-panel">
      <TreeIcon name="search" />
      <input
        ref={input}
        id="tree-search"
        role="combobox"
        type="search"
        autoComplete="off"
        aria-autocomplete="list"
        title={labels.searchPlaceholder}
        aria-label={labels.search}
        aria-expanded={expanded}
        aria-controls={expanded ? "tree-results" : undefined}
        aria-activedescendant={selected ? "result-" + selected.id : undefined}
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(event) => {
          setActive(0);
          setOpen(true);
          onQueryChange(event.currentTarget.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
            onQueryChange("");
          } else if (event.key === "Enter" && selected) {
            event.preventDefault();
            select(selected.id);
          } else if (results.length && ["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            const next = (active + (event.key === "ArrowUp" ? -1 : 1) + results.length) % results.length;
            setActive(next);
            document.getElementById("result-" + results[next].id)?.scrollIntoView({ block: "nearest" });
          }
        }}
        placeholder={labels.search + "…"}
        className="tree-search-input"
      />
      {!query && <kbd>/</kbd>}
      {expanded && (
        <div className="tree-search-results" id="tree-results" role="listbox" aria-label={labels.search}>
          {results.length ? results.map((person, i) => (
            <button
              type="button" key={person.id} role="option" id={"result-" + person.id}
              aria-selected={i === active} tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(person.id)}
              className="tree-search-result"
            >
              <span>
                <strong>{person.treeName || person.name}</strong>
                <small>{[person.lifespan, person.tagline].filter(Boolean).join(" · ")}</small>
              </span>
              <TreeIcon name="enter" />
            </button>
          )) : <p role="option" aria-disabled="true">{labels.searchEmpty}</p>}
        </div>
      )}
    </div>
  );
}
