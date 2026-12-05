/**
 * =============================================================================
 * Main UI Controller (script.js) - Nexus Design System
 * =============================================================================
 * High-craft interaction controller:
 * - Dynamic button click ripples & hover physics
 * - Card cursor spotlight tracking
 * - Segmented password strength evaluation
 * - Form validation and view orchestration via AuthDB
 */

// DOM Elements
const authCard = document.getElementById('auth-card');
const dashboardCard = document.getElementById('dashboard-card');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const tabGlider = document.querySelector('.tab-glider');
const loginPanel = document.getElementById('login-form-panel');
const registerPanel = document.getElementById('register-form-panel');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const toastContainer = document.getElementById('toast-container');
const btnLogout = document.getElementById('btn-logout');

/* ==========================================================================
   Micro-Interactions: Cursor Spotlight & Button Ripple Physics
   ========================================================================== */

// Card cursor spotlight follower
document.querySelectorAll('.auth-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

// High-craft liquid button ripple
function createButtonRipple(e) {
  const button = e.currentTarget;
  const rect = button.getBoundingClientRect();
  const circle = document.createElement('span');
  const diameter = Math.max(rect.width, rect.height);
  const radius = diameter / 2;

  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${e.clientX - rect.left - radius}px`;
  circle.style.top = `${e.clientY - rect.top - radius}px`;
  circle.classList.add('ripple');

  const existingRipple = button.querySelector('.ripple');
  if (existingRipple) {
    existingRipple.remove();
  }

  button.appendChild(circle);
  circle.addEventListener('animationend', () => circle.remove());
}

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', createButtonRipple);
});

/* ==========================================================================
   UI Helpers & Notifications
   ========================================================================== */

function showToast(message, type = 'info', duration = 3500) {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.textContent = message;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('transitionend', () => toast.remove());
  }, duration);
}

function setFieldError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  const errorElement = document.getElementById(errorId);
  if (field && errorElement) {
    if (message) {
      field.classList.add('input-error');
      errorElement.textContent = message;
    } else {
      field.classList.remove('input-error');
      errorElement.textContent = '';
    }
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ==========================================================================
   Tab Navigation with Spring Physics
   ========================================================================== */

function switchTab(target) {
  if (target === 'register') {
    tabLogin.classList.remove('active');
    tabLogin.setAttribute('aria-selected', 'false');
    tabRegister.classList.add('active');
    tabRegister.setAttribute('aria-selected', 'true');
    tabGlider.style.transform = 'translateX(100%)';

    loginPanel.classList.remove('active');
    registerPanel.classList.add('active');
  } else {
    tabRegister.classList.remove('active');
    tabRegister.setAttribute('aria-selected', 'false');
    tabLogin.classList.add('active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabGlider.style.transform = 'translateX(0)';

    registerPanel.classList.remove('active');
    loginPanel.classList.add('active');
  }
}

tabLogin.addEventListener('click', () => switchTab('login'));
tabRegister.addEventListener('click', () => switchTab('register'));

document.querySelectorAll('.switch-to-register').forEach(btn => {
  btn.addEventListener('click', () => switchTab('register'));
});

document.querySelectorAll('.switch-to-login').forEach(btn => {
  btn.addEventListener('click', () => switchTab('login'));
});

/* ==========================================================================
   Password Visibility Toggle
   ========================================================================== */

document.querySelectorAll('.toggle-password').forEach(button => {
  button.addEventListener('click', () => {
    const targetId = button.getAttribute('data-target');
    const input = document.getElementById(targetId);
    const eyeOpen = button.querySelector('.eye-open');
    const eyeClosed = button.querySelector('.eye-closed');

    if (input.type === 'password') {
      input.type = 'text';
      eyeOpen.classList.add('hidden');
      eyeClosed.classList.remove('hidden');
    } else {
      input.type = 'password';
      eyeOpen.classList.remove('hidden');
      eyeClosed.classList.add('hidden');
    }
  });
});

/* ==========================================================================
   Segmented Password Strength Bar (4 discrete segments)
   ========================================================================== */

const regPasswordInput = document.getElementById('register-password');
const strengthMeter = document.getElementById('strength-meter');
const seg1 = document.getElementById('seg-1');
const seg2 = document.getElementById('seg-2');
const seg3 = document.getElementById('seg-3');
const seg4 = document.getElementById('seg-4');
const strengthText = document.getElementById('strength-text');
const strengthScore = document.getElementById('strength-score');

const segments = [seg1, seg2, seg3, seg4];

regPasswordInput.addEventListener('input', () => {
  const value = regPasswordInput.value;
  setFieldError('register-password', 'register-password-error', '');

  if (!value) {
    strengthMeter.classList.remove('visible');
    segments.forEach(seg => {
      seg.style.backgroundColor = '';
      seg.style.boxShadow = '';
    });
    return;
  }

  strengthMeter.classList.add('visible');

  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const config = [
    { text: 'Weak password', color: '#f43f5e', pct: '25%' },
    { text: 'Fair security', color: '#f59e0b', pct: '50%' },
    { text: 'Good security', color: '#06b6d4', pct: '75%' },
    { text: 'Strong security', color: '#10b981', pct: '100%' }
  ];

  const current = config[Math.max(0, score - 1)];

  segments.forEach((seg, idx) => {
    if (idx < score) {
      seg.style.backgroundColor = current.color;
      seg.style.boxShadow = `0 0 8px ${current.color}60`;
    } else {
      seg.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
      seg.style.boxShadow = 'none';
    }
  });

  strengthText.textContent = current.text;
  strengthText.style.color = current.color;
  strengthScore.textContent = current.pct;
  strengthScore.style.color = current.color;
});

// Clear field errors as user types
['login-email', 'login-password', 'register-name', 'register-email', 'register-phone', 'register-confirm-password'].forEach(id => {
  const input = document.getElementById(id);
  if (input) {
    input.addEventListener('input', () => {
      setFieldError(id, `${id}-error`, '');
    });
  }
});

/* ==========================================================================
   Registration Form Handler
   ========================================================================== */

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim().toLowerCase();
  const phone = document.getElementById('register-phone').value.trim();
  const password = document.getElementById('register-password').value;
  const confirmPassword = document.getElementById('register-confirm-password').value;
  const termsChecked = document.getElementById('register-terms').checked;
  const submitBtn = document.getElementById('btn-register');
  const spinner = submitBtn.querySelector('.spinner');
  const btnContent = submitBtn.querySelector('.btn-content');

  let isValid = true;

  if (!name) {
    setFieldError('register-name', 'register-name-error', 'Full name is required.');
    isValid = false;
  }

  if (!email) {
    setFieldError('register-email', 'register-email-error', 'Email address is required.');
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('register-email', 'register-email-error', 'Please enter a valid email address.');
    isValid = false;
  }

  if (!phone) {
    setFieldError('register-phone', 'register-phone-error', 'Phone number is required.');
    isValid = false;
  } else if (phone.length < 8) {
    setFieldError('register-phone', 'register-phone-error', 'Please enter a valid phone number.');
    isValid = false;
  }

  if (!password) {
    setFieldError('register-password', 'register-password-error', 'Password is required.');
    isValid = false;
  } else if (password.length < 6) {
    setFieldError('register-password', 'register-password-error', 'Password must be at least 6 characters.');
    isValid = false;
  }

  if (password !== confirmPassword) {
    setFieldError('register-confirm-password', 'register-confirm-password-error', 'Passwords do not match.');
    isValid = false;
  }

  if (!termsChecked) {
    setFieldError('register-terms', 'register-terms-error', 'You must agree to the terms to proceed.');
    isValid = false;
  }

  if (!isValid) return;

  submitBtn.disabled = true;
  spinner.classList.remove('hidden');
  btnContent.classList.add('hidden');

  try {
    const result = await AuthDB.registerUser({ name, email, phone, password, city: 'Pakistan' });

    setTimeout(() => {
      submitBtn.disabled = false;
      spinner.classList.add('hidden');
      btnContent.classList.remove('hidden');

      if (!result.success) {
        setFieldError('register-email', 'register-email-error', result.message);
        showToast(result.message, 'error');
        return;
      }

      registerForm.reset();
      strengthMeter.classList.remove('visible');
      segments.forEach(seg => {
        seg.style.backgroundColor = '';
        seg.style.boxShadow = '';
      });

      showToast('Account registered successfully! You can now sign in.', 'success');

      // Pre-fill email in Login tab and switch
      document.getElementById('login-email').value = email;
      switchTab('login');
      document.getElementById('login-password').focus();
    }, 450);

  } catch (error) {
    submitBtn.disabled = false;
    spinner.classList.add('hidden');
    btnContent.classList.remove('hidden');
    showToast('Registration error occurred. Please try again.', 'error');
  }
});

/* ==========================================================================
   Login Form Handler
   ========================================================================== */

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const remember = document.getElementById('remember-me').checked;
  const submitBtn = document.getElementById('btn-login');
  const spinner = submitBtn.querySelector('.spinner');
  const btnContent = submitBtn.querySelector('.btn-content');

  let isValid = true;

  if (!email) {
    setFieldError('login-email', 'login-email-error', 'Email is required.');
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('login-email', 'login-email-error', 'Please enter a valid email.');
    isValid = false;
  }

  if (!password) {
    setFieldError('login-password', 'login-password-error', 'Password is required.');
    isValid = false;
  }

  if (!isValid) return;

  submitBtn.disabled = true;
  spinner.classList.remove('hidden');
  btnContent.classList.add('hidden');

  try {
    const result = await AuthDB.authenticateUser(email, password, remember);

    setTimeout(() => {
      submitBtn.disabled = false;
      spinner.classList.add('hidden');
      btnContent.classList.remove('hidden');

      if (!result.success) {
        setFieldError('login-password', 'login-password-error', result.message);
        showToast(result.message, 'error');
        return;
      }

      // Save session
      AuthDB.setSession(result.user, remember);

      loginForm.reset();
      showToast(`Welcome back, ${result.user.name}!`, 'success');
      renderDashboard(result.user);
    }, 450);

  } catch (error) {
    submitBtn.disabled = false;
    spinner.classList.add('hidden');
    btnContent.classList.remove('hidden');
    showToast('Login error occurred. Try again.', 'error');
  }
});

/* ==========================================================================
   Dashboard & Session Management
   ========================================================================== */

function renderDashboard(userSession) {
  authCard.classList.add('hidden');
  dashboardCard.classList.remove('hidden');

  const initials = (userSession.name || 'User')
    .split(' ')
    .filter(Boolean)
    .map(part => part[0].toUpperCase())
    .slice(0, 2)
    .join('') || 'PK';

  document.getElementById('dash-avatar').textContent = initials;
  document.getElementById('dash-name').textContent = userSession.name;
  document.getElementById('dash-email').textContent = userSession.email;
  const dashPhone = document.getElementById('dash-phone');
  if (dashPhone) dashPhone.textContent = userSession.phone || 'N/A';
  const dashCity = document.getElementById('dash-city');
  if (dashCity) dashCity.textContent = userSession.city || 'Pakistan';
  document.getElementById('dash-created').textContent = userSession.createdAt || 'N/A';
  document.getElementById('dash-session').textContent = userSession.remember
    ? 'Persistent (30 Days)'
    : 'Session Only';
}

async function checkActiveSession() {
  const activeSession = await AuthDB.fetchServerSession();
  if (activeSession) {
    renderDashboard(activeSession);
  }
}

btnLogout.addEventListener('click', async () => {
  await AuthDB.clearSession();

  dashboardCard.classList.add('hidden');
  authCard.classList.remove('hidden');
  switchTab('login');
  showToast('You have been signed out safely.', 'info');
});

document.getElementById('forgot-password-link').addEventListener('click', (e) => {
  e.preventDefault();
  showToast('Password recovery instructions sent (Simulation).', 'info');
});

// App Initialization: Check XAMPP backend health & active PHP session
document.addEventListener('DOMContentLoaded', async () => {
  const health = await AuthDB.checkHealth();
  if (!health) {
    showToast('Backend offline: start XAMPP Apache & MySQL.', 'error', 5000);
  }
  await checkActiveSession();
});
