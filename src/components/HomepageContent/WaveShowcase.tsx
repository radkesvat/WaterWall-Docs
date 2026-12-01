import { useState, type ReactElement } from "react";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import useBaseUrl from "@docusaurus/useBaseUrl";
import useBrokenLinks from "@docusaurus/useBrokenLinks";

import styles from "./WaveShowcase.module.css";

export default function WaveShowcase(): ReactElement {
  useBrokenLinks().collectAnchor("wave");
  const views = [
    {
      file: "configuration-graph.webp",
      label: translate({ id: "homepage.wave.graph", message: "Node graph" }),
      alt: translate({
        id: "homepage.wave.graph.alt",
        message: "Blue and yellow links connect two branching groups of nodes in the Wave editor.",
      }),
      caption: translate({
        id: "homepage.wave.graph.caption",
        message: "Branches on the canvas, live logs underneath.",
      }),
    },
    {
      file: "saved-configuration-json.webp",
      label: translate({ id: "homepage.wave.json", message: "Saved JSON" }),
      alt: translate({
        id: "homepage.wave.json.alt",
        message: "Wave’s JSON viewer shows the settings of a TCP listener and a Copy JSON button.",
      }),
      caption: translate({
        id: "homepage.wave.json.caption",
        message: "The saved configuration, ready to inspect or copy.",
      }),
    },
    {
      file: "authentication-users.webp",
      label: translate({ id: "homepage.wave.users", message: "Users" }),
      alt: translate({
        id: "homepage.wave.users.alt",
        message: "A user roster shows account switches and upload and download totals.",
      }),
      caption: translate({
        id: "homepage.wave.users.caption",
        message: "Account controls and traffic usage for each user.",
      }),
    },
  ];
  const [selected, setSelected] = useState(0);
  const view = views[selected];
  const imageUrl = useBaseUrl(`/img/wave/${view.file}`);

  return (
    <article id="wave" className={styles.card} aria-labelledby="wave-title">
      <div>
        <p className={styles.platform}>
          <Translate id="homepage.wave.platform">Linux web panel</Translate>
          <span className={styles.beta}>
            <Translate id="homepage.wave.beta">Beta</Translate>
          </span>
        </p>
        <h3 id="wave-title" className={styles.title}>
          <svg aria-hidden="true" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="5" fill="#30282c" />
            <path d="m5 16 5-5h3l4 6h2l4-5" stroke="#ff995c" strokeWidth="2" />
          </svg>
          Wave
        </h3>
        <p className={styles.description}>
          <Translate id="homepage.wave.description">
            Connect WaterWall nodes on a canvas and see the JSON behind your
            chain. Manage user accounts and follow live logs in the same browser
            panel.
          </Translate>
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} to="https://github.com/radkesvat/wave">
            <Translate id="homepage.wave.project">Wave on GitHub</Translate>
          </Link>
          <Link className={styles.guide} to="https://github.com/radkesvat/wave#install">
            <Translate id="homepage.wave.install">Installation guide</Translate>
          </Link>
        </div>
      </div>
      <div className={styles.gallery}>
        <div
          className={styles.choices}
          role="group"
          aria-label={translate({ id: "homepage.wave.views", message: "Wave screenshots" })}
        >
          {views.map((item, index) => (
            <button
              key={item.file}
              type="button"
              aria-pressed={selected === index}
              aria-controls="wave-preview"
              onClick={() => setSelected(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <figure id="wave-preview" className={styles.preview}>
          <img src={imageUrl} alt={view.alt} width={1919} height={952} loading="lazy" decoding="async" />
          <figcaption className={styles.caption}>
            <span aria-live="polite">{view.caption}</span>
            <a href={imageUrl} target="_blank" rel="noopener noreferrer">
              <Translate id="homepage.wave.fullSize">View full size</Translate>
            </a>
          </figcaption>
        </figure>
      </div>
    </article>
  );
}
