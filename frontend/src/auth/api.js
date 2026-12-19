import { api } from '../shared/api'
import { delay, mockAdminRequests, mockProfiles, readMockClientProfile, writeMockClientProfile } from './mocks'

const useMocks = true

// pending owner confirmation
const ENDPOINTS = {
  signIn: '/api/auth/login.php',
  signUp: '/api/auth/register.php',
  logout: '/api/auth/logout.php',
  requestStatus: '/api/auth/request-status.php',
  reapplyAdminRequest: '/api/auth/reapply.php',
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
    if (accountType === 'Client') {
      writeMockClientProfile(null)
      return { ...mockProfiles.Client }
    }
    return { ...mockProfiles.Admin }
  }
  return api(ENDPOINTS.signIn, { accountType, username, password })
}

export async function logoutUser() {
  if (useMocks) {
    await delay(100)
    window.sessionStorage.removeItem('alexbook_mock_cart')
    writeMockClientProfile(null)
    return {}
  }
  return api(ENDPOINTS.logout, {})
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
    writeMockClientProfile(created)
    return { user: created, message: 'Client account created.' }
  }
  return api(ENDPOINTS.signUp, payload)
}

export async function getProfile(role = 'Client') {
  if (useMocks) {
    await delay()
    if (role === 'Client') return readMockClientProfile()
    return { ...mockProfiles.Admin }
  }
  return api(ENDPOINTS.profileView)
}

export async function updateProfile(payload, role = 'Client') {
  if (useMocks) {
    await delay()
    const isForm = payload instanceof FormData
    const getVal = (k) => (isForm ? payload.get(k) : payload[k])
    const current = role === 'Client' ? readMockClientProfile() : { ...mockProfiles.Admin }
    const updated = {
      ...current,
      firstName: getVal('firstName') ?? current.firstName,
      lastName: getVal('lastName') ?? current.lastName,
      email: getVal('email') ?? current.email,
      phone: getVal('phone') ?? current.phone,
      shippingAddress: role === 'Client' ? (getVal('shippingAddress') ?? current.shippingAddress) : null,
    }
    if (role === 'Client') {
      writeMockClientProfile(updated)
    } else {
      mockProfiles.Admin = updated
    }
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

export async function requestStatus({ username, password }) {
  if (useMocks) {
    await delay()
    const cleanUser = username.trim()
    if (!cleanUser || !password) {
      throw new Error('Enter your username and password.')
    }
    const target = mockAdminRequests.find((r) => r.username === cleanUser)
    if (!target) throw new Error('No Admin request found for those credentials.')
    return { status: target.status, decisionNote: target.decisionNote || '' }
  }
  return api(ENDPOINTS.requestStatus, { username, password })
}

export async function reapplyAdminRequest({ username, password }) {
  if (useMocks) {
    await delay()
    const cleanUser = username.trim()
    if (!cleanUser || !password) {
      throw new Error('Enter your username and password.')
    }
    const target = mockAdminRequests.find((r) => r.username === cleanUser)
    if (!target) throw new Error('No Admin request found for those credentials.')
    if (target.status !== 'Rejected') {
      throw new Error('Only rejected requests can be resubmitted.')
    }
    target.status = 'Pending'
    target.decisionNote = ''
    target.reviewedBy = null
    target.reviewedAt = null
    return { status: 'Pending' }
  }
  return api(ENDPOINTS.reapplyAdminRequest, { username, password })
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
