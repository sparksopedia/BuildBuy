import Link from "next/link";
import Art from "./art";
import styles from "./cards.module.css";

export type Card = { path: string; art: string; title: string; text: string; more?: string };

export default function GuideCards({ cards, wide = false }: { cards: Card[]; wide?: boolean }) {
  return (
    <ul className={wide ? `${styles.grid} ${styles.wide}` : styles.grid}>
      {cards.map((c) => (
        <li key={c.path}>
          <Link href={c.path} className={styles.card}>
            <Art name={c.art} />
            <span className={styles.body}>
              <span className={styles.title}>{c.title}</span>
              <span className={styles.text}>{c.text}</span>
              <span className={styles.more}>{c.more ?? "Read the guide"} <span aria-hidden="true">→</span></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
