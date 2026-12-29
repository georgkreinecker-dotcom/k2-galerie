import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ANTONIO_FOTO_HINWEIS,
  RISTORANTE_ANTONIO_ABHOLEN,
  RISTORANTE_ANTONIO_GALERIE,
  RISTORANTE_ANTONIO_KUNDE,
} from '../config/ristoranteAntonio'
import AntonioAngeboteListe from '../components/AntonioAngeboteListe'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioGastLeiste from '../components/AntonioGastLeiste'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { saveAntonioTischGast, type AntonioWiederkommen } from '../utils/antonioFeedback'
import { antonioFormularWert } from '../utils/antonioFormular'

function SterneWahl({
  wert,
  setzen,
  name,
}: {
  wert: number
  setzen: (n: number) => void
  name: string
}) {
  return (
    <div className="antonio-sterne" role="group" aria-label={name}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={wert >= n ? 'an' : ''}
          aria-pressed={wert === n}
          onClick={() => setzen(wert === n ? 0 : n)}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

/** Gast am Tisch: Seiten öffnen, Daten hinterlassen, Feedback geben. */
export default function RistoranteAntonioTischPage() {
  const { inhalt, bilder } = useAntonioInhalt()
  useAntonioGastTitel('Am Tisch')
  const [name, setName] = useState('')
  const [telefon, setTelefon] = useState('')
  const [email, setEmail] = useState('')
  const [sterne, setSterne] = useState(0)
  const [essen, setEssen] = useState(0)
  const [service, setService] = useState(0)
  const [ambiente, setAmbiente] = useState(0)
  const [wiederkommen, setWiederkommen] = useState<AntonioWiederkommen>('')
  const [meinung, setMeinung] = useState('')
  const [fehler, setFehler] = useState('')
  const [fertig, setFertig] = useState('')

  function absenden(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const nameWert = (antonioFormularWert(form, 'name') || name).trim()
    const telefonWert = (antonioFormularWert(form, 'telefon') || telefon).trim()
    const emailWert = (antonioFormularWert(form, 'email') || email).trim()
    setName(nameWert)
    setTelefon(telefonWert)
    setEmail(emailWert)
    if (!nameWert) {
      setFehler('Bitte den Namen eintragen.')
      return
    }
    if (!telefonWert) {
      setFehler('Bitte die Telefonnummer eintragen.')
      return
    }
    if (emailWert && !emailWert.includes('@')) {
      setFehler('Bitte eine gültige E-Mail-Adresse eintragen.')
      return
    }
    const gespeichert = saveAntonioTischGast({
      name: nameWert,
      telefon: telefonWert,
      email: emailWert,
      sterne,
      essen,
      service,
      ambiente,
      wiederkommen,
      text: meinung.trim(),
    })
    setFehler('')
    setFertig(
      gespeichert.feedback
        ? 'Vielen Dank. Ihre Angaben und Ihre Rückmeldung sind eingegangen.'
        : 'Vielen Dank. Ihre Angaben sind eingegangen.',
    )
  }

  return (
    <div className="antonio-tisch">
      <style>{`
        .antonio-tisch { min-height: 100vh; background: #1a120e; color: #f6efe6; font-family: "Palatino Linotype", Palatino, Georgia, serif; }
        .antonio-tisch-kopf { max-width: 42rem; margin: 0 auto; padding: 1.4rem 1.1rem 0.4rem; text-align: center; }
        .antonio-tisch-kopf img { width: min(42rem, 100%); height: 180px; object-fit: cover; border-radius: 16px; display: block; margin: 0 auto 0.9rem; }
        .antonio-tisch-kopf h1 { margin: 0; font-weight: 500; font-size: clamp(1.9rem, 5vw, 2.6rem); }
        .antonio-tisch-kopf p { margin: 0.4rem 0 0; color: #f0dcc8; }
        .antonio-tisch-shell { max-width: 42rem; margin: 0 auto; padding: 0.6rem 1.1rem 1.2rem; }
        .antonio-tisch-karte { background: #fffaf4; color: #1c1a18; border-radius: 16px; padding: 1.1rem 1.15rem 1.2rem; margin-top: 0.9rem; }
        .antonio-tisch-karte h2 { margin: 0 0 0.5rem; font-size: 1.3rem; font-weight: 500; }
        .antonio-tisch-links { display: grid; gap: 0.5rem; }
        .antonio-tisch-links a {
          display: block; text-decoration: none; font-family: ui-sans-serif, system-ui, sans-serif; font-weight: 700;
          background: #c45c26; color: #fff; border-radius: 12px; padding: 0.8rem 1rem;
        }
        .antonio-tisch-links a.hell { background: #efe6db; color: #1a120e; }
        .antonio-tisch-form { display: grid; gap: 0.65rem; }
        .antonio-tisch-form label { font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.85rem; font-weight: 700; }
        .antonio-tisch-form input, .antonio-tisch-form textarea {
          width: 100%; box-sizing: border-box; margin-top: 0.2rem; padding: 0.65rem 0.7rem;
          border: 1px solid #d7c8b8; border-radius: 10px; font: 1rem ui-sans-serif, system-ui, sans-serif; background: #fff; color: #1c1a18;
        }
        .antonio-tisch-form input:-webkit-autofill {
          -webkit-text-fill-color: #1c1a18;
          box-shadow: 0 0 0 1000px #fff inset;
        }
        .antonio-sterne { display: flex; gap: 0.35rem; margin-top: 0.25rem; }
        .antonio-sterne button {
          width: 2.5rem; height: 2.5rem; border: 0; border-radius: 999px; font-size: 1.15rem; cursor: pointer;
          background: #efe6db; color: #1a120e;
        }
        .antonio-sterne button.an { background: #c45c26; color: #fff; }
        .antonio-wahl { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.25rem; }
        .antonio-wahl button {
          border: 0; border-radius: 999px; padding: 0.5rem 0.8rem; cursor: pointer;
          background: #efe6db; color: #1a120e; font-family: ui-sans-serif, system-ui, sans-serif; font-weight: 700;
        }
        .antonio-wahl button.an { background: #c45c26; color: #fff; }
        .antonio-tisch-form button.senden {
          background: #c45c26; color: #fff; border: 0; border-radius: 999px; padding: 0.8rem 1.1rem;
          font-family: ui-sans-serif, system-ui, sans-serif; font-weight: 700; cursor: pointer;
        }
        .antonio-tisch-ok { background: #e8f6ee; border-radius: 12px; padding: 0.9rem 1rem; }
        .antonio-tisch-meta { margin: 0.25rem 0 0; font-family: ui-sans-serif, system-ui, sans-serif; color: #5c5650; }
        .antonio-tisch-fuss { text-align: center; color: #cbb8a4; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.78rem; margin-top: 1.2rem; }
      `}</style>

      <div className="antonio-tisch-kopf">
        <img src={bilder.eingang} alt="Eingang Ristorante Antonio" />
        <h1>{inhalt.name}</h1>
        <p>Willkommen. Hier finden Sie Speisekarte, Reservierung und Bestellung zum Mitnehmen.</p>
      </div>

      <div className="antonio-tisch-shell">
        <section className="antonio-tisch-karte">
          <h2>Unser Angebot</h2>
          <div className="antonio-tisch-links">
            <Link to={RISTORANTE_ANTONIO_KUNDE}>Speisekarte und Lokal</Link>
            <Link className="hell" to={`${RISTORANTE_ANTONIO_KUNDE}#tisch`}>Tisch reservieren</Link>
            <Link className="hell" to={RISTORANTE_ANTONIO_ABHOLEN}>Zum Mitnehmen</Link>
            <Link className="hell" to={RISTORANTE_ANTONIO_GALERIE}>Bildergalerie</Link>
            <Link className="hell" to={`${RISTORANTE_ANTONIO_KUNDE}#angebote`}>Aktionen und Empfehlungen</Link>
            <a className="hell" href={`tel:${inhalt.phoneTel}`}>Anrufen {inhalt.phoneDisplay}</a>
          </div>
        </section>

        <section className="antonio-tisch-karte">
          <h2>Aktionen, Spezialangebote, Empfehlungen</h2>
          <AntonioAngeboteListe angebote={inhalt.angebote} />
        </section>

        <section className="antonio-tisch-karte">
          <h2>Kontakt und Rückmeldung</h2>
          {fertig ? (
            <div className="antonio-tisch-ok">
              <strong>{fertig}</strong>
              <p className="antonio-tisch-meta">Die Angaben bleiben vorerst auf diesem Gerät.</p>
            </div>
          ) : (
            <form className="antonio-tisch-form" onSubmit={absenden}>
              <p className="antonio-tisch-meta" style={{ margin: 0 }}>Name und Telefon genügen. Eine Rückmeldung zum Besuch ist freiwillig.</p>
              <label>
                Name
                <input name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label>
                Telefon
                <input name="telefon" value={telefon} onChange={(e) => setTelefon(e.target.value)} autoComplete="tel" />
              </label>
              <label>
                E-Mail (freiwillig)
                <input name="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
              <label>
                Bewertung des Besuchs
                <SterneWahl wert={sterne} setzen={setSterne} name="Besuch" />
              </label>
              <label>
                Essen
                <SterneWahl wert={essen} setzen={setEssen} name="Essen" />
              </label>
              <label>
                Service
                <SterneWahl wert={service} setzen={setService} name="Service" />
              </label>
              <label>
                Ambiente
                <SterneWahl wert={ambiente} setzen={setAmbiente} name="Ambiente" />
              </label>
              <label>
                Wiederkommen
                <div className="antonio-wahl" role="group" aria-label="Wiederkommen">
                  {([
                    ['ja', 'Ja'],
                    ['vielleicht', 'Vielleicht'],
                    ['nein', 'Eher nicht'],
                  ] as const).map(([wert, label]) => (
                    <button
                      key={wert}
                      type="button"
                      className={wiederkommen === wert ? 'an' : ''}
                      aria-pressed={wiederkommen === wert}
                      onClick={() => setWiederkommen(wiederkommen === wert ? '' : wert)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </label>
              <label>
                Weitere Anmerkungen
                <textarea rows={3} value={meinung} onChange={(e) => setMeinung(e.target.value)} placeholder="Gericht, Service, Ambiente oder weitere Hinweise" />
              </label>
              {fehler ? <p className="antonio-tisch-meta" style={{ color: '#b54a1e' }}>{fehler}</p> : null}
              <button className="senden" type="submit">Absenden</button>
            </form>
          )}
        </section>

        <p className="antonio-tisch-fuss">{inhalt.address} · {inhalt.city} · {ANTONIO_FOTO_HINWEIS}</p>
        <AntonioCopyrightFuss />
      </div>
      <AntonioGastLeiste telefon={inhalt.phoneTel} />
    </div>
  )
}
