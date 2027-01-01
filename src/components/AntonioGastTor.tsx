import type { ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { antonioKundenseiteDarfZeigen } from '../config/ristoranteAntonio'
import AntonioCopyrightFuss from './AntonioCopyrightFuss'

/** Öffentlich und Entwurf: Gäste sehen „Noch nicht geöffnet“. Lokal und Alltag bleiben. */
export default function AntonioGastTor({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [params] = useSearchParams()
  const search = location.search || (params.toString() ? `?${params.toString()}` : '')
  if (antonioKundenseiteDarfZeigen(search)) return <>{children}</>
  return (
    <div className="antonio-noch-zu">
      <style>{`
        .antonio-noch-zu {
          min-height: 100vh;
          background: #1a120e;
          color: #f6efe6;
          font-family: ui-sans-serif, system-ui, sans-serif;
          padding: max(2.2rem, calc(env(safe-area-inset-top, 0px) + 1.2rem)) 1.2rem 3rem;
        }
        .antonio-noch-zu main { max-width: 28rem; margin: 0 auto; }
        .antonio-noch-zu h1 { margin: 0 0 0.6rem; font-size: 1.55rem; }
        .antonio-noch-zu p { margin: 0.4rem 0 0; color: #f0dcc8; line-height: 1.5; }
      `}</style>
      <main>
        <h1>Noch nicht geöffnet</h1>
        <p>Ristorante Antonio ist noch nicht öffentlich. Die Kundenseite folgt, sobald das Lokal öffnet.</p>
        <p>Bitte schauen Sie später wieder vorbei.</p>
      </main>
      <AntonioCopyrightFuss />
    </div>
  )
}
