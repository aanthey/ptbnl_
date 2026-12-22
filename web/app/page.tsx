import Link from "next/link";
import styles from "./home.module.css";

const steps = [
  {
    title: "Find a player",
    text: "Choose Add target, type at least two letters of a player’s name, then select a match from MLB search.",
  },
  {
    title: "Set your priorities",
    text: "Rank the player from 1 to 5, with 1 highest. Add scouting notes, choose a status, and select Save target.",
  },
  {
    title: "Review the board",
    text: "Filter by club, position, or status. Select a player’s name to see stats and notes, then choose Edit target to make changes.",
  },
];

export default function Home() {
  return (
    <>
      <section className={styles.intro}>
        <div>
          <h1>Player to be<br />named later</h1>
          <p>
            Log in or sign up to build a private shortlist of MLB trade targets. Compare players, keep
            scouting notes, and track each deal from first look to final decision.
          </p>
          <Link className={`button ${styles.open}`} href="/board">
            Open trade board <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className={styles.field} aria-hidden="true" />
      </section>

      <section className={styles.guide}>
        <h2>How the board works</h2>
        <ol role="list">
          {steps.map((step, index) => (
            <li key={step.title}>
              <h3><span aria-hidden="true">{index + 1}</span>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
