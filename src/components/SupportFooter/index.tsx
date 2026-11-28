import React from "react";
import Link from "@docusaurus/Link";

import styles from "./styles.module.css";

const REPO = "https://github.com/VirtualGPU/VirtualGPU";

export default function SupportFooter(): React.ReactNode {
  return (
    <aside className={styles.support}>
      <p className={styles.title}>Need help?</p>
      <p className={styles.body}>
        Found a bug or want something added? Open an{" "}
        <Link to={`${REPO}/issues/new/choose`}>issue on GitHub</Link>. You can
        also email{" "}
        <Link to="mailto:mail@virtualgpu.site">mail@virtualgpu.site</Link>.
      </p>
    </aside>
  );
}
