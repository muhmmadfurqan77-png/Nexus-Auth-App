/**
 * =============================================================================
 * Database & API Bridge Module (db.js)
 * =============================================================================
 * Connects the Nexus Auth frontend to the XAMPP PHP + MySQL backend (`api.php`)
 * backed by the `auth_db` database, and caches session state for UI rendering.
 */

const SESSION_STORAGE_KEY = 'simple_auth_session';
const API_BASE = 'api.php';

const AuthDB = {
  /**
   * Performs a JSON fetch request against the PHP/MySQL backend API.
   */
  async request(action, options = {}) {
    const response = await fetch(`${API_BASE}?action=${encodeURIComponent(action)}`, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  },

  /**
   * Verifies that the XAMPP Apache + MySQL backend is active.
   */
  async checkHealth() {
    try {
      const { ok, data } = await this.request('health', { method: 'GET' });
      return ok && data.success ? data : null;
    } catch (err) {
      console.error('Backend health check failed:', err);
      return null;
    }
  },

  /**
   * Registers a new user account in MySQL (`auth_db.users`).
   */
  async registerUser({ name, email, phone = '', password, city = 'Pakistan' }) {
    const { data } = await this.request('register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password, city })
    });
    return data;
  },

  /**
   * Authenticates user credentials against MySQL (`auth_db.users`).
   */
  async authenticateUser(email, password, remember = false) {
    const { data } = await this.request('login', {
      method: 'POST',
      body: JSON.stringify({ email, password, remember })
    });
    return data;
  },

  /**
   * Checks whether an active PHP session exists on the server.
   */
  async fetchServerSession() {
    try {
      const { ok, data } = await this.request('session', { method: 'GET' });
      if (ok && data.success && data.user) {
        this.setSession(data.user, !!data.user.remember);
        return data.user;
      }
      return null;
    } catch (err) {
      console.error('Session check failed:', err);
      return this.getSession();
    }
  },

  /**
   * Saves active session locally for fast UI hydration (Persistent vs Temporary).
   */
  setSession(user, remember = false) {
    const sessionData = {
      ...user,
      remember: remember
    };

    if (remember) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  },

  /**
   * Gets currently cached session.
   */
  getSession() {
    const local = localStorage.getItem(SESSION_STORAGE_KEY);
    const session = sessionStorage.getItem(SESSION_STORAGE_KEY);
    const active = local || session;
    if (!active) return null;

    try {
      return JSON.parse(active);
    } catch {
      this.clearLocalSession();
      return null;
    }
  },

  /**
   * Clears local cached session keys.
   */
  clearLocalSession() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  },

  /**
   * Clears both PHP server session and local session storage (Logout).
   */
  async clearSession() {
    this.clearLocalSession();
    try {
      await this.request('logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout request failed:', err);
    }
  }
};
