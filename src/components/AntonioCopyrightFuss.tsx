import { PRODUCT_COPYRIGHT_BRAND_ONLY, PRODUCT_URHEBER_ANWENDUNG } from '../config/tenantConfig'

/** Dieselben zwei Copyright-Zeilen wie bei K2. Eine Quelle, alle Antonio-Seiten. */
export default function AntonioCopyrightFuss({ hell = false }: { hell?: boolean }) {
  const farbe = hell ? '#5c5650' : '#cbb8a4'
  return (
    <footer
      className="antonio-copyright"
      style={{
        textAlign: 'center',
        padding: '1.1rem 1.1rem 1.6rem',
        color: farbe,
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      }}
    >
      <p style={{ margin: 0, fontSize: 'clamp(0.8rem, 1.8vw, 0.9rem)', letterSpacing: '0.01em' }}>
        {PRODUCT_COPYRIGHT_BRAND_ONLY}
      </p>
      <p style={{ margin: '0.35rem 0 0', fontSize: 'clamp(0.72rem, 1.6vw, 0.82rem)', opacity: 0.95 }}>
        {PRODUCT_URHEBER_ANWENDUNG}
      </p>
    </footer>
  )
}
