"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statuses, type Target } from "./targets";
import TargetDrawer from "./target-drawer";

export default function TradeBoard() {
  const [targets, setTargets] = useState<Target[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [removing, setRemoving] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState("");
  const [drawer, setDrawer] = useState<{ id: string; button: HTMLButtonElement } | null>(null);

  async function removeTarget(target: Target) {
    if (removing || !window.confirm(`Remove ${target.player_name} and their scouting notes from the board? This cannot be undone.`)) return;
    setRemoving(target.id);
    setRemoveError("");
    try {
      const response = await fetch("/api/trade-targets/" + target.id, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setTargets(current => current?.filter(row => row.id !== target.id) ?? null);
      setRevision(value => value + 1);
    } catch {
      setRemoveError(`Couldn’t remove ${target.player_name}. Please try again.`);
    } finally {
      setRemoving(null);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    async function loadBoard() {
      try {
        const response = await fetch("/api/trade-targets", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        setTargets(await response.json());
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    loadBoard();
    return () => controller.abort();
  }, [revision]);

  return (
    <>
      {drawer && <TargetDrawer id={drawer.id} onSaved={() => setRevision(value => value + 1)} onClose={() => {
        drawer.button.focus();
        setDrawer(null);
      }} />}
      <div className="heading">
        <h1>Trade board</h1>
        <Link className="button" href="/board/new"><span aria-hidden="true">＋</span> Add target</Link>
      </div>
      {failed ? <p role="alert">Couldn’t load the board. <a href="/board">Try again</a></p>
        : !targets ? <p role="status">Loading targets…</p>
        : !targets.length ? <p>Add your first target to start the board.</p>
        : (
          <>
            {removeError && <p role="alert">{removeError}</p>}
            <div className="table-wrap">
              <table aria-label="Trade targets">
                <thead>
                  <tr><th>Player</th><th>Club</th><th>Position</th><th>Priority ↑</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {targets.map(target => (
                    <tr key={target.id}>
                      <th scope="row">
                        <button className="player-link" aria-haspopup="dialog"
                          onClick={event => setDrawer({ id: target.id, button: event.currentTarget })}>
                          {target.player_name}
                        </button>
                      </th>
                      <td>{target.current_team}</td>
                      <td>{target.position}</td>
                      <td><strong className="priority">{target.priority}</strong></td>
                      <td><span className={target.status}>{statuses[target.status]}</span></td>
                      <td>
                        <button className="remove" disabled={removing !== null}
                          aria-label={`Remove ${target.player_name}`} onClick={() => removeTarget(target)}>
                          {removing === target.id ? "Removing…" : "Remove"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer>{targets.length} {targets.length === 1 ? "target" : "targets"} · Priority 1 is highest</footer>
          </>
        )}
    </>
  );
}
