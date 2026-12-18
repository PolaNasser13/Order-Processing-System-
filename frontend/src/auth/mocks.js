export function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const CLIENT_PROFILE_KEY = 'alexandria_mock_client_profile'

export const mockProfiles = {
  Client: {
    userId: 15,
    role: 'Client',
    firstName: 'Ahmed',
    lastName: 'Ali',
    email: 'ahmed.ali@alexandria.edu',
    phone: '01012345678',
    shippingAddress: '14 El-Horreya Avenue, Alexandria',
    profileImage: '',
  },
  Admin: {
    userId: 1,
    role: 'Admin',
    firstName: 'Sara',
    lastName: 'Hassan',
    email: 'sara.hassan@alexandria.edu',
    phone: '01098765432',
    shippingAddress: null,
    profileImage: '',
  },
}

export function readMockClientProfile() {
  if (typeof window === 'undefined') return { ...mockProfiles.Client }
  try {
    const raw = window.sessionStorage.getItem(CLIENT_PROFILE_KEY)
    if (!raw) return { ...mockProfiles.Client }
    return { ...mockProfiles.Client, ...JSON.parse(raw) }
  } catch {
    return { ...mockProfiles.Client }
  }
}

export function writeMockClientProfile(profile) {
  if (typeof window === 'undefined') return
  if (!profile) {
    window.sessionStorage.removeItem(CLIENT_PROFILE_KEY)
    return
  }
  window.sessionStorage.setItem(CLIENT_PROFILE_KEY, JSON.stringify(profile))
}

export const mockAdminRequests = [
  {
    requestId: 101,
    firstName: 'Omar',
    lastName: 'Fathy',
    username: 'omar.fathy',
    email: 'omar.fathy@alexandria.edu',
    phone: '01122334455',
    status: 'Pending',
    decisionNote: '',
    createdAt: '2026-12-14 10:15:00',
  },
  {
    requestId: 102,
    firstName: 'Salma',
    lastName: 'Nabil',
    username: 'salma.n',
    email: 'salma.n@alexandria.edu',
    phone: '01234567890',
    status: 'Pending',
    decisionNote: '',
    createdAt: '2026-12-16 14:40:00',
  },
  {
    requestId: 103,
    firstName: 'Karim',
    lastName: 'Adel',
    username: 'karim.adel',
    email: 'karim.adel@alexandria.edu',
    phone: '01555667788',
    status: 'Pending',
    decisionNote: '',
    createdAt: '2026-12-17 09:05:00',
  },
]
