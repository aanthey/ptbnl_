"use client";

import { apiFetch } from "../supabase";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import BoardControls, { clearFilters } from "./board-controls";
import { statuses, type Target } from "./targets";
import TargetDrawer from "./target-drawer";

export default function TradeBoard() {
  return <Suspense fallback={<p>Loading board…</p>}><Board /></Suspense>;
}

async function loadTargets(query: string, signal: AbortSignal): Promise<Target[]> {
  const url = query ? "/api/trade-targets?" + query : "/api/trade-targets";
  const response = await apiFetch(url, { cache: "no-store", signal });
  if (!response.ok) throw new Error();
  return response.json();
}

function Board() {
  const params = useSearchParams();
  const query = params.toString();
  const filtered = params.has("team") || params.has("position") || params.has("status");
  const newest = params.get("sort") === "newest";
  const [allTargets, setAllTargets] = useState<Target[] | null>(null);
  const [optionsFailed, setOptionsFailed] = useState(false);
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
      const response = await apiFetch("/api/trade-targets/" + target.id, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setTargets(current => current?.filter(row => row.id !== target.id) ?? null);
      setAllTargets(current => current?.filter(row => row.id !== target.id) ?? null);
      setRevision(value => value + 1);
    } catch {
      setRemoveError(`Couldn’t remove ${target.player_name}. Please try again.`);
    } finally {
      setRemoving(null);
    }
  }

  // The dropdowns need the whole board, even when the URL narrows the table.
  useEffect(() => {
    const controller = new AbortController();
    setOptionsFailed(false);
    loadTargets("", controller.signal)
      .then(rows => { if (!controller.signal.aborted) setAllTargets(rows); })
      .catch(() => { if (!controller.signal.aborted) setOptionsFailed(true); });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    setRemoveError("");
    setTargets(null);
    async function loadBoard() {
      try {
        const rows = await loadTargets(query, controller.signal);
        if (!controller.signal.aborted) setTargets(rows);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    if (query) loadBoard();
    return () => controller.abort();
  }, [query, revision]);

  const rows = query && allTargets ? targets : allTargets;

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
      <BoardControls targets={allTargets ?? []} />
      <div className="board-summary">
        <span role="status">{!failed && !optionsFailed && rows && `${rows.length} ${rows.length === 1 ? "target" : "targets"}`}</span>
        {filtered && <button className="player-link" onClick={clearFilters}>Clear filters</button>}
      </div>
      {failed || optionsFailed ? <p role="alert">Couldn’t load the board. <a href="/board">Reset view</a></p>
        : !rows ? <p role="status">Loading targets…</p>
        : !rows.length ? <h2>{allTargets?.length ? "No matching targets" : "No targets yet"}</h2>
        : (
          <>
            {removeError && <p role="alert">{removeError}</p>}
            <div className="table-wrap">
              <table aria-label="Trade targets">
                <thead>
                  <tr><th>Player</th><th>Club</th><th>Position</th><th>Priority{!newest && " ↑"}</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {rows.map(target => (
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
            <footer>{newest ? "Newest targets first" : "Priority 1 is highest"}</footer>
          </>
        )}
    </>
  );
}
