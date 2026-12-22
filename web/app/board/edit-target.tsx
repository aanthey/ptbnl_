import { apiFetch } from "../supabase";
import { useState, type FormEvent } from "react";
import TargetFields, { normalizeFields, type Fields } from "./target-fields";
import type { Target } from "./targets";

type Props = {
  target: Target;
  onCancel: () => void;
  onSaved: () => void;
};

export default function EditTarget({ target, onCancel, onSaved }: Props) {
  const [fields, setFields] = useState<Fields>({
    current_team: target.current_team ?? "",
    position: target.position ?? "",
    priority: target.priority,
    status: target.status,
    notes: target.notes,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const values = normalizeFields(fields);
  const changes = Object.fromEntries(
    (Object.keys(values) as (keyof Fields)[])
      .filter(key => values[key] !== target[key] && fields[key] !== target[key])
      .map(key => [key, values[key]])
  );
  const canSave = values.current_team && values.position && Object.keys(changes).length > 0;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !canSave) return;
    setSaving(true);
    setError("");
    try {
      const response = await apiFetch("/api/trade-targets/" + target.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error || "Couldn’t save changes. Please try again.");
        return;
      }
      onSaved();
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <fieldset disabled={saving}>
        <TargetFields fields={fields} onChange={setFields} />
        {error && <div className="wide" role="alert">{error}</div>}
        <div className="actions wide">
          <button type="button" className="player-link" onClick={onCancel}>Cancel</button>
          <button className="button" disabled={!canSave}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </fieldset>
    </form>
  );
}
