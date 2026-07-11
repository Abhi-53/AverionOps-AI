let accessToken = null;
let onSessionExpiredCallback = null;

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export const setSessionExpiredCallback = (cb) => {
  onSessionExpiredCallback = cb;
};

export const getAccessToken = () => accessToken;
export const setAccessToken = (token) => {
  accessToken = token;
};

// Generic fetch wrapper with interceptors
export async function apiRequest(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const fetchOptions = {
    ...options,
    headers
  };

  try {
    let response = await fetch(`${API_BASE}${url}`, fetchOptions);

    // If unauthorized, attempt to silent-refresh the access token
    if (response.status === 401 && !url.includes('/api/auth/refresh') && !url.includes('/api/auth/login')) {
      console.log('Access token expired, attempting silent token refresh...');
      const refreshSuccess = await attemptSilentRefresh();

      if (refreshSuccess) {
        // Retry original request with new token
        headers['Authorization'] = `Bearer ${accessToken}`;
        response = await fetch(`${API_BASE}${url}`, fetchOptions);
      } else {
        // If refresh fails, clear token and notify session expired
        accessToken = null;
        if (onSessionExpiredCallback) {
          onSessionExpiredCallback();
        }
        throw new Error('Session expired. Please log in again.');
      }
    }

    let data = {};
    let text = '';
    try {
      text = await response.text();
      data = text ? JSON.parse(text) : {};
    } catch (parseError) {
      throw new Error(`Connection Error (${response.status})`);
    }

    if (!response.ok) {
      throw new Error(data.message || `API request failed with status ${response.status}.`);
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${url}:`, error.message);
    throw error;
  }
}

// Silent Refresh helper
async function attemptSilentRefresh() {
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      try {
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        accessToken = data.accessToken;
        return true;
      } catch (e) {
        console.error('Failed to parse silent refresh response:', e);
        return false;
      }
    }
    return false;
  } catch (err) {
    console.error('Failed to perform token refresh:', err);
    return false;
  }
}

// Auth API endpoints mapping
const authService = {
  login: async (email, password, role) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role })
    });
    accessToken = data.accessToken;
    return data;
  },

  register: async (registerData) => {
    return await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(registerData)
    });
  },

  verifyOtp: async (email, otpCode) => {
    return await apiRequest('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otpCode })
    });
  },

  resendOtp: async (email) => {
    return await apiRequest('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  forgotPassword: async (email) => {
    return await apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  verifyResetOtp: async (email, otpCode) => {
    return await apiRequest('/api/auth/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otpCode })
    });
  },

  resetPassword: async (email, otpCode, password, confirmPassword) => {
    return await apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otpCode, password, confirmPassword })
    });
  },

  logout: async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.warn('Logout endpoint failed, clearing token locally anyway.');
    }
    accessToken = null;
  },

  refreshSession: async () => {
    const success = await attemptSilentRefresh();
    if (success) {
      return await apiRequest('/api/auth/me');
    }
    return null;
  },

  impersonate: async (employeeId) => {
    const data = await apiRequest('/api/auth/impersonate', {
      method: 'POST',
      body: JSON.stringify({ employeeId })
    });
    accessToken = data.accessToken;
    return data;
  },

  stopImpersonation: async () => {
    const data = await apiRequest('/api/auth/stop-impersonation', {
      method: 'POST'
    });
    accessToken = data.accessToken;
    return data;
  }
};

export default authService;
