import { statuses, type Target } from "./targets";

export type Fields = Pick<Target, "priority" | "status" | "notes"> & {
  current_team: string;
  position: string;
};

type Props = {
  fields: Fields;
  onChange: (fields: Fields) => void;
};

export default function TargetFields({ fields, onChange }: Props) {
  return (
    <>
      <label>Club
        <input required value={fields.current_team}
          onChange={e => onChange({ ...fields, current_team: e.target.value })} />
      </label>
      <label>Position
        <input required placeholder="e.g. SP" value={fields.position}
          onChange={e => onChange({ ...fields, position: e.target.value })} />
      </label>
      <label>Priority
        <select name="priority" value={fields.priority}
          onChange={e => onChange({ ...fields, priority: Number(e.target.value) })}>
          <option value="1">1 — Highest</option>
          <option>2</option><option>3</option><option>4</option>
          <option value="5">5 — Lowest</option>
        </select>
      </label>
      <label>Status
        <select name="status" value={fields.status}
          onChange={e => onChange({ ...fields, status: e.target.value as Fields["status"] })}>
          {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label className="wide">Scouting notes <small>(optional)</small>
        <textarea name="notes" rows={4} value={fields.notes ?? ""}
          onChange={e => onChange({ ...fields, notes: e.target.value || null })} />
      </label>
    </>
  );
}

export function normalizeFields(fields: Fields) {
  return {
    ...fields,
    current_team: fields.current_team.trim(),
    position: fields.position.trim(),
    notes: fields.notes?.trim() || null,
  };
}
