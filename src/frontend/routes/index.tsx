import { createFileRoute } from '@tanstack/react-router';
import ElaAnalyzer from '../components/ElaAnalyzer';
import styles from './index.module.css';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <div className={`${styles.root} grid-bg`}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.logo} href="/">
            <span className={styles.logoBracket} aria-hidden="true">
              ◆
            </span>
            <span className={styles.logoText}>Recompress Lab</span>
          </a>
          <nav className={styles.nav} aria-label="メインナビゲーション">
            <a href="/api-reference.html" className={styles.navLink}>
              API リファレンス
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <h1 className={styles.heroTitle}>
              Error Level <span className={styles.heroTitleAccent}>Analysis</span>
            </h1>
            <p className={styles.heroDesc}>
              画像を JPEG で再圧縮したときの差分を可視化し、元の画像と見比べます。
            </p>
          </div>
        </section>

        <section className={styles.main} aria-label="ELA デモ">
          <div className={styles.mainInner}>
            <ElaAnalyzer />
          </div>
        </section>

        <section className={styles.howto}>
          <div className={styles.howtoInner}>
            <h2 className={styles.sectionTitle}>ELA の仕組みと読み方</h2>
            <p>
              元画像を指定した品質の JPEG に変換し、RGB 各チャンネルのピクセル差分を求めます。
              差分を増幅すると、再圧縮の影響が大きい箇所ほど明るく表示されます。
            </p>
            <p>
              輪郭や細かい模様、過去の圧縮、変換時の透過処理も明るさに影響します。
              元画像の似た質感の領域どうしで比較し、編集の有無はほかの証拠とあわせて判断してください。
            </p>
          </div>
        </section>

        <section className={styles.apiSection}>
          <div className={styles.apiInner}>
            <h2 className={styles.sectionTitle}>REST API</h2>
            <div className={styles.apiCard}>
              <pre
                className={styles.apiCode}
              >{`curl -F "image=@photo.jpg" "http://localhost:8787/api/ela?format=json"`}</pre>
              <a href="/api-reference.html" className={styles.apiRefLink}>
                リクエストとレスポンスの仕様を見る →
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
