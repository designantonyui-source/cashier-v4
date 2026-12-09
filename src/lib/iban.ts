export function isValidIban(iban: string, plOnly = false) {
  const clean = iban.replace(/\s/g, "").toUpperCase()
  // PL: 28 chars PL+26d, DE: 22 chars DE+18d; then MOD-97 checksum
  const pattern = plOnly ? /^PL\d{26}$/ : /^(PL\d{26}|DE\d{18})$/
  if (!pattern.test(clean)) return false
  const rearranged = clean.slice(4) + clean.slice(0, 4)
  let remainder = 0n
  for (const ch of rearranged) {
    const code = /[0-9]/.test(ch) ? ch : String(ch.charCodeAt(0) - 55)
    for (const d of code) remainder = (remainder * 10n + BigInt(d)) % 97n
  }
  return remainder === 1n
}
