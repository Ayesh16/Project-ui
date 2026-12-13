// Reads the token from a reset link like /reset-password#token=abc123.
//
// The token sits after "#" (the "fragment") on purpose: browsers never send the
// fragment to any server, so it can't leak into server logs or Referer headers.
export function tokenFromHash(hash = '') {
  return new URLSearchParams(hash.replace(/^#/, '')).get('token')?.trim() ?? '';
}
