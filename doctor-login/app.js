(function() {
  const qs = (sel, parent = document) => parent.querySelector(sel);
  const qsa = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  function showToast(message, type = 'info', timeout = 2800) {
    const container = qs('#toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${message}</span><button class="close" aria-label="Dismiss">✕</button>`;
    container.appendChild(el);
    const close = () => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 180);
    };
    el.querySelector('.close').addEventListener('click', close);
    setTimeout(close, timeout);
  }

  function setTheme(theme) {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('medipro_theme', theme);
  }

  function initTheme() {
    const saved = localStorage.getItem('medipro_theme');
    if (saved) setTheme(saved);
    else {
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      setTheme(prefersLight ? 'light' : 'dark');
    }
    const toggle = qs('#themeToggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const isLight = document.documentElement.classList.contains('light');
        setTheme(isLight ? 'dark' : 'light');
      });
    }
  }

  function validateEmail(value) {
    return /.+@.+\..+/.test(String(value).trim());
  }

  function getUsers() {
    try { return JSON.parse(localStorage.getItem('medipro_doctor_users') || '[]'); }
    catch { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem('medipro_doctor_users', JSON.stringify(users));
  }

  function findUserByEmail(email) {
    const users = getUsers();
    return users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
  }

  function setLoggedIn(email) {
    localStorage.setItem('medipro_logged_in', JSON.stringify({ email, at: Date.now() }));
  }

  function getLoggedIn() {
    try { return JSON.parse(localStorage.getItem('medipro_logged_in') || 'null'); }
    catch { return null; }
  }

  function logout() {
    localStorage.removeItem('medipro_logged_in');
    showToast('You have been logged out', 'info');
    setTimeout(() => { window.location.href = './index.html'; }, 600);
  }

  function seedDemoUser() {
    // Seed a demo user if none exists, for easy login
    const users = getUsers();
    if (!users.some(u => u.email === 'doctor@hospital.com')) {
      users.push({
        name: 'Dr. Meredith Grey',
        email: 'doctor@hospital.com',
        password: 'Doctor@123',
        specialization: 'General Surgery',
        license: 'MD-123456'
      });
      saveUsers(users);
    }
  }

  function initLoginPage() {
    const form = qs('#loginForm');
    if (!form) return; // Not on login page

    seedDemoUser();
    initTheme();

    const emailEl = qs('#email');
    const passwordEl = qs('#password');
    const rememberEl = qs('#rememberMe');

    const rememberedEmail = localStorage.getItem('medipro_remember_email');
    if (rememberedEmail) {
      emailEl.value = rememberedEmail;
      rememberEl.checked = true;
    }

    const togglePasswordBtn = qs('#togglePassword');
    togglePasswordBtn.addEventListener('click', () => {
      const isPassword = passwordEl.type === 'password';
      passwordEl.type = isPassword ? 'text' : 'password';
    });

    const forgotBtn = qs('#forgotPasswordBtn');
    forgotBtn.addEventListener('click', () => openModal('#resetModal'));

    const contactBtn = qs('#contactSupportBtn');
    contactBtn.addEventListener('click', () => {
      showToast('Support contacted. We will reach out shortly.', 'info');
    });

    const googleBtn = qs('#googleBtn');
    googleBtn.addEventListener('click', () => showToast('Google sign-in is not configured in demo.', 'info'));

    const appleBtn = qs('#appleBtn');
    appleBtn.addEventListener('click', () => showToast('Apple sign-in is not configured in demo.', 'info'));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailEl.value.trim();
      const password = passwordEl.value;

      let valid = true;
      const emailError = qs('[data-error-for="email"]');
      const passError = qs('[data-error-for="password"]');
      emailError.textContent = '';
      passError.textContent = '';

      if (!validateEmail(email)) { emailError.textContent = 'Enter a valid email.'; valid = false; }
      if (!password || password.length < 6) { passError.textContent = 'Password must be at least 6 characters.'; valid = false; }
      if (!valid) return;

      const user = findUserByEmail(email);
      if (!user || user.password !== password) {
        passError.textContent = 'Incorrect email or password.';
        showToast('Login failed. Check your credentials.', 'error');
        return;
      }

      if (rememberEl.checked) localStorage.setItem('medipro_remember_email', email);
      else localStorage.removeItem('medipro_remember_email');

      setLoggedIn(email);
      showToast('Welcome back, Doctor!', 'success');
      setTimeout(() => { window.location.href = './dashboard.html'; }, 600);
    });

    // Reset form
    const resetForm = qs('#resetForm');
    resetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const resetEmail = qs('#resetEmail').value.trim();
      const errorEl = qs('[data-error-for="resetEmail"]');
      errorEl.textContent = '';
      if (!validateEmail(resetEmail)) { errorEl.textContent = 'Enter a valid email.'; return; }
      closeModal('#resetModal');
      showToast('If an account exists, a reset link has been sent.', 'success');
    });

    // Modal wiring
    qsa('[data-close-modal]').forEach(el => el.addEventListener('click', () => closeModal('#resetModal')));
    qs('#resetModal').addEventListener('click', (e) => {
      if (e.target.matches('#resetModal')) closeModal('#resetModal');
    });
  }

  function openModal(sel) {
    const m = qs(sel);
    if (!m) return;
    m.setAttribute('aria-hidden', 'false');
  }
  function closeModal(sel) {
    const m = qs(sel);
    if (!m) return;
    m.setAttribute('aria-hidden', 'true');
  }

  function initRegisterPage() {
    initTheme();
    const form = qs('#registerForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const name = formData.get('name').trim();
      const email = formData.get('email').trim();
      const password = formData.get('password');
      const specialization = formData.get('specialization').trim();
      const license = formData.get('license').trim();
      const agree = formData.get('agree') === 'on';

      const errors = {
        name: name.length < 2 ? 'Enter your full name.' : '',
        email: !validateEmail(email) ? 'Enter a valid email.' : '',
        password: password.length < 6 ? 'Min 6 characters.' : '',
        specialization: specialization ? '' : 'Enter specialization.',
        license: license ? '' : 'Enter license number.',
        agree: agree ? '' : 'You must accept the terms.'
      };

      // Set errors
      Object.entries(errors).forEach(([key, val]) => {
        const el = qs(`[data-error-for="${key}"]`);
        if (el) el.textContent = val;
      });

      const hasError = Object.values(errors).some(Boolean);
      if (hasError) { showToast('Please fix the highlighted fields.', 'error'); return; }

      if (findUserByEmail(email)) { qs('[data-error-for="email"]').textContent = 'Email already registered.'; return; }

      const users = getUsers();
      users.push({ name, email, password, specialization, license });
      saveUsers(users);
      localStorage.setItem('medipro_remember_email', email);
      showToast('Account created. Please sign in.', 'success');
      setTimeout(() => { window.location.href = './index.html'; }, 600);
    });
  }

  function initDashboardPage() {
    initTheme();
    const dash = qs('#dashboard');
    if (!dash) return;

    const session = getLoggedIn();
    if (!session) { window.location.href = './index.html'; return; }

    const user = findUserByEmail(session.email);
    if (!user) { window.location.href = './index.html'; return; }

    const nameEl = qs('#doctorName');
    nameEl.textContent = user.name || user.email;

    // Stats demo
    qs('#appointmentsToday').textContent = '12';
    qs('#patientsWaiting').textContent = '5';
    qs('#avgSatisfaction').textContent = '4.8 / 5';

    // Table demo
    const tbody = qs('#upcomingTbody');
    const demoRows = [
      { time: '09:00', patient: 'John Carter', reason: 'Follow-up', status: 'On time' },
      { time: '10:15', patient: 'Jane Foster', reason: 'MRI Review', status: 'Delayed' },
      { time: '11:30', patient: 'Sam Wilson', reason: 'Annual Physical', status: 'On time' },
      { time: '13:00', patient: 'Peter Parker', reason: 'Lab Results', status: 'On time' },
      { time: '14:45', patient: 'Bruce Wayne', reason: 'Consultation', status: 'Pending' },
    ];
    tbody.innerHTML = demoRows.map(r => `
      <tr>
        <td>${r.time}</td>
        <td>${r.patient}</td>
        <td>${r.reason}</td>
        <td>${badgeFor(r.status)}</td>
      </tr>
    `).join('');

    function badgeFor(status) {
      const map = {
        'On time': 'success',
        'Delayed': 'warn',
        'Pending': 'info',
      };
      const cls = map[status] || 'info';
      return `<span class="badge ${cls}">${status}</span>`;
    }

    // Actions
    qs('#logoutBtn').addEventListener('click', logout);
    qs('#themeToggle').addEventListener('click', () => {
      const isLight = document.documentElement.classList.contains('light');
      setTheme(isLight ? 'dark' : 'light');
    });
    qs('#quickNew').addEventListener('click', () => showToast('New appointment scheduled (demo).', 'success'));
    qs('#quickMessage').addEventListener('click', () => showToast('Secure message sent (demo).', 'info'));
    qs('#quickSync').addEventListener('click', () => showToast('EHR sync complete (demo).', 'success'));
  }

  function initLegalPages() { initTheme(); }

  document.addEventListener('DOMContentLoaded', () => {
    initLoginPage();
    initRegisterPage();
    initDashboardPage();
    initLegalPages();
  });
})();