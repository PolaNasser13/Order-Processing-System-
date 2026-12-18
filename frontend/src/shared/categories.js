export const CATEGORY_LIST = ['Science', 'Art', 'Religion', 'History', 'Geography']

export const CATEGORY_META = {
  Science: {
    color: 'var(--cyan)',
    hex: '#5CD6E6',
    coverBg: 'var(--cover-science)',
    icon: 'atom',
  },
  Art: {
    color: 'var(--magenta)',
    hex: '#E873C6',
    coverBg: 'var(--cover-art)',
    icon: 'palette',
  },
  Religion: {
    color: 'var(--amber)',
    hex: '#F0B45A',
    coverBg: 'var(--cover-religion)',
    icon: 'dome',
  },
  History: {
    color: 'var(--violet)',
    hex: '#A58BFF',
    coverBg: 'var(--cover-history)',
    icon: 'column',
  },
  Geography: {
    color: 'var(--blue)',
    hex: '#7C9BFF',
    coverBg: 'var(--cover-geography)',
    icon: 'globe',
  },
}

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.Geography
}
