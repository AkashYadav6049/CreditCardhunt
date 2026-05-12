const defaultApiBase =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:5000/api'
    : '/api';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || defaultApiBase;
const AUTH_TOKEN_KEY = 'creditcardhunt_admin_token';

export function getStoredAdminToken() {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
}

export function setStoredAdminToken(token: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearStoredAdminToken() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}

function getAuthHeaders(extraHeaders: HeadersInit = {}): HeadersInit {
  const token = getStoredAdminToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
}

interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}

// Cards API
export const cardsAPI = {
  // Get all cards with filters
  getAll: async (params?: {
    category?: string;
    bank?: string;
    tier?: string;
    network?: string;
    featured?: boolean;
    trending?: boolean;
    search?: string;
    sortBy?: string;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.bank) queryParams.append('bank', params.bank);
    if (params?.tier) queryParams.append('tier', params.tier);
    if (params?.network) queryParams.append('network', params.network);
    if (params?.featured !== undefined) queryParams.append('featured', String(params.featured));
    if (params?.trending !== undefined) queryParams.append('trending', String(params.trending));
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.limit) queryParams.append('limit', String(params.limit));

    const response = await fetch(`${API_BASE_URL}/cards?${queryParams.toString()}`);
    const data: APIResponse<any[]> = await response.json();
    return data;
  },

  // Get single card by ID
  getById: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/cards/${id}`);
    const data: APIResponse<any> = await response.json();
    return data;
  },

  // Get card by slug
  getBySlug: async (slug: string) => {
    const response = await fetch(`${API_BASE_URL}/cards/slug/${slug}`);
    const data: APIResponse<any> = await response.json();
    return data;
  },

  // Create new card (admin only)
  create: async (cardData: any) => {
    const response = await fetch(`${API_BASE_URL}/cards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(cardData),
    });
    const data: APIResponse<any> = await response.json();
    return data;
  },

  // Update card (admin only)
  update: async (id: string, cardData: any) => {
    const response = await fetch(`${API_BASE_URL}/cards/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(cardData),
    });
    const data: APIResponse<any> = await response.json();
    return data;
  },

  // Delete card (admin only)
  delete: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/cards/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data: APIResponse<void> = await response.json();
    return data;
  },
};

// Authentication API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    return data as APIResponse<{ token: string; user: any }>;
  },

  me: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    return data as APIResponse<any>;
  },

  logout: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    return data as APIResponse<void>;
  },
};

// Team admin API
export const teamAPI = {
  list: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    return data as APIResponse<any[]>;
  },

  create: async (payload: { name: string; email: string; password: string; role?: 'super-admin' | 'team-member' }) => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    return data as APIResponse<any>;
  },

  update: async (id: string, payload: { name?: string; email?: string; password?: string; role?: 'super-admin' | 'team-member'; active?: boolean }) => {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    return data as APIResponse<any>;
  },

  remove: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    return data as APIResponse<void>;
  },
};

// Categories API
export const categoriesAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/categories`);
    const data: APIResponse<any[]> = await response.json();
    return data;
  },
};

// Banks API
export const banksAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/banks`);
    const data: APIResponse<any[]> = await response.json();
    return data;
  },

  getCardsByBank: async (bankSlug: string) => {
    const response = await fetch(`${API_BASE_URL}/banks/${bankSlug}`);
    const data: APIResponse<any[]> = await response.json();
    return data;
  },
};

// Health check
export const healthCheck = async () => {
  const response = await fetch(`${API_BASE_URL}/health`);
  const data = await response.json();
  return data;
};
