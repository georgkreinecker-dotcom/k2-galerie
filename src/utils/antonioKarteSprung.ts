/** Kurzer Name für die Sprungleiste. Voller Titel bleibt in der Karte. */
export function antonioKarteSprungName(titel: string): string {
  const kurz = titel.split(' – ')[0]?.trim()
  return kurz || titel.trim()
}

/** Gruppe in der Bestellkarte: nie vor der ersten, nie hinter der letzten. */
export function antonioKarteGruppeKlemmen(index: number, anzahl: number): number {
  if (anzahl < 1) return 0
  if (index < 0) return 0
  if (index >= anzahl) return anzahl - 1
  return index
}
