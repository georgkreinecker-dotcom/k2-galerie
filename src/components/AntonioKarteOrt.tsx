/** Karte und Route bleiben auf der Seite. Kein Sprung nach außen. */
export function antonioKarteEmbedUrl(address: string, city: string): string {
  const q = encodeURIComponent(`${address}, ${city}`)
  return `https://maps.google.com/maps?q=${q}&z=16&output=embed`
}

export default function AntonioKarteOrt({
  address,
  city,
}: {
  address: string
  city: string
}) {
  return (
    <section className="antonio-ort" id="route">
      <style>{`
        .antonio-ort iframe {
          width: 100%;
          height: 240px;
          border: 0;
          border-radius: 12px;
          margin-top: 0.7rem;
          background: #efe6db;
        }
      `}</style>
      <h2>Karte und Route</h2>
      <p className="antonio-meta">{address}, {city}</p>
      <iframe
        title={`Karte ${address}, ${city}`}
        src={antonioKarteEmbedUrl(address, city)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  )
}
