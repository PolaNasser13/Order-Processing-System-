export const CATEGORIES = ['Science', 'Art', 'Religion', 'History', 'Geography']
export const CATEGORY_LIST = CATEGORIES

export const CATEGORY_META = {
  Science: {
    color: 'var(--cyan)',
    hex: '#5CD6E6',
    coverBg: 'var(--cover-science)',
    icon: 'atom',
    jacket: { field: '#1F6F78', ink: '#0B2A2E', cream: '#F1E7D0', spot: '#F2B544', text: '#F1E7D0' },
  },
  Art: {
    color: 'var(--magenta)',
    hex: '#E873C6',
    coverBg: 'var(--cover-art)',
    icon: 'palette',
    jacket: { field: '#A63A60', ink: '#2A0E1C', cream: '#F1E7D0', spot: '#F2C14E', text: '#F1E7D0' },
  },
  Religion: {
    color: 'var(--amber)',
    hex: '#F0B45A',
    coverBg: 'var(--cover-religion)',
    icon: 'dome',
    jacket: { field: '#D9A441', ink: '#2B1B06', cream: '#F1E7D0', spot: '#1F6F78', text: '#2B1B06' },
  },
  History: {
    color: 'var(--violet)',
    hex: '#A58BFF',
    coverBg: 'var(--cover-history)',
    icon: 'column',
    jacket: { field: '#5B49A8', ink: '#1B1440', cream: '#F1E7D0', spot: '#E8A33D', text: '#F1E7D0' },
  },
  Geography: {
    color: 'var(--blue)',
    hex: '#7C9BFF',
    coverBg: 'var(--cover-geography)',
    icon: 'globe',
    jacket: { field: '#2F5FB3', ink: '#0E1E3F', cream: '#F1E7D0', spot: '#F28C5B', text: '#F1E7D0' },
  },
}

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.Geography
}
