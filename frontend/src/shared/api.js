let pendingCount = 0

function setLoadingDelta(delta) {
  pendingCount = Math.max(0, pendingCount + delta)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('api-loading', { detail: { active: pendingCount > 0 } }))
  }
}

export async function api(url, body) {
  const options = { method: 'GET' }

  if (body !== undefined) {
    options.method = 'POST'
    if (body instanceof FormData) {
      options.body = body
    } else {
      options.headers = { 'Content-Type': 'application/json' }
      options.body = JSON.stringify(body)
    }
  }

  setLoadingDelta(1)
  try {
    const res = await fetch(url, options)
    if (res.status === 401 && typeof window !== 'undefined' && window.sessionStorage.getItem('alexbook_user')) {
      window.dispatchEvent(new CustomEvent('session-expired'))
    }
    const payload = await res.json().catch(() => null)
    if (!res.ok || !payload || payload.success === false) {
      const err = new Error(payload?.message || 'Unable to complete the request.')
      err.status = res.status
      throw err
    }
    return payload.data
  } finally {
    setLoadingDelta(-1)
  }
}
