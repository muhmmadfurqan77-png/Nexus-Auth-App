/**
 * =============================================================================
 * Database Module (db.js)
 * =============================================================================
 * Manages all user data storage, password hashing, pre-seeded accounts,
 * and session state in the browser's localStorage / sessionStorage.
 */

// Storage Keys
const USERS_STORAGE_KEY = 'simple_auth_users';
const SESSION_STORAGE_KEY = 'simple_auth_session';

// 4 Pre-loaded Pakistani Accounts
const PAKISTANI_DEMO_USERS = [
  {
    name: 'Muhammad Ali Khan',
    email: 'ali.khan@gmail.com',
    phone: '+92 300 1234567',
    password: 'Pakistan@123',
    city: 'Karachi, Sindh',
    createdAt: 'Nov 12, 2026'
  },
  {
    name: 'Fatima Noor Ahmed',
    email: 'fatima.ahmed@yahoo.com',
    phone: '+92 321 7654321',
    password: 'Lahore@2026',
    city: 'Lahore, Punjab',
    createdAt: 'Nov 18, 2026'
  },
  {
    name: 'Bilal Tariq Chaudhry',
    email: 'bilal.tariq@gmail.com',
    phone: '+92 333 9876543',
    password: 'Islamabad@786',
    city: 'Islamabad, ICT',
    createdAt: 'Nov 22, 2026'
  },
  {
    name: 'Ayesha Siddiqui',
    email: 'ayesha.siddiqui@outlook.com',
    phone: '+92 345 5551234',
    password: 'Peshawar@99',
    city: 'Peshawar, KPK',
    createdAt: 'Nov 27, 2026'
  }
];

const AuthDB = {
  /**
   * Hashes a password using standard native Web Crypto SHA-256
   */
  async hashPassword(plainText) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainText);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Reads all registered users from localStorage
   */
  getUsers() {
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading database:', e);
      return [];
    }
  },

  /**
   * Saves users list to localStorage
   */
  saveUsers(users) {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users, null, 2));
    } catch (e) {
      console.error('Error saving to database:', e);
    }
  },

  /**
   * Finds a user by email address (case-insensitive)
   */
  findUserByEmail(email) {
    const users = this.getUsers();
    return users.find(u => (u.email || '').toLowerCase() === email.trim().toLowerCase());
  },

  /**
   * Registers a new user account
   */
  async registerUser({ name, email, phone = '', password, city = 'Pakistan' }) {
    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    if (this.findUserByEmail(cleanEmail)) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const passwordHash = await this.hashPassword(password);
    const newUser = {
      id: 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      passwordHash: passwordHash,
      city: city,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    };

    const users = this.getUsers();
    users.push(newUser);
    this.saveUsers(users);

    return { success: true, user: newUser };
  },

  /**
   * Authenticates user credentials
   */
  async authenticateUser(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    const user = this.findUserByEmail(cleanEmail);

    if (!user) {
      return { success: false, message: 'Invalid email or password.' };
    }

    const inputHash = await this.hashPassword(password);
    if (user.passwordHash !== inputHash) {
      return { success: false, message: 'Invalid email or password.' };
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || 'N/A',
        city: user.city || 'Pakistan',
        createdAt: user.createdAt
      }
    };
  },

  /**
   * Saves active session (Persistent vs Temporary)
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
   * Gets currently active session
   */
  getSession() {
    const local = localStorage.getItem(SESSION_STORAGE_KEY);
    const session = sessionStorage.getItem(SESSION_STORAGE_KEY);
    const active = local || session;
    if (!active) return null;

    try {
      return JSON.parse(active);
    } catch {
      this.clearSession();
      return null;
    }
  },

  /**
   * Clears session (Logout)
   */
  clearSession() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  },

  /**
   * Seeds the 4 Pakistani dummy accounts if not present
   */
  async seedDefaults() {
    const users = this.getUsers();
    let updated = false;

    for (const demo of PAKISTANI_DEMO_USERS) {
      const existing = users.find(u => (u.email || '').toLowerCase() === demo.email.toLowerCase());
      const hash = await this.hashPassword(demo.password);

      if (!existing) {
        users.push({
          id: 'usr_pk_' + Math.random().toString(36).substring(2, 8),
          name: demo.name,
          email: demo.email,
          phone: demo.phone,
          passwordHash: hash,
          city: demo.city,
          createdAt: demo.createdAt
        });
        updated = true;
      } else {
        if (!existing.phone || !existing.city || existing.passwordHash !== hash) {
          existing.phone = demo.phone;
          existing.city = demo.city;
          existing.passwordHash = hash;
          updated = true;
        }
      }
    }

    if (updated) {
      this.saveUsers(users);
    }
  }
};
