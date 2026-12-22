import { apiFetch } from "../supabase";
import { useEffect, useRef, useState } from "react";
import { statuses, type Target } from "./targets";
import "./drawer.css";
import EditTarget from "./edit-target";

type Props = { id: string; onClose: () => void; onSaved: () => void };

type StatLine = Record<string, number | string | null>;
type Profile = {
  age: number | null;
  bats: string | null;
  throws: string | null;
  debut: string | null;
  headshot: string;
  season: number;
  hitting: StatLine | null;
  pitching: StatLine | null;
};

function Stats({ title, line }: { title: string; line: StatLine }) {
  return (
    <div className="stat-line">
      <strong>{title}</strong>
      <dl>
        {Object.entries(line).map(([key, value]) => (
          <div key={key}>
            <dt>{key === "SO" ? <abbr title="Strikeouts">SO</abbr> : key}</dt>
            <dd>{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function TargetDrawer({ id, onClose, onSaved }: Props) {
  const [editing, setEditing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const mlbId = target?.mlb_player_id;

  useEffect(() => {
    if (!mlbId) return;
    const controller = new AbortController();
    async function loadProfile() {
      try {
        const response = await apiFetch("/api/mlb/players/" + mlbId, { signal: controller.signal });
        if (!response.ok) throw new Error();
        setProfile(await response.json());
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      }
    }
    loadProfile();
    return () => controller.abort();
  }, [mlbId]);

  useEffect(() => {
    dialog.current?.showModal();
    const controller = new AbortController();
    async function loadTarget() {
      try {
        const response = await apiFetch("/api/trade-targets/" + id, {
          signal: controller.signal, cache: "no-store",
        });
        if (response.status === 404) {
          setError("This target is no longer on the board.");
          return;
        }
        if (!response.ok) throw new Error();
        setTarget(await response.json());
      } catch {
        if (!controller.signal.aborted) setError("Couldn’t load the scouting report.");
      }
    }
    loadTarget();
    return () => controller.abort();
  }, [id]);

  return (
    <dialog className="drawer" ref={dialog} aria-label="Scouting report" onClose={onClose}>
      <div className="drawer-top">
        {editing ? "Edit target" : "Scouting report"}
        <button onClick={() => dialog.current?.close()} aria-label="Close scouting report">×</button>
      </div>
      {error ? <p role="alert">{error}</p> : !target ? <p role="status">Loading target…</p> :
        <article>
          <div className="identity">
            <div className="portrait" aria-hidden="true">
              {target.player_name?.split(" ").map(word => word[0]).slice(0, 2).join("")}
              {profile?.headshot && !photoFailed && (
                <img src={profile.headshot} alt="" onError={() => setPhotoFailed(true)} />
              )}
            </div>
            <div>
              <h2>{target.player_name}</h2>
              {editing ? (mlbId ? `MLB ID ${mlbId}` : null) : `${target.current_team} · ${target.position}`}
            </div>
          </div>
          {editing ? (
            <EditTarget target={target} onCancel={() => setEditing(false)} onSaved={() => {
              dialog.current?.close();
              onSaved();
            }} />
          ) : (
            <>
              <button className="button edit-button" onClick={() => setEditing(true)}>Edit target</button>
              <dl>
                <div><dt>Priority</dt><dd>{target.priority} / 5</dd></div>
                <div><dt>Status</dt><dd>{statuses[target.status]}</dd></div>
              </dl>
              <h3>Scouting notes</h3>
              <p className="notes">{target.notes?.trim() || "No notes yet."}</p>
              {mlbId && !profile && (
                <p role="status">{unavailable ? "MLB profile unavailable." : "Loading MLB profile…"}</p>
              )}
              {profile && (
                <section className="profile">
                  <h3>MLB profile</h3>
                  <p>Age {profile.age ?? "—"} · Bats {profile.bats ?? "—"} · Throws {profile.throws ?? "—"}<br />
                    Debut {profile.debut ?? "—"}</p>
                  <h3>{profile.season} regular season</h3>
                  {profile.hitting && <Stats title="Hitting" line={profile.hitting} />}
                  {profile.pitching && <Stats title="Pitching" line={profile.pitching} />}
                  {!profile.hitting && !profile.pitching && <p>No regular-season stats available.</p>}
                </section>
              )}
            </>
          )}
        </article>
      }
    </dialog>
  );
}
