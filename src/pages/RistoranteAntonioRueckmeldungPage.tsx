import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ANTONIO_FOTO_HINWEIS, RISTORANTE_ANTONIO_KUNDE, antonioGastPfad } from '../config/ristoranteAntonio'
import AntonioAlltagZurueck, { useAntonioVonAlltag } from '../components/AntonioAlltagZurueck'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioGastLeiste from '../components/AntonioGastLeiste'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { antonioFotoPosition } from '../utils/antonioFotos'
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

/** Gast gibt Rückmeldung zum Besuch. Eigene Seite, getrennt von den Angeboten. */
export default function RistoranteAntonioRueckmeldungPage() {
  const { inhalt, bilder, fotoFokus } = useAntonioInhalt()
  const vonAlltag = useAntonioVonAlltag()
  useAntonioGastTitel('Rückmeldung')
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
    <div className="antonio-rueck">
      <style>{`
        .antonio-rueck { min-height: 100vh; background: #1a120e; color: #f6efe6; font-family: "Palatino Linotype", Palatino, Georgia, serif; padding-top: env(safe-area-inset-top, 0px); }
        .antonio-rueck-kopf { max-width: 42rem; margin: 0 auto; padding: 1.4rem 1.1rem 0.4rem; text-align: center; }
        .antonio-rueck-kopf a { color: #f0dcc8; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.9rem; }
        .antonio-rueck-kopf img { width: min(42rem, 100%); height: 180px; object-fit: cover; border-radius: 16px; display: block; margin: 0.7rem auto 0.9rem; }
        .antonio-rueck-kopf h1 { margin: 0; font-weight: 500; font-size: clamp(1.9rem, 5vw, 2.6rem); }
        .antonio-rueck-kopf p { margin: 0.4rem 0 0; color: #f0dcc8; }
        .antonio-rueck-shell { max-width: 42rem; margin: 0 auto; padding: 0.6rem 1.1rem 1.2rem; }
        .antonio-rueck-karte { background: #fffaf4; color: #1c1a18; border-radius: 16px; padding: 1.1rem 1.15rem 1.2rem; margin-top: 0.9rem; }
        .antonio-rueck-karte h2 { margin: 0 0 0.5rem; font-size: 1.3rem; font-weight: 500; }
        .antonio-rueck-form { display: grid; gap: 0.65rem; }
        .antonio-rueck-form label { font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.85rem; font-weight: 700; }
        .antonio-rueck-form input, .antonio-rueck-form textarea {
          width: 100%; box-sizing: border-box; margin-top: 0.2rem; padding: 0.65rem 0.7rem;
          border: 1px solid #d7c8b8; border-radius: 10px; font: 1rem ui-sans-serif, system-ui, sans-serif; background: #fff; color: #1c1a18;
        }
        .antonio-rueck-form input:-webkit-autofill {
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
        .antonio-rueck-form button.senden {
          background: #c45c26; color: #fff; border: 0; border-radius: 999px; padding: 0.8rem 1.1rem;
          font-family: ui-sans-serif, system-ui, sans-serif; font-weight: 700; cursor: pointer;
        }
        .antonio-rueck-ok { background: #e8f6ee; border-radius: 12px; padding: 0.9rem 1rem; }
        .antonio-rueck-meta { margin: 0.25rem 0 0; font-family: ui-sans-serif, system-ui, sans-serif; color: #5c5650; }
        .antonio-rueck-fuss { text-align: center; color: #cbb8a4; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.78rem; margin-top: 1.2rem; }
      `}</style>

      <AntonioAlltagZurueck />
      <div className="antonio-rueck-kopf">
        <Link to={antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, vonAlltag)}>← Kundenseite</Link>
        <img src={bilder.eingang} alt="Eingang Ristorante Antonio" style={{ objectPosition: antonioFotoPosition(fotoFokus.eingang, 'eingang') }} />
        <h1>Rückmeldung</h1>
        <p>Gerne hinterlassen Sie uns eine kurze Rückmeldung zu Ihrem Besuch.</p>
      </div>

      <div className="antonio-rueck-shell">
        <section className="antonio-rueck-karte">
          <h2>Kontakt und Rückmeldung</h2>
          {fertig ? (
            <div className="antonio-rueck-ok">
              <strong>{fertig}</strong>
              <p className="antonio-rueck-meta">Die Angaben bleiben vorerst auf diesem Gerät.</p>
            </div>
          ) : (
            <form className="antonio-rueck-form" onSubmit={absenden}>
              <p className="antonio-rueck-meta" style={{ margin: 0 }}>Name und Telefon genügen. Eine Rückmeldung zum Besuch ist freiwillig.</p>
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
              {fehler ? <p className="antonio-rueck-meta" style={{ color: '#b54a1e' }}>{fehler}</p> : null}
              <button className="senden" type="submit">Absenden</button>
            </form>
          )}
        </section>

        <p className="antonio-rueck-fuss">{inhalt.address} · {inhalt.city} · {ANTONIO_FOTO_HINWEIS}</p>
        <AntonioCopyrightFuss />
      </div>
      <AntonioGastLeiste telefon={inhalt.phoneTel} />
    </div>
  )
}
