import { api } from '../shared/api'

const ENDPOINTS = {
  me: '/api/auth/me.php',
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

export async function getCurrentUser() {
  return api(ENDPOINTS.me)
}

export async function signInUser({ accountType, username, password }) {
  return api(ENDPOINTS.signIn, { accountType, username, password })
}

export async function logoutUser() {
  return api(ENDPOINTS.logout, {})
}

export async function signUpUser(payload) {
  return api(ENDPOINTS.signUp, payload)
}

export async function getProfile() {
  return api(ENDPOINTS.profileView)
}

export async function updateProfile(payload) {
  return api(ENDPOINTS.profileUpdate, payload)
}

export async function listAdminRequests() {
  return api(ENDPOINTS.requestsList)
}

export async function requestStatus({ username, password }) {
  return api(ENDPOINTS.requestStatus, { username, password })
}

export async function reapplyAdminRequest({ username, password }) {
  return api(ENDPOINTS.reapplyAdminRequest, { username, password })
}

export async function decideAdminRequest({ requestId, decision, decisionNote = '' }) {
  return api(ENDPOINTS.requestsDecide, { requestId, decision, decisionNote })
}
