const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('kalakriti_token') || '';
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Cannot connect to Kalakriti backend server (port 5050). Make sure the backend is running.'
    );
  }

  const rawText = await response.text();
  let payload = {};
  try {
    payload = rawText ? JSON.parse(rawText) : {};
  } catch {
    payload = {};
  }

  if (!response.ok) {
    if (response.status >= 500 && !payload.message) {
      throw new Error(
        'Backend server is unreachable or returned an error. Check that MongoDB and backend (port 5050) are running.'
      );
    }
    throw new Error(payload.message || 'Request failed. Please try again.');
  }

  return payload;
}

export function formatINR(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const CRAFT_CATEGORIES = [
  'All',
  'Folk Paintings',
  'Handloom & Textiles',
  'Pottery & Clay',
  'Brass & Metalwork',
  'Woodcraft & Toys',
  'Jewelry & Decor',
];

export const ART_IMAGE_PRESETS = [
  { label: 'Madhubani Painting', url: '/images/madhubani-art.svg' },
  { label: 'Banarasi Katan Silk', url: '/images/banarasi-silk.svg' },
  { label: 'Jaipur Blue Pottery', url: '/images/blue-pottery.svg' },
  { label: 'Bastar Dhokra Brass', url: '/images/dhokra-brass.svg' },
  { label: 'Kutch Terracotta', url: '/images/terracotta-vase.svg' },
  { label: 'Channapatna Woodcraft', url: '/images/channapatna-toys.svg' },
];
