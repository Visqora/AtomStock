import { BRAND, footer } from '../content'
import { asset } from '../lib/assets'
import { Wordmark } from './Wordmark'
import styles from './Footer.module.css'

// The footer waits under the page (sticky to the bottom) and is uncovered as the white section scrolls away.
export function Footer() {
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.top}>
          <p>
            {footer.left[0]}
            <br />
            {footer.left[1]}
          </p>
          <img className={styles.mark} src={asset('mark.svg')} alt={BRAND} width="45" height="34" />
          <p className={styles.end}>
            {footer.right[0]}
            <br />
            {footer.right[1]}
          </p>
        </div>
        <Wordmark className={styles.wordmark} />
      </footer>
      {/* "Get ATOMQUEST" links here, at the very end of the page: a link to the sticky footer itself would stop
          where the footer already shows */}
      <div id="download" />
    </>
  )
}
