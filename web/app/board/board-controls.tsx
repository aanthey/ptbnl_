import { useSearchParams } from "next/navigation";
import { statuses, type Target } from "./targets";

function options(targets: Target[], field: "current_team" | "position", selected: string) {
  // Keep a selected value visible even after its last matching row is removed.
  const values = new Set(targets.map(target => target[field]));
  if (selected) values.add(selected);
  return [...values].sort().map(value => value && <option key={value}>{value}</option>);
}

export function clearFilters() {
  const params = new URLSearchParams(window.location.search);
  for (const key of ["team", "position", "status"]) params.delete(key);
  window.history.pushState(null, "", params.size ? "/board?" + params : "/board");
}

export default function BoardControls({ targets }: { targets: Target[] }) {
  const params = useSearchParams();
  const team = params.get("team") ?? "";
  const position = params.get("position") ?? "";
  const status = params.get("status") ?? "";
  const sort = params.get("sort") ?? "priority";

  function update(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.pushState(null, "", next.size ? "/board?" + next : "/board");
  }

  return (
    <div className="board-controls">
      <label>Club
        <select value={team} onChange={e => update("team", e.target.value)}>
          <option value="">All clubs</option>
          {options(targets, "current_team", team)}
        </select>
      </label>
      <label>Position
        <select value={position} onChange={e => update("position", e.target.value)}>
          <option value="">All positions</option>
          {options(targets, "position", position)}
        </select>
      </label>
      <label>Status
        <select value={status} onChange={e => update("status", e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label>Sort
        <select value={sort} onChange={e => update("sort", e.target.value)}>
          <option value="priority">Priority</option>
          <option value="newest">Newest first</option>
        </select>
      </label>
    </div>
  );
}
