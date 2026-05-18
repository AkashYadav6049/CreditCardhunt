/**
 * In Vite dev, use same-origin `/api` so the dev server can proxy to the backend (no cross-origin/CORS).
 * Production / built preview on localhost without proxy still talks to :5000 unless VITE_API_URL is set.
 */
function resolveDefaultApiBase(): string {
  if (typeof globalThis.window === 'undefined') {
    return '/api';
  }
  const host = globalThis.window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (import.meta.env.DEV && isLocal) {
    return '/api';
  }
  if (isLocal) {
    return 'http://localhost:5000/api';
  }
  return '/api';
}

const envApi = (import.meta as any).env?.VITE_API_URL as string | undefined;
export const API_BASE_URL = (envApi && envApi.trim()) || resolveDefaultApiBase();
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

export function getAuthHeaders(extraHeaders: HeadersInit = {}): HeadersInit {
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

/** True when fetch never reached the server (offline, wrong port, CORS, etc.). */
export type NetworkFailure = { networkFailure: true };

export function explainNetworkError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    /failed to fetch|networkerror|load failed|network request failed|unexpected end of json|unterminated string in json/i.test(
      raw
    )
  ) {
    const devProxy =
      import.meta.env.DEV && API_BASE_URL === '/api'
        ? ' The dev app calls /api on this port and Vite forwards to http://localhost:5000.'
        : '';
    return `Cannot reach the API (${API_BASE_URL}).${devProxy} Start the backend: cd server && npm run dev. In server/.env set PORT=5000 (or set VITE_API_URL in the frontend to match your API).`;
  }
  return raw;
}

/** Use instead of response.json() — avoids "Unexpected end of JSON input" on empty/HTML error bodies. */
export async function parseResponseAsApiJson<T>(response: Response): Promise<APIResponse<T>> {
  const text = await response.text();
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      success: false,
      error: `Empty response (HTTP ${response.status}). Start the API (cd server && npm run dev). Check MONGODB_URI in server/.env. Super admin is stored in MongoDB collection "adminusers" (password as hash). Run: cd server && npm run sync-admin — or set SYNC_SUPER_ADMIN_ON_START=true in server/.env to sync SUPER_ADMIN_* on each API start.`,
    };
  }
  try {
    return JSON.parse(trimmed) as APIResponse<T>;
  } catch {
    return {
      success: false,
      error: `Invalid JSON from server (HTTP ${response.status}). Check that the backend is running and not returning an HTML error page.`,
    };
  }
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
    return parseResponseAsApiJson<any[]>(response);
  },

  // Get single card by ID
  getById: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/cards/${id}`);
    return parseResponseAsApiJson<any>(response);
  },

  // Get card by slug
  getBySlug: async (slug: string) => {
    const response = await fetch(`${API_BASE_URL}/cards/slug/${slug}`);
    return parseResponseAsApiJson<any>(response);
  },

  // Create new card (admin only)
  create: async (cardData: any) => {
    const response = await fetch(`${API_BASE_URL}/cards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(cardData),
    });
    return parseResponseAsApiJson<any>(response);
  },

  // Update card (admin only)
  update: async (id: string, cardData: any) => {
    const response = await fetch(`${API_BASE_URL}/cards/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(cardData),
    });
    return parseResponseAsApiJson<any>(response);
  },

  // Delete card (admin only)
  delete: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/cards/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return parseResponseAsApiJson<void>(response);
  },
};

// Authentication API
export const authAPI = {
  login: async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      return await parseResponseAsApiJson<{ token: string; user: any }>(response);
    } catch (e) {
      return { success: false, error: explainNetworkError(e), networkFailure: true } as APIResponse<{
        token: string;
        user: any;
      }> &
        NetworkFailure;
    }
  },

  me: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: getAuthHeaders(),
      });

      return await parseResponseAsApiJson<any>(response);
    } catch (e) {
      return { success: false, error: explainNetworkError(e), networkFailure: true } as APIResponse<any> & NetworkFailure;
    }
  },

  logout: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      return await parseResponseAsApiJson<void>(response);
    } catch {
      return { success: false, error: 'Could not reach server to log out.' } as APIResponse<void>;
    }
  },

  /** Whether this session may open /database (bootstrap SUPER_ADMIN_EMAIL + super-admin only). */
  databaseBrowserAccess: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/database-browser-access`, {
        headers: getAuthHeaders(),
      });
      return await parseResponseAsApiJson<{
        allowed: boolean;
        envConfigured: boolean;
        collections?: Array<{ collection: string; access: 'read' | 'write' }>;
      }>(response);
    } catch (e) {
      return {
        success: false,
        error: explainNetworkError(e),
        networkFailure: true,
      } as APIResponse<{ allowed: boolean; envConfigured: boolean }> & NetworkFailure;
    }
  },
};

// Team admin API
export const teamAPI = {
  list: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: getAuthHeaders(),
    });

    return parseResponseAsApiJson<any[]>(response);
  },

  create: async (payload: {
    name: string;
    email: string;
    password: string;
    role?: 'super-admin' | 'team-member';
    collectionPermissions?: Array<{ collection: string; access: 'read' | 'write' }>;
  }) => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    return parseResponseAsApiJson<any>(response);
  },

  update: async (
    id: string,
    payload: {
      name?: string;
      email?: string;
      password?: string;
      role?: 'super-admin' | 'team-member';
      active?: boolean;
      collectionPermissions?: Array<{ collection: string; access: 'read' | 'write' }>;
    }
  ) => {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    return parseResponseAsApiJson<any>(response);
  },

  remove: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    return parseResponseAsApiJson<void>(response);
  },
};

// Categories API
export const categoriesAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/categories`);
    return parseResponseAsApiJson<any[]>(response);
  },
};

// Banks API
export const banksAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/banks`);
    return parseResponseAsApiJson<any[]>(response);
  },

  getCardsByBank: async (bankSlug: string) => {
    const response = await fetch(`${API_BASE_URL}/banks/${bankSlug}`);
    return parseResponseAsApiJson<any[]>(response);
  },
};

// Health check
export const healthCheck = async () => {
  const response = await fetch(`${API_BASE_URL}/health`);
  const text = (await response.text()).trim();
  if (!text) return { status: 'error', message: 'Empty response' };
  try {
    return JSON.parse(text) as { status?: string; message?: string };
  } catch {
    return { status: 'error', message: 'Invalid JSON' };
  }
};
