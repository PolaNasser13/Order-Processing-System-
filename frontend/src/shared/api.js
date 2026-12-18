export async function api(url, body) {
  const options = body === undefined
    ? { method: 'GET' }
    : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }

  const res = await fetch(url, options)
  const payload = await res.json()

  if (!payload || payload.success === false) {
    throw new Error(payload?.message || 'Request failed')
  }

  return payload.data
}
