/** Liest den sichtbaren Formularwert. Autofill schreibt oft nur ins Feld, nicht in den React-Stand. */
export function antonioFormularWert(form: HTMLFormElement, name: string): string {
  const feld = form.elements.namedItem(name)
  if (!feld) return ''
  if (feld instanceof RadioNodeList) return String(feld.value || '')
  if ('value' in feld) return String((feld as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value || '')
  return ''
}
