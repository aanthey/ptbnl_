"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statuses, type Target } from "./targets";

export default function TradeBoard() {
  const [targets, setTargets] = useState<Target[] | null>(null);
  const [failed, setFailed] = useState(false);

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
  }, []);

  return (
    <>
      <div className="heading">
        <h1>Trade board</h1>
        <Link className="button" href="/board/new"><span aria-hidden="true">＋</span> Add target</Link>
      </div>
      {failed ? <p role="alert">Couldn’t load the board. <a href="/board">Try again</a></p>
        : !targets ? <p role="status">Loading targets…</p>
        : !targets.length ? <p>Add your first target to start the board.</p>
        : (
          <>
            <div className="table-wrap">
              <table aria-label="Trade targets">
                <thead>
                  <tr><th>Player</th><th>Club</th><th>Position</th><th>Priority ↑</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {targets.map(target => (
                    <tr key={target.id}>
                      <th scope="row">{target.player_name}</th>
                      <td>{target.current_team}</td>
                      <td>{target.position}</td>
                      <td><strong className="priority">{target.priority}</strong></td>
                      <td><span className={target.status}>{statuses[target.status]}</span></td>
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
