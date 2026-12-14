import type { Person } from "./people";

/** A single longest documented line. Keep parent order for equally deep paths. */
export function ancestralLine(person: Person, people: Person[]): Person[] {
  const byId = new Map(people.map((p) => [p.id, p]));
  const visiting = new Set<string>();
  function visit(current: Person): Person[] {
    if (visiting.has(current.id)) return [];
    visiting.add(current.id);
    let line: Person[] = [];
    for (const id of current.data.parents) {
      const parent = byId.get(id);
      if (!parent) continue;
      const path = visit(parent);
      if (path.length > line.length) line = path;
    }
    visiting.delete(current.id);
    return [...line, current];
  }
  return visit(person);
}
