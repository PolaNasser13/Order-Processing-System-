import { api } from '../shared/api'
import { delay, mockAdminRequests, mockProfiles } from './mocks'

const useMocks = true

// pending owner confirmation
const ENDPOINTS = {
  signIn: '/api/auth/login.php',
  signUp: '/api/auth/register.php',
  logout: '/api/auth/logout.php',
  profileView: '/api/profile/view.php',
  profileUpdate: '/api/profile/update.php',
  requestsList: '/api/admin-requests/list.php',
  requestsDecide: '/api/admin-requests/decide.php',
}

export async function signInUser({ accountType, username, password }) {
  if (useMocks) {
    await delay()
    if (!username.trim() || !password) {
      throw new Error('Enter your username and password.')
    }
    // temporary mock sign-in accepting any credentials until Person 1 connects PHP
    const base = mockProfiles[accountType] || mockProfiles.Client
    return { ...base }
  }
  return api(ENDPOINTS.signIn, { accountType, username, password })
}

export async function signUpUser(payload) {
  if (useMocks) {
    await delay()
    if (payload.accountType === 'Admin') {
      mockAdminRequests.unshift({
        requestId: Date.now(),
        firstName: payload.firstName,
        lastName: payload.lastName,
        username: payload.username,
        email: payload.email,
        phone: payload.phone,
        status: 'Pending',
        decisionNote: '',
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      })
      return {
        status: 'Pending',
        decisionNote: '',
        message: 'Registration request submitted. An existing Admin must approve your account before sign in.',
      }
    }
    const created = {
      userId: 15,
      role: 'Client',
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone,
      shippingAddress: payload.shippingAddress,
      profileImage: '',
    }
    mockProfiles.Client = created
    return { user: created, message: 'Client account created.' }
  }
  return api(ENDPOINTS.signUp, payload)
}

export async function getProfile(role = 'Client') {
  if (useMocks) {
    await delay()
    return { ...(mockProfiles[role] || mockProfiles.Client) }
  }
  return api(ENDPOINTS.profileView)
}

export async function updateProfile(payload, role = 'Client') {
  if (useMocks) {
    await delay()
    const isForm = payload instanceof FormData
    const getVal = (k) => (isForm ? payload.get(k) : payload[k])
    const current = mockProfiles[role] || mockProfiles.Client
    const updated = {
      ...current,
      firstName: getVal('firstName') ?? current.firstName,
      lastName: getVal('lastName') ?? current.lastName,
      email: getVal('email') ?? current.email,
      phone: getVal('phone') ?? current.phone,
      shippingAddress: role === 'Client' ? (getVal('shippingAddress') ?? current.shippingAddress) : null,
    }
    mockProfiles[role] = updated
    return { ...updated }
  }
  return api(ENDPOINTS.profileUpdate, payload)
}

export async function listAdminRequests() {
  if (useMocks) {
    await delay()
    return mockAdminRequests.filter((r) => r.status === 'Pending').map((r) => ({ ...r }))
  }
  return api(ENDPOINTS.requestsList)
}

export async function decideAdminRequest({ requestId, decision, decisionNote = '' }) {
  if (useMocks) {
    await delay()
    const target = mockAdminRequests.find((r) => r.requestId === requestId)
    if (!target) throw new Error('Request not found.')
    target.status = decision
    target.decisionNote = decisionNote
    return { ...target }
  }
  return api(ENDPOINTS.requestsDecide, { requestId, decision, decisionNote })
}
