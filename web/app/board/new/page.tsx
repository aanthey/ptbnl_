"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { statuses, type Player } from "../targets";

export default function AddTarget() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [club, setClub] = useState("");
  const [position, setPosition] = useState("");
  const [selected, setSelected] = useState<Player | null>(null);
  const [results, setResults] = useState<Player[]>([]);
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    const search = name.trim();
    if (selected || search.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ search });
      try {
        const response = await fetch("/api/mlb/players?" + params, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const players: Player[] = await response.json();
        if (controller.signal.aborted) return;
        setResults(players);
        setMessage(players.length ? "" : "No matches. You can enter the details manually.");
      } catch {
        if (!controller.signal.aborted) {
          setMessage("MLB search failed. Edit the name to retry or enter details manually.");
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [name, selected]);

  function editName(value: string) {
    setName(value);
    setSelected(null);
    setResults([]);
    setActive(-1);
    setMessage(value.trim().length >= 2 ? "Searching MLB…" : "");
  }

  function choose(player: Player) {
    setSelected(player);
    setName(player.player_name ?? name);
    setClub(player.current_team ?? "");
    setPosition(player.position ?? "");
    setResults([]);
    setActive(-1);
    setMessage("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setSaving(true);
    setFailed(false);
    const fields = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/trade-targets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mlb_player_id: selected?.mlb_player_id ?? null,
          player_name: name.trim(),
          current_team: club.trim(),
          position: position.trim(),
          priority: Number(fields.get("priority")),
          status: fields.get("status"),
          notes: String(fields.get("notes")).trim() || null,
        }),
      });
      if (!response.ok) throw new Error();
      router.replace("/board");
    } catch {
      submitting.current = false;
      setSaving(false);
      setFailed(true);
    }
  }

  return (
    <section className="sheet">
      <Link href="/board">← Trade board</Link>
      <h1>Add target</h1>
      <form onSubmit={save}>
        <fieldset disabled={saving}>
          <div className="wide">
            <label htmlFor="player">Player name</label>
            <input id="player" required autoComplete="off" placeholder="Search MLB or enter a name"
              role="combobox" aria-autocomplete="list" aria-expanded={results.length > 0}
              aria-controls="players" aria-activedescendant={active >= 0 ? "player-" + active : undefined}
              value={name} onChange={event => editName(event.target.value)}
              onKeyDown={event => {
                if (!results.length) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const last = results.length - 1;
                  const index = event.key === "ArrowDown" ? Math.min(active + 1, last)
                    : active < 0 ? last : Math.max(0, active - 1);
                  setActive(index);
                  document.getElementById("player-" + index)?.scrollIntoView({ block: "nearest" });
                } else if (event.key === "Enter" && active >= 0) {
                  event.preventDefault();
                  choose(results[active]);
                } else if (event.key === "Escape" || event.key === "Tab") {
                  setResults([]);
                  setActive(-1);
                }
              }}
            />
            <div role="status" className="hint">
              {selected?.mlb_player_id ? "MLB ID " + selected.mlb_player_id : message}
            </div>
            <ul id="players" role="listbox" aria-label="MLB players" hidden={!results.length}>
              {results.map((player, index) => (
                <li key={index} id={"player-" + index} role="option" aria-selected={active === index}
                  onClick={() => choose(player)}>
                  <b>{player.player_name ?? "Unknown player"}</b>
                  <span>{[player.current_team, player.position].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          </div>
          <label>Club<input required value={club} onChange={e => setClub(e.target.value)} /></label>
          <label>Position<input required placeholder="e.g. SP" value={position} onChange={e => setPosition(e.target.value)} /></label>
          <label>Priority
            <select name="priority" defaultValue="3">
              <option value="1">1 — Highest</option>
              <option>2</option><option>3</option><option>4</option>
              <option value="5">5 — Lowest</option>
            </select>
          </label>
          <label>Status
            <select name="status" defaultValue="watching">
              {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label className="wide">Scouting notes <small>(optional)</small>
            <textarea name="notes" rows={4} />
          </label>
          {failed && <div role="alert" className="wide">Couldn’t save this target. Check your details and try again.</div>}
          <div className="actions wide">
            <Link href="/board">Cancel</Link>
            <button className="button" disabled={!name.trim() || !club.trim() || !position.trim()}>
              {saving ? "Saving…" : "Save target"}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
