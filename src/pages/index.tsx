import type { ReactNode } from "react";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import CodeBlock from "@theme/CodeBlock";
import profiles from "@site/src/data/profiles.json";

import styles from "./index.module.css";

const REPO = "https://github.com/VirtualGPU/VirtualGPU";

const EXAMPLE = `virtualgpu autotune \\
  --kernel my_module:matmul \\
  --shape 2048 8192 4096 \\
  --profile rtx4070`;

const PARTS = [
  {
    title: "Rank configs on a CPU",
    text: "Give it a Triton kernel and its autotune configs. It tells you which should be fastest, which are too close to call, and what holds each one back.",
    to: "/components/autotune",
  },
  {
    title: "GPU profiles",
    text: "One JSON file per card, made from public specs and our own microbenchmarks. Nothing is reverse engineered or fitted to kernel timings.",
    to: "/components/profiles",
  },
  {
    title: "Tested in the open",
    text: "Pass rules are written down first and real GPU timings stay sealed until every prediction is archived. Results are reported as they came out.",
    to: "/results/v0.2",
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Predict which GPU kernel variant is faster"
      description="VirtualGPU ranks Triton autotune configs on a CPU from a GPU profile, so you only time the few that matter on the real card."
    >
      <header className={styles.hero}>
        <div className={`${styles.inner} ${styles.heroGrid}`}>
          <div>
            <span className={styles.kicker}>Free and open source</span>
            <h1 className={styles.title}>VirtualGPU</h1>
            <p className={styles.tagline}>
              Predict which GPU kernel variant is faster, without the GPU.
            </p>
            <p className={styles.lede}>
              Tuning a kernel usually means timing dozens of configs on the real
              card. VirtualGPU rules out most of them on a normal CPU, so you
              only time the top few.
            </p>
            <div className={styles.buttons}>
              <Link className={styles.primary} to="/intro">
                Read the docs
              </Link>
              <Link className={styles.secondary} href={`${REPO}/releases`}>
                Download
              </Link>
              <Link className={styles.secondary} href={REPO}>
                GitHub
              </Link>
            </div>
          </div>
          <div className={styles.code}>
            <CodeBlock language="bash">{EXAMPLE}</CodeBlock>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.section}>
          <div className={styles.inner}>
            <div className={styles.parts}>
              {PARTS.map((part) => (
                <Link key={part.title} to={part.to} className={styles.part}>
                  <h2>{part.title}</h2>
                  <p>{part.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.inner}>
            <div className={styles.sectionHead}>
              <h2>{profiles.length} bundled GPU profiles</h2>
              <Link href={`${REPO}/tree/main/profiles`}>See the files</Link>
            </div>
            <div className={styles.platforms}>
              {profiles.map((p) => (
                <span key={p.name} className={styles.platform} title={p.sku}>
                  {p.sku}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.inner}>
            <div className={styles.sectionHead}>
              <h2>Measure your GPU</h2>
              <Link to="/guides/contributing-a-profile">
                How to send a profile
              </Link>
            </div>
            <p className={styles.muted}>
              If you have a GPU we don't have a profile for yet, measuring it is
              the most helpful thing you can do. Run our benchmark suite on it
              and send in the profile it writes.
            </p>
          </div>
        </section>
      </main>
    </Layout>
  );
}
