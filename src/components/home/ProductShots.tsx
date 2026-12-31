// Pictures of the product, built from HTML so they stay sharp and readable at any size. All data is sample data.
import styles from "./home.module.css";

const DIMENSIONS: [string, number][] = [["Differentiation", 2.4], ["Time to value", 4.6], ["Total cost", 3.8], ["Team capacity", 4.0]];

export function VerdictShot() {
  return (
    <figure className={styles.shot}>
      <div className={styles.shotHead}>
        <span className={styles.shotTitle}>Support platform</span>
        <span className={styles.verdict}>Lean Buy</span>
      </div>
      <ul className={styles.bars}>
        {DIMENSIONS.map(([name, score]) => (
          <li key={name}>
            <span>{name}</span>
            <span className={styles.track} aria-hidden="true"><span style={{ width: `${((score - 1) / 4) * 100}%` }} /></span>
            <strong>{score.toFixed(1)}</strong>
          </li>
        ))}
      </ul>
      <div className={styles.axis} aria-hidden="true"><span>1 = build</span><span>5 = buy</span></div>
      <figcaption className={styles.caption}>Sample results from 6 scorers</figcaption>
    </figure>
  );
}

const HEAT: [string, [string, "tight" | "mixed" | "split"][]][] = [
  ["Single sign-on", [["4.6", "tight"], ["4.4", "tight"], ["3.9", "tight"], ["2.1", "mixed"]]],
  ["Mobile app", [["4.1", "mixed"], ["3.0", "split"], ["2.4", "split"], ["4.5", "tight"]]],
  ["Audit log", [["2.8", "tight"], ["3.1", "mixed"], ["4.2", "tight"], ["1.8", "tight"]]],
];
const HEAT_LABEL = { tight: "agree", mixed: "some spread", split: "disagree" };

export function HeatShot() {
  return (
    <figure className={styles.shot}>
      <table className={styles.heat}>
        <caption className="sr-only">Sample heat map of average RICE scores and how much scorers agree</caption>
        <thead>
          <tr><th scope="col"><span className="sr-only">Item</span></th>{["Reach", "Impact", "Conf.", "Effort"].map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {HEAT.map(([item, cells]) => (
            <tr key={item}>
              <th scope="row">{item}</th>
              {cells.map(([value, level], i) => (
                <td key={i} className={styles[level]}>{value}<span className="sr-only">, {HEAT_LABEL[level]}</span></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.legend} aria-hidden="true">
        <li><i className={styles.tight} />Agree</li>
        <li><i className={styles.mixed} />Some spread</li>
        <li><i className={styles.split} />Disagree</li>
      </ul>
      <figcaption className={styles.caption}>Sample data</figcaption>
    </figure>
  );
}

const QUADRANTS: [string, string[]][] = [
  ["Quick Wins", ["SSO", "Exports"]],
  ["Major Projects", ["Mobile app"]],
  ["Fill-ins", ["Dark mode"]],
  ["Time Sinks", ["Custom themes"]],
];

export function MatrixShot() {
  return (
    <figure className={styles.shot}>
      <div className={styles.matrix}>
        {QUADRANTS.map(([name, items], i) => (
          <div key={name} className={i === 0 ? styles.best : undefined}>
            <strong>{name}</strong>
            {items.map((item) => <span key={item}>{item}</span>)}
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>Sample Value vs. Effort matrix</figcaption>
    </figure>
  );
}
