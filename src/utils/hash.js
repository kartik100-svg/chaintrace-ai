// Uses the browser's native Web Crypto API — no external crypto library needed.
export async function sha256(message) {
  const data = new TextEncoder().encode(String(message))
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}
