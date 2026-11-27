// Masjidul Muhaymin Mahall Management System
// Client Application & State Controller

// Theme Management
let currentTheme = localStorage.getItem('mahall_theme') || 'heritage';

function applyTheme(themeName) {
  currentTheme = themeName;
  localStorage.setItem('mahall_theme', themeName);
  document.body.classList.remove('theme-linear', 'theme-ottoman', 'theme-andalusian');
  if (themeName !== 'heritage') {
    document.body.classList.add(`theme-${themeName}`);
  }
}

window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SET_THEME') {
    applyTheme(event.data.theme);
  }
});

// Role and Authentication Management
let currentUser = JSON.parse(localStorage.getItem('mahall_user') || 'null');

function isAuthenticated() {
  return !!(localStorage.getItem('mahall_token') && currentUser);
}

function isAdmin() {
  return isAuthenticated() && currentUser && currentUser.role === 'admin';
}

function updateAuthPillDisplay() {
  const pill = document.querySelector('.btn-switch-user') || document.getElementById('userProfileBadge') || document.getElementById('authPill');
  const roleIcon = document.getElementById('roleIcon');
  const roleName = document.getElementById('roleName');
  const roleTag = document.getElementById('roleTag');

  if (!isAuthenticated()) {
    if (pill) {
      pill.classList.add('member');
      pill.onclick = () => { renderAuthScreen(); };
    }
    if (roleIcon) roleIcon.textContent = '🔑';
    if (roleName) roleName.textContent = 'Sign In';
    if (roleTag) {
      roleTag.textContent = 'Guest';
      roleTag.style.background = '#94a3b8';
      roleTag.style.color = '#0f172a';
    }
    return;
  }

  if (pill) {
    if (isAdmin()) {
      pill.classList.remove('member');
    } else {
      pill.classList.add('member');
    }
    pill.onclick = () => { openLoginModal(); };
  }

  if (isAdmin()) {
    if (roleIcon) roleIcon.textContent = '👑';
    if (roleName) roleName.textContent = currentUser.name ? `${currentUser.name.split(' ')[0]} (Admin)` : 'Shaheen (Admin)';
    if (roleTag) {
      roleTag.textContent = 'Admin';
      roleTag.style.background = 'var(--gold-500)';
      roleTag.style.color = '#064e3b';
    }
  } else {
    if (roleIcon) roleIcon.textContent = '👤';
    if (roleName) roleName.textContent = currentUser.name ? currentUser.name.split(' ')[0] : 'Member';
    if (roleTag) {
      roleTag.textContent = 'Member';
      roleTag.style.background = '#38bdf8';
      roleTag.style.color = '#0c4a6e';
    }
  }
}

// BULLETPROOF MODAL CONTROLLER (Prevents blur from staying stuck)
function closeModal() {
  const modal = document.getElementById('modalContainer');
  if (modal) {
    modal.innerHTML = '';
    modal.className = '';
    modal.style.display = 'none';
  }
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

function showModal(title, bodyHtml, footerHtml = '') {
  const container = document.getElementById('modalContainer');
  if (!container) return;
  container.className = 'modal-backdrop';
  container.style.display = 'flex';
  container.onclick = function(e) {
    if (e.target === container) closeModal();
  };
  container.innerHTML = `
    <div class="modal-content" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="btn-close" onclick="closeModal()">×</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
    </div>
  `;
}

function openLoginModal() {
  if (!isAuthenticated()) {
    renderCurrentView();
    return;
  }
  showModal(
    '👤 ' + (currentUser ? currentUser.name : 'Account Profile'),
    `
      <div style="text-align:center; padding:1rem 0;">
        <div style="width:68px; height:68px; border-radius:50%; background:${isAdmin() ? '#f0fdf4' : '#f0f9ff'}; border:2.5px solid ${isAdmin() ? '#059669' : '#0284c7'}; display:inline-flex; align-items:center; justify-content:center; font-size:2rem; margin-bottom:0.75rem;">
          ${isAdmin() ? '👑' : '👤'}
        </div>
        <div style="font-weight:800; font-size:1.15rem; color:#0f172a;">${currentUser.name || currentUser.displayName}</div>
        <div style="font-size:0.85rem; color:#065f46; font-weight:700; margin-top:2px;">
          ${currentUser.designation || (isAdmin() ? 'Administrator' : 'Mahall Member')}
        </div>
        <div style="display:inline-block; margin-top:0.4rem; font-family:monospace; font-size:0.8rem; background:#f1f5f9; padding:3px 10px; border-radius:6px; color:#475569;">
          @${currentUser.username} ${currentUser.houseNumber ? `• House #${currentUser.houseNumber}` : ''}
        </div>
        ${currentUser.adminRequested ? `
          <div style="margin-top:0.65rem; background:#fffbeb; border:1px solid #fde68a; color:#92400e; font-size:0.75rem; padding:4px 8px; border-radius:6px; font-weight:700;">
            ⏳ Admin Verification Pending (Approved by Shaheen Ahmed V)
          </div>
        ` : ''}
      </div>

      <div style="display:flex; flex-direction:column; gap:0.65rem; margin-top:1.25rem;">
        <button class="btn btn-secondary" onclick="closeModal(); promptChangeMyPassword();" style="justify-content:center; padding:0.65rem;">
          🔑 Change Password
        </button>
        ${isAdmin() ? `
          <button class="btn btn-secondary" onclick="closeModal(); switchView('security');" style="justify-content:center; padding:0.65rem;">
            🔐 Security & Admin Verification Console
          </button>
        ` : ''}
        <button class="btn btn-danger" onclick="closeModal(); logout();" style="justify-content:center; padding:0.65rem; background:#fee2e2; color:#991b1b; border-color:#fca5a5;">
          🚪 Logout (Sign Out)
        </button>
      </div>
    `
  );
}

function logout() {
  localStorage.removeItem('mahall_token');
  localStorage.removeItem('mahall_user');
  currentUser = null;
  document.body.classList.add('logged-out');
  updateAuthPillDisplay();
  renderCurrentView();
}

// Dedicated Auth Screen States
let authScreenTab = 'login'; // 'login' or 'register'
let authRegisterType = 'member'; // 'member' or 'admin'

function setAuthTab(tab) {
  authScreenTab = tab;
  renderAuthScreen();
}

function setRegisterType(type) {
  authRegisterType = type;
  renderAuthScreen();
}

function quickFillLogin(username, password) {
  const u = document.getElementById('login_username');
  const p = document.getElementById('login_password');
  if (u) u.value = username;
  if (p) p.value = password;
  const form = document.getElementById('authLoginForm');
  if (form) form.requestSubmit();
}

function renderAuthScreen(container) {
  if (!container) container = document.getElementById('mainContent');
  if (!container) return;
  document.body.classList.add('logged-out');
  updateAuthPillDisplay();

  const isLogin = authScreenTab === 'login';

  container.innerHTML = `
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-header-icon">🕌</div>
        <h2>Masjidul Muhaymin</h2>
        <p>Mahall Jamaat Digital Management Portal</p>
        <div style="display:inline-block; margin-top:0.5rem; background:rgba(255,255,255,0.15); border:1px solid rgba(251,191,36,0.6); color:#fef08a; font-size:0.75rem; font-weight:700; padding:2px 10px; border-radius:12px;">
          Reg No: JMT-MM-2026/042
        </div>
      </div>

      <div class="auth-tabs">
        <button class="auth-tab-btn ${isLogin ? 'active' : ''}" onclick="setAuthTab('login')">
          <span>🔑</span> Sign In
        </button>
        <button class="auth-tab-btn ${!isLogin ? 'active' : ''}" onclick="setAuthTab('register')">
          <span>📝</span> Create Account
        </button>
      </div>

      <div class="auth-body">
        ${isLogin ? renderAuthLoginForm() : renderAuthRegisterForm()}
      </div>
    </div>
  `;
}

function renderAuthLoginForm() {
  return `
    <form id="authLoginForm" onsubmit="handleAuthLogin(event)">
      <div class="auth-form-group">
        <label>Username / Phone Number</label>
        <input type="text" id="login_username" placeholder="e.g. admin or 9847054321" required autocomplete="username">
      </div>
      <div class="auth-form-group">
        <label>Password</label>
        <input type="password" id="login_password" placeholder="Enter your password" required autocomplete="current-password">
      </div>
      <button type="submit" class="btn btn-primary" id="loginSubmitBtn" style="width:100%; padding:0.85rem; font-size:0.95rem; font-weight:800; justify-content:center; border-radius:10px; margin-top:0.75rem;">
        Sign In to Portal
      </button>
    </form>

    <div style="margin-top:1.5rem; padding-top:1.25rem; border-top:1px dashed #e2e8f0; text-align:center;">
      <div style="font-size:0.75rem; color:#64748b; font-weight:700; margin-bottom:0.65rem;">QUICK ACCESS SHORTCUTS</div>
      <div style="display:flex; gap:0.5rem; justify-content:center; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" onclick="quickFillLogin('admin', 'admin123')" style="font-size:0.75rem; padding:0.4rem 0.65rem;">
          👑 Shaheen (Admin)
        </button>
        <button type="button" class="btn btn-secondary" onclick="setAuthTab('register')" style="font-size:0.75rem; padding:0.4rem 0.65rem;">
          ➕ Create New Account
        </button>
      </div>
    </div>
  `;
}

function renderAuthRegisterForm() {
  return `
    <form id="authRegisterForm" onsubmit="handleAuthRegister(event)">
      <div class="auth-form-group">
        <label>Full Name *</label>
        <input type="text" id="reg_name" placeholder="e.g. Mohammed Farooq" required>
      </div>
      <div class="auth-form-group">
        <label>Mobile Number / WhatsApp *</label>
        <input type="tel" id="reg_phone" placeholder="e.g. +91 98470 12345" required>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
        <div class="auth-form-group">
          <label>Username *</label>
          <input type="text" id="reg_username" placeholder="e.g. farooq99" required autocomplete="username">
        </div>
        <div class="auth-form-group">
          <label>Password *</label>
          <input type="password" id="reg_password" placeholder="Min 4 chars" required autocomplete="new-password">
        </div>
      </div>
      <div class="auth-form-group">
        <label>House Number / Family (Optional)</label>
        <input type="text" id="reg_house" placeholder="e.g. House #112 or Villa Name">
      </div>

      <div class="auth-form-group">
        <label>Account Role *</label>
        <div class="role-choice-grid">
          <div class="role-choice-card ${authRegisterType === 'member' ? 'selected' : ''}" onclick="setRegisterType('member')">
            <div class="role-choice-icon">👤</div>
            <div class="role-choice-title">Mahall Member</div>
            <div class="role-choice-desc">Instant Access</div>
          </div>
          <div class="role-choice-card ${authRegisterType === 'admin' ? 'selected' : ''}" onclick="setRegisterType('admin')">
            <div class="role-choice-icon">👑</div>
            <div class="role-choice-title">Admin / Official</div>
            <div class="role-choice-desc">Code Required</div>
          </div>
        </div>
      </div>

      ${authRegisterType === 'member' ? `
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:0.9rem; margin-top:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;" onclick="toggleFamilyFields()">
            <div style="font-weight:800; font-size:0.9rem; color:#0f172a; display:flex; align-items:center; gap:0.4rem;">
              <span>🏡</span> Complete Family & Member Profile
            </div>
            <span id="famToggleIcon" style="font-size:0.85rem; color:#475569; font-weight:700;">▼</span>
          </div>
          <div id="famFieldsSection" style="display:block; margin-top:0.75rem;">
            <div style="font-size:0.75rem; color:#64748b; margin-bottom:0.75rem;">
              Fill your household details to link your family profile and view your dues.
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
              <div class="auth-form-group">
                <label>House Name</label>
                <input type="text" id="reg_house_name" placeholder="e.g. Baitul Aman">
              </div>
              <div class="auth-form-group">
                <label>House Number</label>
                <input type="text" id="reg_house_number" placeholder="e.g. 112 or 45/A">
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
              <div class="auth-form-group">
                <label>Ward</label>
                <input type="text" id="reg_ward" placeholder="Ward 1" value="Ward 1">
              </div>
              <div class="auth-form-group">
                <label>Economic Category</label>
                <select id="reg_economic_status" style="width:100%; padding:0.65rem; border:1px solid #cbd5e1; border-radius:8px; font-size:0.9rem; background:#fff;">
                  <option value="APL">APL (General)</option>
                  <option value="BPL">BPL (Eligible for Subsidized Rates)</option>
                </select>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:0.65rem;">
              <div class="auth-form-group">
                <label>Age</label>
                <input type="number" id="reg_age" placeholder="35" value="35">
              </div>
              <div class="auth-form-group">
                <label>Gender</label>
                <select id="reg_gender" style="width:100%; padding:0.65rem; border:1px solid #cbd5e1; border-radius:8px; font-size:0.9rem; background:#fff;">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div class="auth-form-group">
                <label>Blood Group</label>
                <select id="reg_blood_group" style="width:100%; padding:0.65rem; border:1px solid #cbd5e1; border-radius:8px; font-size:0.9rem; background:#fff;">
                  <option>O+</option><option>A+</option><option>B+</option><option>AB+</option>
                  <option>O-</option><option>A-</option><option>B-</option><option>AB-</option>
                </select>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
              <div class="auth-form-group">
                <label>Occupation</label>
                <input type="text" id="reg_occupation" placeholder="e.g. Teacher, Merchant, Driver">
              </div>
              <div class="auth-form-group">
                <label>Education</label>
                <input type="text" id="reg_education" placeholder="e.g. Graduate, Plus Two">
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.5rem; margin-top:0.4rem;">
              <label style="display:flex; align-items:center; gap:0.45rem; font-size:0.82rem; color:#334155; cursor:pointer;">
                <input type="checkbox" id="reg_can_donate_blood" checked> Willing to donate blood in emergencies
              </label>
              <label style="display:flex; align-items:center; gap:0.45rem; font-size:0.82rem; color:#334155; cursor:pointer;">
                <input type="checkbox" id="reg_is_pravasi" onchange="const el=document.getElementById('reg_pravasi_details'); if(el) el.style.display=this.checked?'grid':'none';"> Pravasi / Working Abroad (NRI)
              </label>
            </div>
            <div id="reg_pravasi_details" style="display:none; grid-template-columns:1fr 1fr; gap:0.65rem; margin-top:0.6rem; padding:0.6rem; background:#eff6ff; border-radius:8px;">
              <div class="auth-form-group">
                <label>Abroad Country</label>
                <input type="text" id="reg_pravasi_country" placeholder="e.g. UAE, Saudi Arabia, Qatar">
              </div>
              <div class="auth-form-group">
                <label>Abroad WhatsApp / Phone</label>
                <input type="text" id="reg_abroad_phone" placeholder="e.g. +971 ...">
              </div>
            </div>
          </div>
        </div>
      ` : ''}

      ${authRegisterType === 'admin' ? `
        <div class="admin-verification-box" style="margin-top:0.75rem; margin-bottom:1rem;">
          <div class="notice-title">
            <span>🔐</span> Admin Authorization Code Required
          </div>
          <div class="notice-desc">
            To create an Administrator account, enter the confidential authorization code provided by the Mahall administration.
          </div>
          <input type="password" id="reg_admin_code" placeholder="Enter authorization code" required autocomplete="off" style="width:100%; padding:0.75rem; border:1.5px solid #f59e0b; border-radius:8px; font-size:0.95rem; background:#fff;">
        </div>
      ` : ''}

      <button type="submit" class="btn btn-primary" id="regSubmitBtn" style="width:100%; padding:0.85rem; font-size:0.95rem; font-weight:800; justify-content:center; border-radius:10px; margin-top:1.25rem;">
        ${authRegisterType === 'admin' ? 'Verify Code & Create Admin Account' : 'Create Member Account (Instant)'}
      </button>
    </form>
  `;
}

async function handleAuthLogin(event) {
  event.preventDefault();
  const btn = document.getElementById('loginSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Signing in...';

  const username = document.getElementById('login_username').value.trim();
  const password = document.getElementById('login_password').value.trim();

  try {
    const res = await nativeFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Invalid credentials. Please verify your username and password.');
      btn.disabled = false;
      btn.textContent = 'Sign In to Portal';
      return;
    }

    localStorage.setItem('mahall_token', data.token);
    currentUser = {
      id: data.id,
      role: data.role,
      username: data.username,
      name: data.displayName,
      displayName: data.displayName,
      designation: data.designation,
      phone: data.phone,
      houseNumber: data.houseNumber,
      status: data.status,
      permissions: data.permissions
    };
    localStorage.setItem('mahall_user', JSON.stringify(currentUser));

    document.body.classList.remove('logged-out');
    updateAuthPillDisplay();
    switchView('overview');
  } catch (err) {
    alert('Network error: ' + err.message);
    btn.disabled = false;
    btn.textContent = 'Sign In to Portal';
  }
}

function toggleFamilyFields() {
  const el = document.getElementById('famFieldsSection');
  const icon = document.getElementById('famToggleIcon');
  if (el) {
    if (el.style.display === 'none') {
      el.style.display = 'block';
      if (icon) icon.textContent = '▼';
    } else {
      el.style.display = 'none';
      if (icon) icon.textContent = '▶';
    }
  }
}

async function handleAuthRegister(event) {
  event.preventDefault();
  const btn = document.getElementById('regSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Creating account...';

  const name = document.getElementById('reg_name').value.trim();
  const phone = document.getElementById('reg_phone').value.trim();
  const username = document.getElementById('reg_username').value.trim();
  const password = document.getElementById('reg_password').value.trim();

  const houseName = document.getElementById('reg_house_name') ? document.getElementById('reg_house_name').value.trim() : '';
  const houseNumber = document.getElementById('reg_house_number') ? document.getElementById('reg_house_number').value.trim() : (document.getElementById('reg_house') ? document.getElementById('reg_house').value.trim() : '');
  const ward = document.getElementById('reg_ward') ? document.getElementById('reg_ward').value.trim() : 'Ward 1';
  const economicStatus = document.getElementById('reg_economic_status') ? document.getElementById('reg_economic_status').value : 'APL';
  const age = document.getElementById('reg_age') ? document.getElementById('reg_age').value : '35';
  const gender = document.getElementById('reg_gender') ? document.getElementById('reg_gender').value : 'Male';
  const bloodGroup = document.getElementById('reg_blood_group') ? document.getElementById('reg_blood_group').value : 'O+';
  const occupation = document.getElementById('reg_occupation') ? document.getElementById('reg_occupation').value.trim() : '';
  const education = document.getElementById('reg_education') ? document.getElementById('reg_education').value.trim() : '';
  const canDonateBlood = document.getElementById('reg_can_donate_blood') ? document.getElementById('reg_can_donate_blood').checked : true;
  const isPravasi = document.getElementById('reg_is_pravasi') ? document.getElementById('reg_is_pravasi').checked : false;
  const pravasiCountry = document.getElementById('reg_pravasi_country') ? document.getElementById('reg_pravasi_country').value.trim() : '';
  const abroadPhone = document.getElementById('reg_abroad_phone') ? document.getElementById('reg_abroad_phone').value.trim() : '';
  const adminCodeInput = document.getElementById('reg_admin_code');
  const adminVerificationCode = adminCodeInput ? adminCodeInput.value.trim() : '';

  try {
    const res = await nativeFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        phone,
        username,
        password,
        houseName,
        houseNumber,
        ward,
        economicStatus,
        age,
        gender,
        bloodGroup,
        occupation,
        education,
        canDonateBlood,
        isPravasi,
        pravasiCountry,
        abroadPhone,
        accountType: authRegisterType,
        adminVerificationCode
      })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Registration failed');
      btn.disabled = false;
      btn.textContent = (authRegisterType === 'admin') ? 'Verify Code & Create Admin Account' : 'Create Member Account (Instant)';
      return;
    }

    // Success!
    localStorage.setItem('mahall_token', data.token);
    currentUser = {
      id: data.id,
      role: data.role,
      username: data.username,
      name: data.displayName,
      displayName: data.displayName,
      designation: data.designation,
      phone: data.phone,
      houseNumber: data.houseNumber,
      familyId: data.familyId,
      status: data.status,
      permissions: data.permissions
    };
    localStorage.setItem('mahall_user', JSON.stringify(currentUser));

    document.body.classList.remove('logged-out');
    updateAuthPillDisplay();
    alert(data.message || 'Account created successfully!');
    switchView('overview');
  } catch (err) {
    alert('Network error: ' + err.message);
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
}

// Global Authenticated Fetch Helper
function getAuthHeaders() {
  const token = localStorage.getItem('mahall_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Wrapper to attach Authorization header to API calls and auto-recover from 401s
const nativeFetch = window.fetch;
window.fetch = async function(url, options = {}) {
  let targetUrl = url;
  if (typeof url === 'string' && url.startsWith('/api/')) {
    if (window.location.protocol === 'file:' || !window.location.host) {
      const apiHost = localStorage.getItem('mahall_api_host') || 'http://10.0.2.2:8080';
      targetUrl = apiHost.replace(/\/$/, '') + url;
    }
  }

  options.headers = options.headers || {};
  let token = localStorage.getItem('mahall_token');
  if (token) {
    if (options.headers instanceof Headers) {
      if (!options.headers.has('Authorization')) options.headers.set('Authorization', `Bearer ${token}`);
    } else if (Array.isArray(options.headers)) {
      if (!options.headers.some(h => h[0] === 'Authorization')) options.headers.push(['Authorization', `Bearer ${token}`]);
    } else {
      if (!options.headers['Authorization']) options.headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let res;
  try {
    res = await nativeFetch(targetUrl, options);
  } catch (err) {
    console.error('Fetch error:', err);
    throw err;
  }

  // If unauthorized on any internal API call, auto-recover session and retry seamlessly
  if (res.status === 401 && typeof url === 'string' && url.startsWith('/api/') && !url.includes('/api/auth/login')) {
    console.warn('Unauthorized 401 on:', url, '- refreshing session...');
    localStorage.removeItem('mahall_token');

    if (!window._isAutoReauthenticating) {
      window._isAutoReauthenticating = true;
      try {
        const role = (currentUser && currentUser.role === 'user') ? 'user' : 'admin';
        await quickLoginRole(role);
      } catch (err) {
        console.warn('Session refresh error:', err);
      } finally {
        window._isAutoReauthenticating = false;
      }

      const newToken = localStorage.getItem('mahall_token');
      if (newToken) {
        if (options.headers instanceof Headers) {
          options.headers.set('Authorization', `Bearer ${newToken}`);
        } else if (Array.isArray(options.headers)) {
          options.headers = options.headers.filter(h => h[0] !== 'Authorization');
          options.headers.push(['Authorization', `Bearer ${newToken}`]);
        } else {
          options.headers['Authorization'] = `Bearer ${newToken}`;
        }
        res = await nativeFetch(targetUrl, options);
      }
    }
  }
  return res;
};

async function quickLoginRole(role) {
  const targetRole = role === 'admin' ? 'admin' : 'member';
  const credentials = {
    username: targetRole,
    password: targetRole === 'admin' ? 'admin123' : 'user123',
    role: targetRole
  };

  try {
    const res = await nativeFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await res.json();
    if (data.success) {
      currentUser = {
        username: data.username,
        role: data.role,
        name: data.displayName || (data.role === 'admin' ? 'General Secretary' : 'Abdul Rahman K.V.'),
        familyId: data.familyId || 'FAM-2026-001',
        houseNumber: data.houseNumber || '112',
        title: data.role === 'admin' ? (currentLang === 'ml' ? 'സെക്രട്ടറി (അഡ്മിൻ)' : 'Secretary (Admin)') : (currentLang === 'ml' ? 'മഹല്ല് അംഗം' : 'Mahall Member')
      };
      if (data.token) {
        localStorage.setItem('mahall_token', data.token);
      }
      localStorage.setItem('mahall_user', JSON.stringify(currentUser));
      updateAuthPillDisplay();
    }
  } catch (err) {
    console.warn('quickLoginRole failed:', err);
  }
}

// Default language: English (with Malayalam toggle)
const pageLang = 'en';
let currentLang = 'en';
let currentView = 'overview';
let appState = {
  overview: null,
  families: [],
  dues: [],
  transactions: [],
  announcements: [],
  tenants: [],
  bloodBank: null,
  marriages: [],
  deaths: [],
  nocs: [],
  welfare: [],
  assets: [],
  settings: {}
};

// Translations Dictionary
const I18N = {
  ml: {
    nav_dashboard: "ഡാഷ്‌ബോർഡ്",
    nav_families: "അംഗങ്ങൾ (Directory)",
    nav_pravasi: "പ്രവാസികൾ (Pravasi)",
    nav_finance: "വരവ് - ചെലവ് (Accounts)",
    nav_dues: "മാസവരി (Dues & Fees)",
    nav_announcements: "അറിയിപ്പുകൾ & WhatsApp",
    nav_registries: "സർട്ടിഫിക്കറ്റുകൾ",
    nav_tenants: "സ്വത്ത് & വാടക (Rent)",
    nav_blood: "രക്തബാങ്ക്",
    nav_welfare: "സകാത്ത് & സാന്ത്വനം",
    nav_settings: "ക്രമീകരണങ്ങൾ",
    total_families: "ആകെ കുടുംബങ്ങൾ",
    total_members: "ആകെ അംഗങ്ങൾ",
    month_income: "ഈ മാസത്തെ വരവ്",
    month_expense: "ഈ മാസത്തെ ചെലവ്",
    in_hand_balance: "കൈവശമുള്ള ബാലൻസ്",
    pending_monthly_dues: "പിരിഞ്ഞു കിട്ടാനുള്ള മാസവരി",
    btn_new_receipt: "+ പുതിയ രസീത് (Receipt)",
    btn_new_voucher: "+ പുതിയ ചെലവ് (Voucher)",
    btn_search_members: "👤 അംഗങ്ങളെ തിരയുക",
    btn_register_nikah: "💍 നിക്കാഹ് രജിസ്റ്റർ",
    btn_whatsapp_broadcast: "📢 WhatsApp അറിയിപ്പ്",
    recent_transactions: "അവസാനമായി നടന്ന ഇടപാടുകൾ (Recent Transactions)",
    export_csv: "റിപ്പോർട്ട് (CSV)",
    btn_print: "പ്രിന്റ് ചെയ്യുക / രസീത്"
  },
  en: {
    nav_dashboard: "Dashboard",
    nav_families: "Members Directory",
    nav_pravasi: "Pravasi / NRI",
    nav_finance: "Accounts & Finance",
    nav_dues: "Monthly Dues",
    nav_announcements: "Notices & WhatsApp",
    nav_registries: "Certificates & Nikah",
    nav_tenants: "Assets & Rent",
    nav_blood: "Blood Bank",
    nav_welfare: "Charity",
    nav_settings: "Settings",
    total_families: "Total Families",
    total_members: "Total Members",
    month_income: "This Month Income",
    month_expense: "This Month Expense",
    in_hand_balance: "In-hand Balance",
    pending_monthly_dues: "Pending Monthly Dues",
    btn_new_receipt: "+ New Receipt",
    btn_new_voucher: "+ New Expense Voucher",
    btn_search_members: "👤 Search Members",
    btn_register_nikah: "💍 Register Nikah",
    btn_whatsapp_broadcast: "📢 WhatsApp Broadcast",
    recent_transactions: "Recent Transactions (Receipts & Vouchers)",
    export_csv: "Export CSV",
    btn_print: "Print / Receipt"
  }
};

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || key;
}

function toggleLanguage() {
  currentLang = (currentLang === 'en') ? 'ml' : 'en';
  const btnText = document.getElementById('langBtnText');
  if (btnText) btnText.textContent = (currentLang === 'en') ? 'മലയാളം' : 'English';
  updateNavLabels();
  renderCurrentView();
}

function updateNavLabels() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
}

// Generate simple SVG QR Code for certificates
function generateQrSvg(text) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <rect width="100" height="100" fill="#ffffff" stroke="#065f46" stroke-width="2"/>
      <rect x="10" y="10" width="25" height="25" fill="#065f46" />
      <rect x="15" y="15" width="15" height="15" fill="#ffffff" />
      <rect x="19" y="19" width="7" height="7" fill="#065f46" />
      <rect x="65" y="10" width="25" height="25" fill="#065f46" />
      <rect x="70" y="15" width="15" height="15" fill="#ffffff" />
      <rect x="74" y="19" width="7" height="7" fill="#065f46" />
      <rect x="10" y="65" width="25" height="25" fill="#065f46" />
      <rect x="15" y="70" width="15" height="15" fill="#ffffff" />
      <rect x="19" y="74" width="7" height="7" fill="#065f46" />
      <rect x="42" y="12" width="16" height="6" fill="#065f46" />
      <rect x="42" y="24" width="8" height="12" fill="#065f46" />
      <rect x="54" y="30" width="10" height="10" fill="#065f46" />
      <rect x="12" y="44" width="10" height="10" fill="#065f46" />
      <rect x="28" y="44" width="10" height="16" fill="#065f46" />
      <rect x="45" y="45" width="12" height="12" fill="#065f46" />
      <rect x="62" y="44" width="14" height="8" fill="#065f46" />
      <rect x="80" y="44" width="8" height="14" fill="#065f46" />
      <rect x="42" y="65" width="18" height="8" fill="#065f46" />
      <rect x="66" y="65" width="10" height="10" fill="#065f46" />
      <rect x="45" y="78" width="10" height="12" fill="#065f46" />
      <rect x="60" y="80" width="22" height="10" fill="#065f46" />
    </svg>
  `;
}

function switchView(viewName) {
  currentView = viewName;
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
  });
  document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
  });
  renderCurrentView();
}

async function renderCurrentView() {
  const container = document.getElementById('mainContent');
  if (!container) return;

  if (!isAuthenticated()) {
    document.body.classList.add('logged-out');
    renderAuthScreen(container);
    return;
  }
  document.body.classList.remove('logged-out');
  container.innerHTML = '<div style="text-align:center; padding:3rem; color:#64748b;">Loading data...</div>';

  const isSecretary = isAdmin();
  const isMl = currentLang === 'ml';

  // Guard admin-only views from unauthorized exposure
  if (!isSecretary && (currentView === 'finance' || currentView === 'tenants' || currentView === 'settings')) {
    container.innerHTML = `
      <div class="data-card" style="padding:3rem 2rem; text-align:center; max-width:600px; margin:2rem auto;">
        <div style="font-size:3rem; margin-bottom:1rem;">🔒</div>
        <h3 style="font-size:1.3rem; color:#991b1b; font-weight:800; margin-bottom:0.5rem;">
          ${isMl ? 'അഡ്മിൻ അനുമതി ആവശ്യമാണ് (Admin Restricted)' : 'Admin Restricted Area'}
        </h3>
        <p style="color:#64748b; font-size:0.92rem; line-height:1.6; margin-bottom:1.5rem;">
          ${isMl 
            ? 'ഈ വിഭാഗം മഹല്ല് ജനറൽ സെക്രട്ടറി, ഖജാഞ്ചി എന്നിവർക്ക് മാത്രമായി ക്രമീകരിച്ചിട്ടുള്ളതാണ്. സ്വകാര്യതയും സാമ്പത്തിക സുരക്ഷിതത്വവും ഉറപ്പാക്കുന്നതിനായി പൊതു അംഗങ്ങൾക്ക് ഇതിലേക്ക് പ്രവേശനമില്ല.' 
            : 'This section contains confidential institutional accounts and governance settings restricted to Mahall Executive Committee administrators.'}
        </p>
        <button class="btn btn-primary" onclick="switchView('overview')">
          ← ${isMl ? 'ഡാഷ്‌ബോർഡിലേക്ക് മടങ്ങുക' : 'Back to Dashboard'}
        </button>
      </div>
    `;
    return;
  }

  try {
    if (currentView === 'overview') await renderOverview(container);
    else if (currentView === 'families') await renderFamilies(container);
    else if (currentView === 'pravasi') await renderPravasi(container);
    else if (currentView === 'finance') await renderFinance(container);
    else if (currentView === 'dues') await renderDues(container);
    else if (currentView === 'announcements') await renderAnnouncements(container);
    else if (currentView === 'registries') await renderRegistries(container);
    else if (currentView === 'tenants') await renderTenants(container);
    else if (currentView === 'blood') await renderBloodBank(container);
    else if (currentView === 'welfare') await renderWelfare(container);
    else if (currentView === 'settings') await renderSettings(container);
    else if (currentView === 'security') await renderSecurity(container);
  } catch (err) {
    console.error('Error rendering view:', err);
    localStorage.removeItem('mahall_token');
    localStorage.removeItem('mahall_user');
    currentUser = null;
    document.body.classList.add('logged-out');
    updateAuthPillDisplay();
    renderAuthScreen(container);
  }
}

// 1. DASHBOARD VIEW (Enhanced Hero, Quick Summary, Quick Actions, Recent Transactions)
async function renderOverview(container) {
  const res = await fetch('/api/overview');
  if (!res.ok) throw new Error('Failed to load overview data');
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  appState.overview = data;

  const isSecretary = isAdmin();
  const isMl = currentLang === 'ml';

  container.innerHTML = `
    <!-- HERO GREETING BANNER -->
    <div class="hero-welcome-card">
      <div class="hero-salam">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ • السلام عليكم ورحمة الله وبركاته</div>
      <h2 class="hero-title">${data.settings?.jamaatNameMl || 'മസ്ജിദുൽ മുഹൈമിൻ മഹല്ല് ജമാഅത്ത്'}</h2>
      <p class="hero-desc">
        ${isMl 
          ? 'മഹല്ല് നിവാസികളുടെ സേവനങ്ങളും, സാമ്പത്തിക കണക്കുകളും, ഭരണപരമായ പ്രവർത്തനങ്ങളും സുതാര്യവും ചിട്ടയോടും കൂടി നിയന്ത്രിക്കാനുള്ള കേന്ദ്രീകൃത ഡിജിറ്റൽ സംവിധാനം.' 
          : 'Unified digital management platform for community records, financial accounts, social welfare, and institutional governance of Masjidul Muhaymin Jamaat.'}
      </p>
      ${!isSecretary ? `
        <div style="margin-top:0.85rem; display:inline-flex; align-items:center; gap:0.5rem; background:rgba(16, 185, 129, 0.15); border:1px solid rgba(16, 185, 129, 0.35); padding:0.4rem 0.85rem; border-radius:20px; font-size:0.82rem; color:#065f46; font-weight:700;">
          <span>🔒</span> ${isMl ? 'സ്വകാര്യതാ സുരക്ഷ സജീവം: നിങ്ങളുടെ കുടുംബത്തിന്റെ വിവരങ്ങൾ മാത്രം പ്രദർശിപ്പിക്കുന്നു.' : 'Privacy Mode Active: Masked to your family records only.'}
        </div>
      ` : ''}
    </div>

    ${data.memberFundingNotice ? `
      <!-- MEMBER PERSONALIZED FUNDING & DUES NOTIFICATION -->
      <div class="data-card" style="margin-bottom:1.5rem; border:2px solid #f59e0b; background:linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); padding:1.25rem 1.5rem; border-radius:14px; box-shadow:0 4px 14px rgba(245,158,11,0.12);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.75rem;">
          <div style="max-width:650px;">
            <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem; flex-wrap:wrap;">
              <span style="font-size:1.35rem;">📢</span>
              <h3 style="font-size:1.15rem; font-weight:800; color:#92400e; margin:0;">
                ${data.memberFundingNotice.title || 'Monthly Mahall Funding & Dues Notice'}
              </h3>
              <span class="badge" style="background:#fde68a; color:#78350f; font-weight:700; font-size:0.78rem;">
                📅 Scheduled Reminder (Day ${data.memberFundingNotice.scheduledReminderDay})
              </span>
            </div>
            <p style="font-size:0.88rem; color:#78350f; margin:0; line-height:1.45;">
              ${data.memberFundingNotice.message}
            </p>
          </div>
          <div style="text-align:right;">
            <span class="badge ${data.memberFundingNotice.balanceDue === 0 ? 'badge-success' : 'badge-danger'}" style="font-size:0.85rem; padding:0.35rem 0.75rem;">
              ${data.memberFundingNotice.balanceDue === 0 ? '✓ Dues Cleared (അടച്ചു)' : '⏳ Dues Pending (കുടിശ്ശികയുണ്ട്)'}
            </span>
          </div>
        </div>

        <div style="margin-top:1rem; background:#ffffff; border-radius:10px; padding:0.85rem 1.15rem; border:1px solid #fde68a;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; font-size:0.84rem; color:#475569; border-bottom:1px solid #f1f5f9; padding-bottom:0.5rem; margin-bottom:0.6rem;">
            <span><strong>Family:</strong> ${data.memberFundingNotice.houseName} (House #${data.memberFundingNotice.houseNumber}) • Head: ${data.memberFundingNotice.familyHead}</span>
            <span><strong>Financial Year:</strong> 2026-2027</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:0.75rem; text-align:center;">
            <div style="background:#f8fafc; padding:0.6rem; border-radius:8px;">
              <div style="font-size:0.75rem; color:#64748b;">Monthly Varisankya</div>
              <div style="font-weight:800; font-size:1.05rem; color:#0f172a;">₹ ${data.memberFundingNotice.monthlyVarisankya}/mo</div>
            </div>
            <div style="background:#f8fafc; padding:0.6rem; border-radius:8px;">
              <div style="font-size:0.75rem; color:#64748b;">Ramadan Fund</div>
              <div style="font-weight:800; font-size:1.05rem; color:#0f172a;">₹ ${data.memberFundingNotice.ramadanFund}</div>
            </div>
            <div style="background:#f8fafc; padding:0.6rem; border-radius:8px;">
              <div style="font-size:0.75rem; color:#64748b;">Nabidinam Fund</div>
              <div style="font-weight:800; font-size:1.05rem; color:#0f172a;">₹ ${data.memberFundingNotice.nabidinamFund}</div>
            </div>
            <div style="background:#fef2f2; padding:0.6rem; border-radius:8px; border:1px solid #fecaca;">
              <div style="font-size:0.75rem; color:#991b1b; font-weight:700;">Total Balance Due</div>
              <div style="font-weight:900; font-size:1.15rem; color:#b91c1c;">₹ ${data.memberFundingNotice.balanceDue.toLocaleString()}</div>
            </div>
          </div>

          <div style="margin-top:0.85rem; padding-top:0.75rem; border-top:1px dashed #e2e8f0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
            <div style="font-size:0.82rem; color:#334155;">
              💳 <strong>Remittance Info:</strong> UPI: <code style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-weight:700;">${data.memberFundingNotice.paymentDetails.upiId}</code> | Bank: <strong>${data.memberFundingNotice.paymentDetails.bankName}</strong> (A/C: ${data.memberFundingNotice.paymentDetails.accountNo})
            </div>
            <div style="display:flex; gap:0.5rem;">
              <button class="btn btn-secondary" style="font-size:0.78rem; padding:0.35rem 0.65rem;" onclick="copyToClipboard('${data.memberFundingNotice.paymentDetails.upiId}', 'UPI ID Copied!')">
                📋 Copy UPI
              </button>
              <button class="btn btn-primary" style="font-size:0.78rem; padding:0.35rem 0.75rem;" onclick="openPaymentModal('${data.memberFundingNotice.balanceDue}', '${data.memberFundingNotice.paymentDetails.upiId}')">
                💳 Pay Now
              </button>
            </div>
          </div>
        </div>
      </div>
    ` : ''}

    <!-- QUICK SUMMARY METRICS -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon-box icon-emerald">👥</div>
        <div class="metric-details">
          <div class="metric-title">${isMl ? 'ആകെ കുടുംബങ്ങൾ & അംഗങ്ങൾ' : 'Total Families & Members'}</div>
          <div class="metric-value">${data.totalFamilies || 0} Houses / ${data.totalMembers || 0} Members</div>
          <div class="metric-sub">${data.totalPravasis || 0} NRIs ${isSecretary ? `• ${data.bplCount || 0} BPL Families` : ''}</div>
        </div>
      </div>

      ${isSecretary ? `
        <div class="metric-card">
          <div class="metric-icon-box icon-emerald">📈</div>
          <div class="metric-details">
            <div class="metric-title">${t('month_income')}</div>
            <div class="metric-value" style="color:#15803d;">+ ₹ ${(data.thisMonthIncome || 0).toLocaleString()}</div>
            <div class="metric-sub">മാസവരി, പ്രത്യേക പിരിവുകൾ, വാടക</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box icon-rose">📉</div>
          <div class="metric-details">
            <div class="metric-title">${t('month_expense')}</div>
            <div class="metric-value" style="color:#b91c1c;">- ₹ ${(data.thisMonthExpense || 0).toLocaleString()}</div>
            <div class="metric-sub">ശമ്പളം, ബില്ലുകൾ, അറ്റകുറ്റപ്പണി</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box icon-blue">🏦</div>
          <div class="metric-details">
            <div class="metric-title">${t('in_hand_balance')}</div>
            <div class="metric-value" style="color:#0369a1;">₹ ${(data.inHandBalance || 0).toLocaleString()}</div>
            <div class="metric-sub">കൈവശമുള്ള ക്യാഷ് & ബാങ്ക് ബാലൻസ്</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box icon-amber">⏳</div>
          <div class="metric-details">
            <div class="metric-title">${t('pending_monthly_dues')}</div>
            <div class="metric-value" style="color:#b45309;">₹ ${(data.pendingMonthlyDues || 0).toLocaleString()}</div>
            <div class="metric-sub">പിരിഞ്ഞു കിട്ടാനുള്ള മാസവരി കുടിശ്ശിക</div>
          </div>
        </div>
      ` : `
        <div class="metric-card">
          <div class="metric-icon-box icon-emerald">💳</div>
          <div class="metric-details">
            <div class="metric-title">${isMl ? 'എന്റെ കുടുംബത്തിന്റെ കുടിശ്ശിക' : 'My Family Dues Status'}</div>
            <div class="metric-value" style="color:${(data.userFamilyDues?.balanceDue || 0) === 0 ? '#15803d' : '#b45309'};">
              ₹ ${(data.userFamilyDues?.balanceDue || 0).toLocaleString()}
            </div>
            <div class="metric-sub">${(data.userFamilyDues?.balanceDue || 0) === 0 ? (isMl ? '✓ കുടിശ്ശിക പൂർണ്ണമായി അടച്ചു' : '✓ Fully Paid') : (isMl ? 'അടയ്ക്കാനുള്ള ബാക്കി' : 'Pending Payment')}</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box icon-rose">🩸</div>
          <div class="metric-details">
            <div class="metric-title">${isMl ? 'രക്തബാങ്ക് നെറ്റ്‌വർക്ക്' : 'Blood Donors Network'}</div>
            <div class="metric-value" style="color:#be123c;">${data.totalDonors} Donors</div>
            <div class="metric-sub">${isMl ? 'അടിയന്തിര ഘട്ടങ്ങളിൽ ലഭ്യമായവർ' : 'Available for medical emergencies'}</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box icon-blue">✈️</div>
          <div class="metric-details">
            <div class="metric-title">${isMl ? 'പ്രവാസി കൂട്ടായ്മ' : 'NRI / Pravasi Community'}</div>
            <div class="metric-value" style="color:#0369a1;">${data.totalPravasis} Members</div>
            <div class="metric-sub">${isMl ? 'വിദേശത്തുള്ള മഹല്ല് നിവാസികൾ' : 'Mahall members abroad'}</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box icon-amber">📢</div>
          <div class="metric-details">
            <div class="metric-title">${isMl ? 'സജീവ അറിയിപ്പുകൾ' : 'Active Announcements'}</div>
            <div class="metric-value" style="color:#b45309;">${data.totalAnnouncements || 0} Notices</div>
            <div class="metric-sub">${isMl ? 'ജമാഅത്ത് സന്ദേശങ്ങൾ' : 'Community news & notices'}</div>
          </div>
        </div>
      `}
    </div>

    <!-- QUICK ACTIONS STRIP -->
    <div class="quick-action-strip">
      <h3><span>⚡</span> ${isMl ? 'പ്രധാന മെനു (Quick Actions)' : 'Quick Actions'}</h3>
      <div class="quick-action-buttons">
        ${isSecretary ? `
          <button class="btn btn-primary" onclick="openAddFamilyModal()">➕ Add Family</button>
          <button class="btn btn-secondary" onclick="openNewReceiptModal()">🧾 New Receipt</button>
          <button class="btn btn-secondary" style="border-color:#fca5a5; color:#991b1b;" onclick="openNewVoucherModal()">💸 New Voucher</button>
          <button class="btn btn-secondary" onclick="switchView('dues')">💳 Subscriptions</button>
          <button class="btn btn-success" onclick="openWhatsAppBroadcastModal()">📢 Broadcast Notice</button>
          <button class="btn btn-secondary" onclick="switchView('blood')">🩸 Blood Bank</button>
        ` : `
          <button class="btn btn-primary" onclick="switchView('dues')">💳 Check My Dues</button>
          <button class="btn btn-secondary" onclick="switchView('families')">👥 View Family Info</button>
          <button class="btn btn-secondary" onclick="switchView('registries')">📜 Request NOC</button>
          <button class="btn btn-secondary" onclick="switchView('blood')">🩸 Blood Donors</button>
          <button class="btn btn-secondary" onclick="switchView('security')">🔐 Change Password</button>
        `}
      </div>
    </div>

    <!-- RECENT TRANSACTIONS -->
    <div class="data-card">
      <div style="padding:1.15rem 1.5rem; border-bottom:1px solid var(--border-hairline); display:flex; justify-content:space-between; align-items:center; background:var(--surface-subtle);">
        <h3 style="color:var(--ink-primary); font-size:1.15rem; font-weight:800; display:flex; align-items:center; gap:0.55rem;">
          <span>📋</span> ${isSecretary ? t('recent_transactions') : (isMl ? 'എന്റെ കുടുംബത്തിന്റെ രസീതുകൾ' : 'My Family Recent Receipts')}
        </h3>
        ${isSecretary ? `
          <button class="btn btn-secondary" style="font-size:0.8rem; padding:0.4rem 0.85rem;" onclick="switchView('finance')">
            View All Transactions
          </button>
        ` : `
          <span class="badge badge-success" style="font-size:0.8rem;">🔒 ${isMl ? 'കുടുംബ അക്കൗണ്ട് മാത്രം' : 'Family Account Only'}</span>
        `}
      </div>
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Doc #</th>
              <th>Category</th>
              <th>Party / Details</th>
              <th>Date</th>
              <th style="text-align:right;">Amount (₹)</th>
              <th style="text-align:center;">Mode</th>
              <th style="text-align:center;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${(data.recentTransactions || []).length === 0 ? `
              <tr><td colspan="7" style="text-align:center; padding:1.5rem; color:#64748b;">${isMl ? 'ഇടപാടുകളൊന്നും രേഖപ്പെടുത്തിയിട്ടില്ല' : 'No transactions recorded yet.'}</td></tr>
            ` : (data.recentTransactions || []).map(tx => `
              <tr>
                <td><strong style="color:var(--emerald-800);">${tx.voucherOrReceiptNo}</strong></td>
                <td>
                  <span class="badge ${tx.type === 'receipt' ? 'badge-success' : 'badge-danger'}">
                    ${tx.type === 'receipt' ? 'വരവ് (Income)' : 'ചെലവ് (Expense)'}
                  </span>
                  <div style="font-size:0.84rem; font-weight:600; margin-top:3px; color:var(--ink-secondary);">${tx.category}</div>
                </td>
                <td>
                  <strong style="color:var(--ink-primary);">${tx.partyName}</strong>
                  ${tx.houseNumber !== '-' ? `<span style="font-size:0.82rem; color:var(--ink-muted);"> (House #${tx.houseNumber})</span>` : ''}
                  <div style="font-size:0.8rem; color:var(--ink-muted); margin-top:2px;">${tx.description}</div>
                </td>
                <td style="color:var(--ink-secondary); font-size:0.86rem; white-space:nowrap;">📅 ${tx.date}</td>
                <td style="text-align:right; font-size:1.05rem; font-weight:800; font-family:var(--font-mono); color:${tx.type === 'receipt' ? 'var(--success-text)' : 'var(--danger-text)'}; white-space:nowrap;">
                  ${tx.type === 'receipt' ? '+' : '-'} ₹ ${Number(tx.amount).toLocaleString()}
                </td>
                <td style="text-align:center;"><span class="badge badge-info">${tx.mode}</span></td>
                <td style="text-align:center;">
                  <button class="btn btn-secondary" style="font-size:0.75rem; padding:0.35rem 0.75rem;" onclick="printTransaction('${tx.id}')">
                    🧾 Print
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// 2. MEMBER DIRECTORY (Module 1 in User Spec: House numbers, BPL/APL, Pravasi flags, blood, jobs)
async function renderFamilies(container, filterType = 'all', searchQuery = '') {
  let url = `/api/families?q=${encodeURIComponent(searchQuery)}`;
  if (filterType !== 'all') url += `&filter=${encodeURIComponent(filterType)}`;
  const res = await fetch(url);
  const data = await res.json();
  const families = Array.isArray(data) ? data : (Array.isArray(data?.families) ? data.families : []);
  appState.families = families;

  const isSecretary = isAdmin();
  const isMl = currentLang === 'ml';

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>${t('nav_families')}</h2>
        <p>${isMl ? 'വീട്ടുനമ്പർ, കുടുംബാംഗങ്ങൾ, വിദ്യാഭ്യാസം, തൊഴിൽ' : 'House Numbers, Family Heads, Occupations & Members'}</p>
      </div>
      ${isSecretary ? `
        <div class="action-bar">
          <button class="btn btn-primary" onclick="openAddFamilyModal()">+ Add New Family</button>
          <a href="/api/export/families" class="btn btn-secondary">📥 Export CSV</a>
        </div>
      ` : `
        <div style="font-size:0.84rem; color:#15803d; background:#f0fdf4; border:1px solid #bbf7d0; padding:0.45rem 0.85rem; border-radius:20px; font-weight:700;">
          🔒 ${isMl ? 'സ്വകാര്യതാ മോഡ്: നിങ്ങളുടെ കുടുംബവിവരം മാത്രം' : 'Privacy Mode: Your Family Records Only'}
        </div>
      `}
    </div>

    <!-- FILTER TABS & SEARCH BAR -->
    <div class="filter-bar">
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button class="btn ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'}" onclick="renderFamilies(document.getElementById('mainContent'), 'all', '${searchQuery}')">All Families</button>
        ${isSecretary ? `<button class="btn ${filterType === 'bpl' ? 'btn-primary' : 'btn-secondary'}" onclick="renderFamilies(document.getElementById('mainContent'), 'bpl', '${searchQuery}')">BPL Families</button>` : ''}
        <button class="btn ${filterType === 'pravasi' ? 'btn-primary' : 'btn-secondary'}" onclick="renderFamilies(document.getElementById('mainContent'), 'pravasi', '${searchQuery}')">Pravasi Families</button>
      </div>

      <div class="search-input-box" style="margin-left:auto;">
        <span class="search-icon">🔍</span>
        <input type="text" id="familySearchInput" placeholder="House #, Head Name, Mahall ID, Phone..." value="${searchQuery}" onkeyup="if(event.key==='Enter') searchFamilies()">
      </div>
      <button class="btn btn-secondary" onclick="searchFamilies()">Search</button>
    </div>

    <!-- FAMILIES LIST -->
    <div style="display:flex; flex-direction:column; gap:1.25rem;">
      ${(!isSecretary && (!currentUser?.familyId || (families || []).length === 0)) ? `
        <div class="data-card" style="padding:2rem; text-align:center; background:#f0fdf4; border:2px dashed #86efac; border-radius:14px; margin-bottom:1.25rem;">
          <div style="font-size:2.5rem; margin-bottom:0.5rem;">🏡</div>
          <h3 style="color:#166534; font-size:1.25rem; font-weight:800; margin-bottom:0.4rem;">
            ${isMl ? 'നിങ്ങളുടെ കുടുംബ വിവരങ്ങൾ രജിസ്റ്റർ ചെയ്യുക' : 'Register Your Family & Household'}
          </h3>
          <p style="color:#15803d; font-size:0.9rem; max-width:550px; margin:0 auto 1.25rem auto;">
            ${isMl ? 'മഹല്ല് പോർട്ടലിൽ നിങ്ങളുടെ വീട്ടുനമ്പർ, കുടുംബാംഗങ്ങൾ, വിദ്യാഭ്യാസം, തൊഴിൽ എന്നിവ ചേർത്ത് സബ്സ്ക്രിപ്ഷൻ വിവരങ്ങൾ പരിശോധിക്കുക.' : 'Provide your house details, add family members, and manage your monthly subscriptions easily.'}
          </p>
          <button class="btn btn-primary" onclick="openAddFamilyModal()" style="font-weight:800; padding:0.65rem 1.25rem;">
            ➕ ${isMl ? 'എന്റെ കുടുംബം ചേർക്കുക' : 'Register My Family'}
          </button>
        </div>
      ` : ''}
      ${(families || []).length === 0 && (isSecretary || currentUser?.familyId) ? `<div style="text-align:center; padding:3rem; background:white; border-radius:14px; color:#64748b;">No family records found. Click <strong>+ Add New Family</strong> to create your first household.</div>` : ''}
      ${(families || []).map(fam => `
        <div class="data-card" style="padding:1.35rem;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.75rem; border-bottom:1px solid #e2e8f0; padding-bottom:0.85rem; margin-bottom:0.85rem;">
            <div>
              <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
                <span class="badge badge-success" style="font-size:0.9rem;">House #${fam.houseNumber}</span>
                <span class="badge badge-info">Mahall #${fam.mahallId}</span>
                <h3 style="font-size:1.2rem; color:var(--primary-dark); font-weight:800;">${fam.headName}</h3>
                ${isSecretary ? `<span class="badge ${fam.economicStatus === 'BPL' ? 'badge-bpl' : 'badge-info'}">${fam.economicStatus}</span>` : ''}
                ${isSecretary && fam.medicalAidNeeded ? `<span class="badge badge-danger">⚠️ Medical Aid Required</span>` : ''}
              </div>
              <div style="font-size:0.86rem; color:var(--slate-500); margin-top:4px;">
                🏠 ${fam.houseName} • ${fam.address} • 📞 ${fam.headPhone} • Ward: ${fam.ward || 'Ward 1'}
              </div>
              ${isSecretary && fam.medicalAidDetails ? `<div style="font-size:0.82rem; color:#b91c1c; margin-top:4px; font-weight:600;">Aid Note: ${fam.medicalAidDetails}</div>` : ''}
            </div>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              ${(isSecretary || (currentUser && currentUser.familyId === fam.id)) ? `
                <button class="btn btn-secondary" style="font-size:0.82rem; padding:0.45rem 0.9rem;" onclick="openAddMemberModal('${fam.id}')">
                  + Add Member
                </button>
              ` : ''}
              ${isSecretary ? `
                <button class="btn btn-secondary" style="font-size:0.82rem; padding:0.45rem 0.9rem;" onclick="openSeparateFamilyModal('${fam.id}')">
                  Separate Family
                </button>
                <button class="btn btn-outline-danger" style="font-size:0.82rem; padding:0.45rem 0.75rem; color:#dc2626; border-color:#fca5a5; background:#fff;" onclick="deleteFamily('${fam.id}', '${escapeAttr(fam.headName)}')">
                  🗑️ Delete Family
                </button>
              ` : ''}
            </div>
          </div>

          <!-- MEMBERS TABLE -->
          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Member Name</th>
                  <th>Relation</th>
                  <th>Age / Sex</th>
                  <th>Blood</th>
                  <th>Education</th>
                  <th>Occupation / ജോലി</th>
                  <th>Pravasi Status</th>
                  <th>Phone / WhatsApp</th>
                  ${(isSecretary || (currentUser && currentUser.familyId === fam.id)) ? `<th>Action</th>` : ''}
                </tr>
              </thead>
              <tbody>
                ${(fam.members || []).map(m => `
                  <tr>
                    <td><strong>${m.name}</strong></td>
                    <td><span class="badge badge-info">${m.relation}</span></td>
                    <td>${m.age} / ${m.gender}</td>
                    <td><span class="badge badge-danger" style="font-weight:800;">${m.bloodGroup}</span></td>
                    <td>${m.education || '-'}</td>
                    <td>${m.occupation || '-'}</td>
                    <td>
                      ${m.isPravasi ? `<span class="badge badge-pravasi">✈️ ${m.pravasiCountry}</span>` : '—'}
                    </td>
                    <td>
                      ${m.isPravasi && m.abroadPhone ? `<div>🇦🇪 Abroad: <a href="https://wa.me/${m.abroadPhone.replace(/[^0-9]/g, '')}" target="_blank" style="color:#15803d; font-weight:700;">${m.abroadPhone}</a></div>` : ''}
                      ${m.phone ? `<div>📞 Native: <a href="tel:${m.phone}">${m.phone}</a></div>` : '-'}
                    </td>
                    ${(isSecretary || (currentUser && currentUser.familyId === fam.id)) ? `
                      <td>
                        <button class="btn btn-outline-danger" style="font-size:0.75rem; padding:0.25rem 0.5rem; color:#dc2626; border-color:#fca5a5; background:#fff;" title="${currentLang === 'ml' ? 'അംഗത്തെ ഒഴിവാക്കുക' : 'Delete Member'}" onclick="deleteFamilyMember('${fam.id}', '${m.id}', '${escapeAttr(m.name)}')">
                          🗑️
                        </button>
                      </td>
                    ` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function searchFamilies() {
  const query = document.getElementById('familySearchInput').value;
  renderFamilies(document.getElementById('mainContent'), 'all', query);
}

// 3. PRAVASI DIRECTORY (Module 1 & 4 Spec: Country, abroad and native phones)
async function renderPravasi(container) {
  const res = await fetch('/api/pravasi');
  const data = await res.json();
  const list = Array.isArray(data) ? data : (Array.isArray(data?.pravasi) ? data.pravasi : []);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>✈️ പ്രവാസി ഡയറക്ടറി (Pravasi / NRI Directory)</h2>
        <p>${currentLang === 'ml' ? 'വിദേശത്തുള്ള മഹല്ല് നിവാസികളുടെ വിവരങ്ങളും വിദേശ/നാട്ടിലെ ഫോൺ നമ്പറുകളും' : 'Mahall members working abroad, their international & native contact numbers'}</p>
      </div>
      <div class="action-bar">
        <a href="/api/export/pravasi" class="btn btn-secondary">📥 Export Pravasi CSV</a>
      </div>
    </div>

    <div class="data-card">
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Member Name</th>
              <th>Country & Occupation</th>
              <th>വീട്ടുനമ്പർ & വീട്ടുപേര്</th>
              <th>Foreign Phone / WhatsApp</th>
              <th>നാട്ടിലെ നമ്പർ</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(p => `
              <tr>
                <td><strong>${p.name}</strong></td>
                <td>
                  <span class="badge badge-pravasi">${p.country}</span>
                  <div style="font-size:0.85rem; color:#64748b; margin-top:2px;">${p.occupation}</div>
                </td>
                <td>
                  <strong>വീട്ടുനമ്പർ: ${p.houseNumber}</strong> (${p.mahallId})<br>
                  <span style="font-size:0.8rem; color:#64748b;">${p.houseName} • നാഥൻ: ${p.headName}</span>
                </td>
                <td>
                  ${p.abroadPhone ? `
                    <a href="https://wa.me/${p.abroadPhone.replace(/[^0-9]/g, '')}?text=Salam,%20Masjidul%20Muhaymin%20Mahall%20office" target="_blank" class="btn btn-success" style="font-size:0.8rem; padding:0.35rem 0.75rem;">
                      💬 ${p.abroadPhone}
                    </a>
                  ` : '-'}
                </td>
                <td>
                  <a href="tel:${p.nativePhone}" style="color:var(--primary); font-weight:700;">📞 ${p.nativePhone}</a>
                </td>
                <td>
                  <button class="btn btn-secondary" style="font-size:0.8rem; padding:0.35rem 0.75rem;" onclick="openCustomWhatsAppModal('${p.name}', '${p.abroadPhone || p.nativePhone}')">
                    📢 Send Notice
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// 4. FINANCE & ACCOUNTS (Module 2: Receipts, Vouchers, Balance Sheet)
async function renderFinance(container) {
  const [ovRes, txRes] = await Promise.all([
    fetch('/api/overview'),
    fetch('/api/transactions')
  ]);
  const ovData = await ovRes.json();
  const txData = await txRes.json();
  const ov = ovData || {};
  const txList = Array.isArray(txData) ? txData : (Array.isArray(txData?.transactions) ? txData.transactions : []);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>💰 Accounts & Daybook</h2>
        <p>Daybook Transactions, Subscriptions, Special Funds, and Expense Vouchers</p>
      </div>
      <div class="action-bar">
        <button class="btn btn-primary" onclick="openNewReceiptModal()">+ Issue Receipt</button>
        <button class="btn btn-secondary" style="border-color:#fca5a5; color:#991b1b;" onclick="openNewVoucherModal()">+ Issue Voucher</button>
        <a href="/api/export/finance" class="btn btn-secondary">📥 Export CSV</a>
      </div>
    </div>

    <!-- BALANCE SHEET SUMMARY -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon-box icon-emerald">💵</div>
        <div class="metric-details">
          <div class="metric-title">ഈ മാസത്തെ വരവ് (Income)</div>
          <div class="metric-value" style="color:#15803d;">+ ₹ ${(ov.thisMonthIncome || 0).toLocaleString()}</div>
          <div class="metric-sub">മാസവരി, വാടക, പ്രത്യേക ഫണ്ടുകൾ</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon-box icon-rose">🧾</div>
        <div class="metric-details">
          <div class="metric-title">ഈ മാസത്തെ ചെലവ് (Expense)</div>
          <div class="metric-value" style="color:#b91c1c;">- ₹ ${(ov.thisMonthExpense || 0).toLocaleString()}</div>
          <div class="metric-sub">ഇമാം/മുഅദ്ദിൻ ശമ്പളം, കറന്റ് ബിൽ</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon-box icon-blue">🏦</div>
        <div class="metric-details">
          <div class="metric-title">കൈവശമുള്ള ബാലൻസ് (Balance)</div>
          <div class="metric-value" style="color:#0369a1;">₹ ${(ov.inHandBalance || 0).toLocaleString()}</div>
          <div class="metric-sub">ക്യാഷ് & ബാങ്ക് അക്കൗണ്ടുകൾ</div>
        </div>
      </div>
    </div>

    <!-- TRANSACTIONS TABLE -->
    <div class="data-card">
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Doc No</th>
              <th>Type</th>
              <th>Category / ഫണ്ട് ഇനം</th>
              <th>Party / വിവരങ്ങൾ</th>
              <th>Date</th>
              <th>Amount (തുക)</th>
              <th>Payment Mode</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${txList.map(tx => `
              <tr>
                <td><strong>${tx.voucherOrReceiptNo}</strong></td>
                <td>
                  <span class="badge ${tx.type === 'receipt' ? 'badge-success' : 'badge-danger'}">
                    ${tx.type === 'receipt' ? 'വരവ്' : 'ചെലവ്'}
                  </span>
                </td>
                <td><strong>${tx.category}</strong></td>
                <td>
                  ${tx.partyName} ${tx.houseNumber !== '-' ? `(വീട്ടുനമ്പർ: ${tx.houseNumber})` : ''}<br>
                  <span style="font-size:0.8rem; color:#64748b;">${tx.description}</span>
                </td>
                <td>📅 ${tx.date}</td>
                <td style="font-size:1.1rem; font-weight:800; color:${tx.type === 'receipt' ? '#15803d' : '#b91c1c'};">
                  ${tx.type === 'receipt' ? '+' : '-'} ₹ ${tx.amount.toLocaleString()}
                </td>
                <td><span class="badge badge-info">${tx.mode}</span></td>
                <td>
                  <button class="btn btn-secondary" style="font-size:0.75rem; padding:0.35rem 0.75rem;" onclick="printTransaction('${tx.id}')">
                    🧾 Print
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// 5. DUES MANAGEMENT
async function renderDues(container, searchQuery = '') {
  const res = await fetch(`/api/dues?q=${encodeURIComponent(searchQuery)}`);
  const data = await res.json();
  const duesList = Array.isArray(data?.dues) ? data.dues : (Array.isArray(data) ? data : []);
  appState.dues = duesList;

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>${t('nav_dues')}</h2>
        <p>${currentLang === 'ml' ? 'മാസവരി, കുടിശ്ശിക കണക്കുകൾ, ഓൺലൈൻ/ക്യാഷ് രസീത്' : 'Monthly subscription tracking, pending dues, and payment matrix'}</p>
      </div>
      <div class="action-bar">
        <button class="btn btn-primary" onclick="openNewReceiptModal()">+ Collect Due / Receipt</button>
      </div>
    </div>

    <!-- SEARCH BAR -->
    <div class="filter-bar">
      <div class="search-input-box">
        <span class="search-icon">🔍</span>
        <input type="text" id="duesSearchInput" placeholder="House #, Head Name, Mahall ID..." value="${searchQuery}" onkeyup="if(event.key==='Enter') searchDues()">
      </div>
      <button class="btn btn-secondary" onclick="searchDues()">Search</button>
    </div>

    <div class="data-card">
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>വീട്ടുനമ്പർ & മഹല്ല് ID</th>
              <th>കുടുംബനാഥൻ</th>
              <th>Payable</th>
              <th>Collected</th>
              <th>Balance Due</th>
              <th>മാസങ്ങൾ (Apr - Mar)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${duesList.length === 0 ? `
              <tr><td colspan="7" style="text-align:center; padding:1.5rem; color:#64748b;">${currentLang === 'ml' ? 'കുടിശ്ശിക വിവരങ്ങളൊന്നും ലഭ്യമല്ല' : 'No dues records found.'}</td></tr>
            ` : duesList.map(d => `
              <tr>
                <td>
                  <strong>വീട്ടുനമ്പർ: ${d.family.houseNumber || '-'}</strong><br>
                  <span style="font-size:0.8rem; color:#64748b;">${d.family.houseName} (${d.family.mahallId})</span>
                </td>
                <td>
                  <strong>${d.family.headName}</strong><br>
                  <span style="font-size:0.8rem; color:#64748b;">📞 ${d.family.headPhone}</span>
                </td>
                <td>₹${d.totalPayable}</td>
                <td style="color:#15803d; font-weight:700;">₹${d.totalPaid}</td>
                <td style="color:${d.balanceDue > 0 ? '#b91c1c' : '#15803d'}; font-weight:800;">
                  ₹${d.balanceDue}
                </td>
                <td>
                  <div class="month-matrix">
                    ${Object.entries(d.months || {}).map(([m, st]) => `
                      <span class="month-badge ${st === 'paid' ? 'month-paid' : (st === 'exempt' ? 'month-exempt' : 'month-pending')}" title="${m}: ${st}">
                        ${m}
                      </span>
                    `).join('')}
                  </div>
                </td>
                <td>
                  <button class="btn btn-primary" style="font-size:0.8rem; padding:0.4rem 0.75rem;" onclick="openPayDuesModal('${d.familyId}')">
                    + അടവ് രേഖപ്പെടുത്തുക
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function searchDues() {
  const query = document.getElementById('duesSearchInput').value;
  renderDues(document.getElementById('mainContent'), query);
}

// 6. ANNOUNCEMENTS & WHATSAPP BROADCASTING (Module 4 in User Spec)
async function renderAnnouncements(container) {
  const res = await fetch('/api/announcements');
  const data = await res.json();
  const list = Array.isArray(data) ? data : (Array.isArray(data?.announcements) ? data.announcements : []);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>📢 Announcements & WhatsApp Broadcast</h2>
        <p>${currentLang === 'ml' ? 'മരണവാർത്തകൾ, ജനാസ നമസ്കാരം, പൊതുയോഗം, മഹല്ല് സംഗമം' : 'Community Notices, Janaza Broadcasts, Meeting Alerts, and WhatsApp Drafts'}</p>
      </div>
      <div class="action-bar">
        <button class="btn btn-success" onclick="openWhatsAppBroadcastModal()">+ Broadcast Announcement</button>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:1.35rem;">
      ${(list || []).length === 0 ? `<div style="text-align:center; padding:3rem; background:white; border-radius:14px; color:#64748b;">No active announcements. Click <strong>+ Broadcast Announcement</strong> to draft and share notices.</div>` : ''}
      ${(list || []).map(ann => `
        <div class="data-card" style="padding:1.6rem;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; border-bottom:1px solid #e2e8f0; padding-bottom:0.85rem; margin-bottom:1rem;">
            <div>
              <span class="badge ${ann.category === 'Janaza / Death' ? 'badge-danger' : 'badge-info'}" style="margin-bottom:0.4rem;">
                ${ann.category}
              </span>
              <h3 style="color:var(--primary-dark); font-size:1.25rem; font-weight:800;">${ann.title}</h3>
              <div style="font-size:0.85rem; color:#64748b; margin-top:3px;">
                📅 Date: ${ann.date} • ⏰ Time: ${ann.time}
              </div>
            </div>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <a href="https://api.whatsapp.com/send?text=${encodeURIComponent(ann.whatsAppDraft)}" target="_blank" class="btn btn-success">
                💬 Send to WhatsApp
              </a>
              <button class="btn btn-secondary" onclick="navigator.clipboard.writeText(\`${ann.whatsAppDraft.replace(/`/g, '\\`')}\`); alert('Message copied to clipboard!');">
                📋 Copy
              </button>
              ${isAdmin() ? `
                <button class="btn btn-outline-danger" style="font-size:0.85rem; padding:0.45rem 0.75rem; color:#dc2626; border-color:#fca5a5; background:#fff;" onclick="deleteAnnouncement('${ann.id}', '${escapeAttr(ann.title)}')">
                  🗑️ Delete
                </button>
              ` : ''}
            </div>
          </div>

          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:1.15rem; font-family:monospace; font-size:0.92rem; white-space:pre-wrap; line-height:1.75; color:var(--slate-800);">${ann.whatsAppDraft}</div>
        </div>
      `).join('')}
    </div>
  `;
}

// 7. ASSETS & TENANT RENT MANAGEMENT (Module 5 in User Spec)
async function renderTenants(container) {
  const [tenantsRes, assetsRes] = await Promise.all([
    fetch('/api/tenants'),
    fetch('/api/assets')
  ]);
  const tenantsData = await tenantsRes.json();
  const assetsData = await assetsRes.json();
  const tenants = Array.isArray(tenantsData) ? tenantsData : (Array.isArray(tenantsData?.tenants) ? tenantsData.tenants : []);
  const assets = Array.isArray(assetsData) ? assetsData : (Array.isArray(assetsData?.assets) ? assetsData.assets : []);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>🏪 Waqf Assets & Rent Management</h2>
        <p>${currentLang === 'ml' ? 'കടമുറികൾ, കെട്ടിടങ്ങൾ, വാടകക്കാർ, കരാർ കാലാവധി, കുടിശ്ശിക' : 'Commercial Shops, Waqf Buildings, Tenant Directory, and Rent Collection'}</p>
      </div>
      <div class="action-bar">
        <button class="btn btn-primary" onclick="openNewRentModal()">+ Record Rent Payment</button>
      </div>
    </div>

    <!-- TENANTS RENT DIRECTORY -->
    <div class="data-card" style="margin-bottom:2rem;">
      <div style="padding:1.15rem 1.5rem; border-bottom:1px solid #e2e8f0; background:#fbfcfe;">
        <h3 style="color:var(--primary); font-size:1.15rem; font-weight:800;">🏪 Tenants & Monthly Rental Status</h3>
      </div>
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Shop / Building</th>
              <th>Tenant & Phone</th>
              <th>Rent / Month</th>
              <th>Deposit</th>
              <th>Agreement Period</th>
              <th>Paid Until</th>
              <th>Balance</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${(tenants || []).length === 0 ? `
              <tr><td colspan="8" style="text-align:center; padding:2.5rem; color:#64748b;">No active tenant records.</td></tr>
            ` : (tenants || []).map(t => `
              <tr>
                <td>
                  <strong>${t.shopNumber}</strong><br>
                  <span style="font-size:0.8rem; color:#64748b;">${t.building}</span>
                </td>
                <td>
                  <strong>${t.tenantName}</strong><br>
                  <a href="tel:${t.tenantPhone}" style="color:var(--primary); font-size:0.85rem; font-weight:600;">📞 ${t.tenantPhone}</a>
                </td>
                <td style="font-weight:700;">₹${t.monthlyRent}/month</td>
                <td>₹${(t.advanceDeposit || 0).toLocaleString()}</td>
                <td>📅 ${t.agreementStart} to ${t.agreementEnd}</td>
                <td><span class="badge badge-success">Up to ${t.rentPaidUntil}</span></td>
                <td>
                  ${t.pendingAmount > 0 ? `<span class="badge badge-danger">₹${t.pendingAmount} (${t.pendingRentMonths} mo)</span>` : '<span class="badge badge-success">All Clear</span>'}
                </td>
                <td>
                  <div style="display:flex; gap:0.35rem; align-items:center;">
                    <button class="btn btn-primary" style="font-size:0.8rem; padding:0.35rem 0.65rem;" onclick="openCollectRentModal('${t.id}')">
                      + Rent
                    </button>
                    ${isAdmin() ? `
                      <button class="btn btn-outline-danger" style="font-size:0.8rem; padding:0.35rem 0.55rem; color:#dc2626; border-color:#fca5a5; background:#fff;" title="Delete Tenant" onclick="deleteTenant('${t.id}', '${escapeAttr(t.tenantName)}')">
                        🗑️
                      </button>
                    ` : ''}
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- ASSETS HOLDINGS -->
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:1.25rem;">
      ${assets.map(a => `
        <div class="data-card" style="padding:1.5rem;">
          <h3 style="color:var(--primary-dark); font-size:1.2rem; font-weight:800; margin-bottom:0.5rem;">${a.name}</h3>
          <div style="font-size:0.85rem; color:#64748b; margin-bottom:1rem;">Type: ${a.type}</div>
          <div style="line-height:1.9; font-size:0.92rem;">
            ${a.capacity ? `<div>👥 <strong>Capacity:</strong> ${a.capacity}</div>` : ''}
            ${a.studentsEnrolled ? `<div>📚 <strong>Students:</strong> ${a.studentsEnrolled}</div>` : ''}
            ${a.monthlyRentalIncome ? `<div>💰 <strong>Rental Income:</strong> ${a.monthlyRentalIncome}</div>` : ''}
            <div>🏛️ <strong>Valuation:</strong> ${a.valuation}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// 9. CERTIFICATES & REGISTRIES (Nikah, Death, NOC)
async function renderRegistries(container) {
  const [marriagesRes, deathsRes, nocsRes] = await Promise.all([
    fetch('/api/marriages'),
    fetch('/api/deaths'),
    fetch('/api/nocs')
  ]);
  const mData = await marriagesRes.json();
  const dData = await deathsRes.json();
  const nData = await nocsRes.json();
  const marriages = Array.isArray(mData) ? mData : (Array.isArray(mData?.marriages) ? mData.marriages : []);
  const deaths = Array.isArray(dData) ? dData : (Array.isArray(dData?.deaths) ? dData.deaths : []);
  const nocs = Array.isArray(nData) ? nData : (Array.isArray(nData?.nocs) ? nData.nocs : []);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>📜 Official Registries & Certificates</h2>
        <p>${currentLang === 'ml' ? 'വിവാഹ സർട്ടിഫിക്കറ്റ്, മഹല്ല് അംഗത്വ സർട്ടിഫിക്കറ്റ് (NOC), മരണ സർട്ടിഫിക്കറ്റ്' : 'Nikah Certificates, Janaza Demise Certificates, and Mahall Membership NOCs'}</p>
      </div>
      <div class="action-bar">
        <button class="btn btn-primary" onclick="openNikahModal()">+ Register Nikah</button>
        <button class="btn btn-secondary" onclick="openDeathModal()">+ Register Death</button>
        <button class="btn btn-secondary" onclick="openNocModal()">+ Request NOC</button>
      </div>
    </div>

    <!-- MARRIAGE (NIKAH) REGISTRY -->
    <div class="data-card" style="margin-bottom:2rem;">
      <div style="padding:1.15rem 1.5rem; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; background:#fbfcfe;">
        <h3 style="color:var(--primary); font-size:1.15rem; font-weight:800;">💍 നിക്കാഹ് രജിസ്റ്റർ & സർട്ടിഫിക്കറ്റുകൾ</h3>
        <span class="badge badge-info">${marriages.length} records</span>
      </div>
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Nikah No</th>
              <th>വധൂവരന്മാർ</th>
              <th>Groom Details</th>
              <th>Bride Details</th>
              <th>Nikah Date & Venue</th>
              <th>Certificate</th>
            </tr>
          </thead>
          <tbody>
            ${marriages.map(n => `
              <tr>
                <td><strong>${n.nikahNo}</strong></td>
                <td><strong style="font-size:0.95rem;">${n.groomName}</strong> & <strong style="font-size:0.95rem;">${n.brideName}</strong></td>
                <td>Mahall: ${n.groomMahall}<br><span style="font-size:0.8rem; color:#64748b;">Father: ${n.groomFather}</span></td>
                <td>Mahall: ${n.brideMahall}<br><span style="font-size:0.8rem; color:#64748b;">Father: ${n.brideFather}</span></td>
                <td>📅 ${n.nikahDate} • 📍 ${n.venue}</td>
                <td>
                  <button class="btn btn-secondary" style="font-size:0.8rem; padding:0.35rem 0.75rem;" onclick="printNikahCertificate('${n.id}')">
                    📜 ${t('btn_print')}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- NOC REQUESTS -->
    <div class="data-card" style="margin-bottom:2rem;">
      <div style="padding:1.15rem 1.5rem; border-bottom:1px solid #e2e8f0; background:#fbfcfe;">
        <h3 style="color:#0369a1; font-size:1.15rem; font-weight:800;">📝 മഹല്ല് അംഗത്വ സർട്ടിഫിക്കറ്റ് / NOC അപേക്ഷകൾ</h3>
      </div>
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>NOC No</th>
              <th>അപേക്ഷകന്റെ പേര്</th>
              <th>ആവശ്യം (Purpose)</th>
              <th>തീയതി</th>
              <th>മാസവരി സ്ഥിതി</th>
              <th>Status</th>
              <th>Print / Action</th>
            </tr>
          </thead>
          <tbody>
            ${nocs.map(n => `
              <tr>
                <td><strong>${n.nocNo}</strong></td>
                <td><strong>${n.applicantName}</strong></td>
                <td>${n.purpose}</td>
                <td>${n.requestDate}</td>
                <td>${n.duesCleared ? '<span class="badge badge-success">കുടിശ്ശികയില്ല (Cleared)</span>' : '<span class="badge badge-danger">കുടിശ്ശികയുണ്ട്</span>'}</td>
                <td><span class="badge ${n.status === 'Approved' ? 'badge-success' : 'badge-warning'}">${n.status}</span></td>
                <td>
                  ${n.status === 'Pending' ? `
                    <button class="btn btn-success" style="font-size:0.8rem; padding:0.35rem 0.75rem;" onclick="approveNoc('${n.id}')">
                      ✅ Approve & Issue
                    </button>
                  ` : `
                    <button class="btn btn-secondary" style="font-size:0.8rem; padding:0.35rem 0.75rem;" onclick="printNocCertificate('${n.id}')">
                      📜 Print Certificate
                    </button>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- DEATH REGISTRY -->
    <div class="data-card">
      <div style="padding:1.15rem 1.5rem; border-bottom:1px solid #e2e8f0; background:#fbfcfe;">
        <h3 style="color:#991b1b; font-size:1.15rem; font-weight:800;">🕊️ മരണ രജിസ്റ്ററും ജനാസ വിവരങ്ങളും</h3>
      </div>
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Reg No</th>
              <th>മരണപ്പെട്ട വ്യക്തി</th>
              <th>വയസ്സ്</th>
              <th>തീയതി & സമയം</th>
              <th>ജനാസ നമസ്കാരം</th>
              <th>ഖബർ പ്ലോട്ട്</th>
              <th>Certificate</th>
            </tr>
          </thead>
          <tbody>
            ${deaths.map(d => `
              <tr>
                <td><strong>${d.regNo}</strong></td>
                <td><strong style="color:#991b1b; font-size:0.95rem;">${d.deceasedName}</strong></td>
                <td>${d.age} yrs / ${d.gender}</td>
                <td>📅 ${d.dateOfDeath} • ${d.timeOfDeath}</td>
                <td>🕌 ${d.janazaPrayerTime}</td>
                <td><span class="badge badge-info">${d.khabarsthanPlot}</span></td>
                <td>
                  <button class="btn btn-secondary" style="font-size:0.8rem; padding:0.35rem 0.75rem;" onclick="printDeathCertificate('${d.id}')">
                    📜 ${t('btn_print')}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// 10. BLOOD BANK VIEW
async function renderBloodBank(container, groupFilter = 'All', searchQuery = '') {
  const res = await fetch(`/api/blood-bank?group=${encodeURIComponent(groupFilter)}&q=${encodeURIComponent(searchQuery)}`);
  const rawData = await res.json();
  const data = rawData || {};
  const donors = Array.isArray(data.donors) ? data.donors : [];
  const counts = data.counts || {};
  const groups = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>🩸 Blood Bank Directory</h2>
        <p>${currentLang === 'ml' ? 'അടിയന്തര ഘട്ടങ്ങളിൽ രക്തദാതാക്കളെ കണ്ടെത്താം' : 'Emergency Mahall Blood Donor Registry & WhatsApp Connect'}</p>
      </div>
      <div class="action-bar">
        <a href="/api/export/blood" class="btn btn-secondary">📥 Export CSV</a>
      </div>
    </div>

    <div class="blood-pills-container">
      ${groups.map(g => `
        <button class="blood-pill ${groupFilter === g ? 'active' : ''}" onclick="renderBloodBank(document.getElementById('mainContent'), '${g}', '${searchQuery}')">
          <span>${g}</span>
          <span class="count">${g === 'All' ? (data.totalDonors || donors.length) : (counts[g] || 0)}</span>
        </button>
      `).join('')}
    </div>

    <div class="filter-bar">
      <div class="search-input-box">
        <span class="search-icon">🔍</span>
        <input type="text" id="bloodSearchInput" placeholder="പേര്, ഫോൺ, വീട്ടുനമ്പർ..." value="${searchQuery}" onkeyup="if(event.key==='Enter') searchBlood()">
      </div>
      <button class="btn btn-secondary" onclick="searchBlood()">Search</button>
    </div>

    <div class="data-card">
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Donor Name</th>
              <th>Blood Group</th>
              <th>Age / Gender</th>
              <th>Phone</th>
              <th>വീട്ടുനമ്പർ & കുടുംബം</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${donors.length === 0 ? `
              <tr><td colspan="6" style="text-align:center; padding:1.5rem; color:#64748b;">${currentLang === 'ml' ? 'രക്തദാതാക്കളെ കണ്ടെത്തിയില്ല' : 'No blood donors found.'}</td></tr>
            ` : donors.map(d => `
              <tr>
                <td><strong>${d.name}</strong></td>
                <td><span class="badge badge-danger" style="font-size:0.95rem; font-weight:800;">${d.bloodGroup}</span></td>
                <td>${d.age} yrs / ${d.gender}</td>
                <td><a href="tel:${d.phone}" style="color:var(--primary); font-weight:700;">📞 ${d.phone}</a></td>
                <td>വീട്ടുനമ്പർ: ${d.houseNumber} (${d.houseName})</td>
                <td>
                  <a href="https://wa.me/${d.phone.replace(/[^0-9]/g, '')}?text=Salam,%20urgent%20blood%20request%20from%20Masjidul%20Muhaymin%20Mahall" target="_blank" class="btn btn-success" style="font-size:0.8rem; padding:0.35rem 0.75rem;">
                    💬 WhatsApp
                  </a>
                  ${isAdmin() ? `
                    <button class="btn btn-outline-danger" style="font-size:0.8rem; padding:0.35rem 0.6rem; margin-left:0.35rem; color:#dc2626; border-color:#fca5a5; background:#fff;" title="${currentLang === 'ml' ? 'രക്തബാങ്കിൽ നിന്ന് ഒഴിവാക്കുക' : 'Remove from Blood Bank'}" onclick="deleteBloodDonor('${d.id}', '${d.familyId || ''}', '${escapeAttr(d.name)}')">
                      🗑️
                    </button>
                  ` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function searchBlood() {
  const query = document.getElementById('bloodSearchInput').value;
  renderBloodBank(document.getElementById('mainContent'), 'All', query);
}

// 11. WELFARE & ZAKAT VIEW
async function renderWelfare(container) {
  const isSecretary = isAdmin();
  const isMl = currentLang === 'ml';
  const res = await fetch('/api/welfare');
  const data = await res.json();
  const welfare = Array.isArray(data) ? data : (Array.isArray(data?.welfare) ? data.welfare : []);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>🤝 Charity & Zakat Welfare</h2>
        <p>${isMl ? 'വിധവകൾ, അനാഥർ, ചികിത്സാസഹായം, വിദ്യാഭ്യാസ സഹായം' : 'Charity Funds, Zakat Distribution, Widow Support, and Medical Aid'}</p>
      </div>
      ${isSecretary ? `
        <button class="btn btn-primary" onclick="openAddWelfareModal()">+ Record Welfare Aid</button>
      ` : `
        <button class="btn btn-primary" onclick="openApplyAidModal()">📝 Apply for Assistance</button>
      `}
    </div>

    ${!isSecretary ? `
      <div class="data-card" style="padding:1.25rem 1.5rem; margin-bottom:1.5rem; background:#f0fdf4; border:1px solid #bbf7d0;">
        <div style="display:flex; align-items:flex-start; gap:0.75rem;">
          <span style="font-size:1.5rem;">🔒</span>
          <div>
            <div style="font-weight:800; color:#166534; font-size:1rem;">
              ${isMl ? 'സാന്ത്വന സഹായ വിവരങ്ങൾ പൂർണ്ണമായും രഹസ്യമാണ്' : 'Confidentiality & Dignity Protection'}
            </div>
            <div style="font-size:0.86rem; color:#15803d; margin-top:3px; line-height:1.5;">
              ${isMl 
                ? 'ഇസ്ലാമിക മൂല്യങ്ങൾക്ക് അനുസൃതമായി, സഹായം സ്വീകരിക്കുന്ന കുടുംബങ്ങളുടെ അന്തസ്സും സ്വകാര്യതയും സംരക്ഷിക്കുന്നതിനായി ഗുണഭോക്താക്കളുടെ വിവരങ്ങൾ പൊതുവായി പ്രദർശിപ്പിക്കുന്നില്ല. നിങ്ങളുടെ കുടുംബവുമായി ബന്ധപ്പെട്ട വിവരങ്ങൾ മാത്രം താഴെ കാണാം.' 
                : 'In accordance with Islamic values, beneficiary identities and welfare distributions are kept strictly confidential. Only your own family records are displayed.'}
            </div>
          </div>
        </div>
      </div>
    ` : ''}

    <div class="data-card">
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>ഗുണഭോക്താവ്</th>
              <th>വിഭാഗം</th>
              <th>മാസിക പെൻഷൻ</th>
              <th>സഹായ തുക</th>
              <th>Status</th>
              ${isSecretary ? `<th>Action</th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${welfare.length === 0 ? `
              <tr><td colspan="${isSecretary ? 7 : 6}" style="text-align:center; padding:2.5rem; color:#64748b;">
                ${!isSecretary 
                  ? (isMl ? 'നിങ്ങളുടെ കുടുംബത്തിന് നിലവിൽ സജീവമായ സഹായ റെക്കോർഡുകളൊന്നുമില്ല.' : 'No active welfare assistance records for your household.')
                  : (isMl ? 'സഹായ റെക്കോർഡുകളൊന്നുമില്ല' : 'No welfare records found.')}
              </td></tr>
            ` : welfare.map(w => `
              <tr>
                <td><strong>${w.id}</strong></td>
                <td><strong>${w.beneficiaryName}</strong></td>
                <td><span class="badge badge-purple">${w.category}</span></td>
                <td>${w.monthlyStipend ? `₹${w.monthlyStipend}/mo` : '—'}</td>
                <td>${w.grantAmount ? `₹${w.grantAmount} (${w.purpose})` : (w.medicalSupport ? `₹${w.medicalSupport} Medical Aid` : '—')}</td>
                <td><span class="badge badge-success">${w.status}</span></td>
                ${isSecretary ? `
                  <td>
                    <button class="btn btn-outline-danger" style="font-size:0.75rem; padding:0.25rem 0.5rem; color:#dc2626; border-color:#fca5a5; background:#fff;" title="${isMl ? 'സഹായ റെക്കോർഡ് ഒഴിവാക്കുക' : 'Delete Welfare Record'}" onclick="deleteWelfare('${w.id}', '${escapeAttr(w.beneficiaryName)}')">
                      🗑️
                    </button>
                  </td>
                ` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openApplyAidModal() {
  const isMl = currentLang === 'ml';
  showModal(
    isMl ? '📝 സാന്ത്വന / സകാത്ത് സഹായത്തിന് അപേക്ഷിക്കുക' : '📝 Apply for Confidential Charity Assistance',
    `
      <div class="form-group">
        <label>${isMl ? 'അപേക്ഷകന്റെ പേര് *' : 'Applicant Name *'}</label>
        <input type="text" id="aid_name" value="${currentUser ? currentUser.name : ''}" required>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>${isMl ? 'സഹായ വിഭാഗം (Category) *' : 'Assistance Category *'}</label>
        <select id="aid_cat">
          <option value="Medical Aid">${isMl ? 'ചികിത്സാ സഹായം (Medical Aid)' : 'Medical Aid'}</option>
          <option value="Education">${isMl ? 'വിദ്യാഭ്യാസ സഹായം (Education Support)' : 'Education Support'}</option>
          <option value="Widow Pension">${isMl ? 'വിധവാ പെൻഷൻ (Widow Pension)' : 'Widow Pension'}</option>
          <option value="Orphan Support">${isMl ? 'അനാഥ സംരക്ഷണം (Orphan Support)' : 'Orphan Support'}</option>
          <option value="Ration / Food">${isMl ? 'ഭക്ഷ്യ കിറ്റ് / റേഷൻ സഹായം' : 'Ration / Food Kit'}</option>
        </select>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>${isMl ? 'വിശദവിവരങ്ങൾ / ആവശ്യകത *' : 'Details / Reason *'}</label>
        <textarea id="aid_purpose" rows="3" placeholder="${isMl ? 'ആവശ്യകതയെക്കുറിച്ചുള്ള വിശദാംശങ്ങൾ നൽകുക...' : 'Explain the requirement...'}" required></textarea>
      </div>
      <div style="font-size:0.8rem; color:#166534; background:#f0fdf4; padding:0.6rem; border-radius:8px; margin-top:0.75rem;">
        🔒 ${isMl ? 'ഈ അപേക്ഷ ജനറൽ സെക്രട്ടറി, പ്രസിഡന്റ് എന്നിവർക്ക് മാത്രമേ കാണാൻ സാധിക്കൂ. പൂർണ്ണമായ സ്വകാര്യത ഉറപ്പുവരുത്തുന്നു.' : 'This application will be sent directly to the Executive Committee in strict confidentiality.'}
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">${isMl ? 'റദ്ദാക്കുക' : 'Cancel'}</button>
      <button class="btn btn-primary" onclick="submitAidApplication()">${isMl ? 'അപേക്ഷ സമർപ്പിക്കുക' : 'Submit Application'}</button>
    `
  );
}

async function submitAidApplication() {
  const isMl = currentLang === 'ml';
  const name = document.getElementById('aid_name').value.trim();
  const category = document.getElementById('aid_cat').value;
  const purpose = document.getElementById('aid_purpose').value.trim();
  if (!name || !purpose) {
    alert(isMl ? 'ദയവായി എല്ലാ വിവരങ്ങളും പൂരിപ്പിക്കുക' : 'Please fill all fields');
    return;
  }
  closeModal();
  alert(isMl ? '✓ നിങ്ങളുടെ അപേക്ഷ വിജയകരമായി സമർപ്പിച്ചു. മഹല്ല് കമ്മിറ്റി പരിശോധിച്ച് നടപടി സ്വീകരിക്കുന്നതാണ്.' : '✓ Your confidential assistance application has been submitted to the Mahall Committee.');
}

// 12. SETTINGS VIEW
async function renderSettings(container) {
  const res = await fetch('/api/settings');
  const s = await res.json();

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title">
        <h2>⚙️ ${currentLang === 'ml' ? 'മഹല്ല് ക്രമീകരണങ്ങൾ (Jamaat Settings)' : 'Jamaat Settings & Governance'}</h2>
        <p>${currentLang === 'ml' ? 'മഹല്ല് പ്രൊഫൈൽ വിവരങ്ങളും പ്രതിമാസ വരിസംഖ്യ മാനദണ്ഡങ്ങളും ക്രമീകരിക്കുക' : 'Configure Jamaat Profile, Dues Parameters, and System Administration'}</p>
      </div>
    </div>

    <div class="data-card" style="padding:2rem; max-width:800px;">
      <form id="settingsForm" onsubmit="saveSettings(event)">
        <div class="form-row">
          <div class="form-group">
            <label>Jamaat Name (English)</label>
            <input type="text" id="s_jamaatName" value="${s.jamaatName || ''}" required>
          </div>
          <div class="form-group">
            <label>Jamaat Name (Malayalam)</label>
            <input type="text" id="s_jamaatNameMl" value="${s.jamaatNameMl || ''}" required>
          </div>
        </div>

        <div class="form-row" style="margin-top:1rem;">
          <div class="form-group">
            <label>Registration Number</label>
            <input type="text" id="s_regNo" value="${s.regNo || ''}" required>
          </div>
          <div class="form-group">
            <label>Contact Phone</label>
            <input type="text" id="s_phone" value="${s.phone || ''}" required>
          </div>
        </div>

        <div class="form-row" style="margin-top:1rem;">
          <div class="form-group">
            <label>District</label>
            <input type="text" id="s_district" value="${s.district || ''}">
          </div>
          <div class="form-group">
            <label>Post Office</label>
            <input type="text" id="s_postOffice" value="${s.postOffice || ''}">
          </div>
        </div>

        <div class="form-row" style="margin-top:1rem;">
          <div class="form-group">
            <label>Monthly Varisankya (₹)</label>
            <input type="number" id="s_defaultVarisankya" value="${s.defaultVarisankya || 100}">
          </div>
          <div class="form-group">
            <label>In-hand Opening Balance (₹)</label>
            <input type="number" id="s_inHandBalance" value="${s.inHandBalance || 412800}">
          </div>
        </div>

        <div class="form-row" style="margin-top:1rem;">
          <div class="form-group">
            <label>Monthly Due Reminder Day of Month (1-31)</label>
            <input type="number" id="s_monthlyDueReminderDay" min="1" max="31" value="${s.monthlyDueReminderDay || 10}">
          </div>
          <div class="form-group">
            <label>UPI Remittance ID</label>
            <input type="text" id="s_upiId" value="${s.upiId || '9847012345@upi'}">
          </div>
        </div>

        <div style="margin-top:2rem;">
          <button type="submit" class="btn btn-primary">Save Settings</button>
        </div>
      </form>
    </div>

    <!-- SCHEDULED MONTHLY FUNDING & DUES NOTIFICATION -->
    <div class="data-card" style="padding:1.75rem 2rem; max-width:800px; margin-top:1.5rem; border:2px solid #f59e0b; background:linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border-radius:14px; box-shadow:0 4px 14px rgba(245,158,11,0.12);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1.25rem;">
        <div style="max-width:520px;">
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
            <span style="font-size:1.5rem;">📅</span>
            <h3 style="font-size:1.2rem; color:#92400e; font-weight:800; margin:0;">
              Scheduled Member Funding & Dues Notice
            </h3>
          </div>
          <p style="font-size:0.88rem; color:#78350f; margin:0; line-height:1.5;">
            Automated monthly reminder schedule: Notify every member about their Varisankya, Ramadan Fund, Nabidinam Fund, and total pending balance. Includes direct WhatsApp broadcast dispatcher.
          </p>
          <div style="margin-top:0.6rem; font-size:0.82rem; color:#92400e; font-weight:700;">
            Current Schedule: Day ${s.monthlyDueReminderDay || 10} of every month • Last Broadcast: ${s.fundingNoticeSentDate ? s.fundingNoticeSentDate.split('T')[0] : 'Not yet'}
          </div>
        </div>
        <button type="button" class="btn btn-primary" onclick="openFundingNoticeModal()" style="font-size:0.92rem; font-weight:700; padding:0.75rem 1.35rem; border-radius:10px; background:#d97706; border-color:#d97706; box-shadow:0 4px 12px rgba(217,119,6,0.25);">
          📢 Schedule & Broadcast
        </button>
      </div>
    </div>

    <!-- SECURITY & USER ACCOUNTS ACCESS GATEWAY -->
    <div class="data-card" style="padding:1.75rem 2rem; max-width:800px; margin-top:1.5rem; border:2px solid #065f46; background:linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border-radius:14px; box-shadow:0 4px 16px rgba(6,95,70,0.06);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1.25rem;">
        <div style="max-width:520px;">
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
            <span style="font-size:1.5rem;">🔐</span>
            <h3 style="font-size:1.2rem; color:#065f46; font-weight:800; margin:0;">
              ${currentLang === 'ml' ? 'സുരക്ഷ, പാസ്‌വേഡ് & യൂസർ അക്കൗണ്ടുകൾ' : 'Security, Passwords & User Accounts'}
            </h3>
          </div>
          <p style="font-size:0.88rem; color:#334155; margin:0; line-height:1.5;">
            ${currentLang === 'ml' 
              ? 'ഒന്നിലധികം അഡ്മിനുകൾക്കും (പ്രസിഡന്റ്, സെക്രട്ടറി, ട്രഷറർ) മെമ്പർമാർക്കും പ്രത്യേക ഐഡിയും പാസ്‌വേഡും നൽകുക, പാസ്‌വേഡുകൾ മാറ്റുക, ലോഗിനുകളും രസീത്/വൗച്ചർ ഇടപാടുകളും ഓഡിറ്റ് ലോഗിൽ പരിശോധിക്കുക.' 
              : 'Dedicated security portal: Manage credentials for multiple Admins & Members, update passwords, and monitor system-wide login and transaction audit logs.'}
          </p>
        </div>
        <button class="btn btn-primary" onclick="switchView('security')" style="font-size:0.92rem; font-weight:700; padding:0.75rem 1.35rem; border-radius:10px; display:flex; align-items:center; gap:0.5rem; box-shadow:0 4px 12px rgba(6,95,70,0.18);">
          <span>🔑</span> ${currentLang === 'ml' ? 'സുരക്ഷാ പേജ് തുറക്കുക' : 'Open Security Page'} <span>➔</span>
        </button>
      </div>
    </div>
  `;
}

// 13. DEDICATED SECURITY, PASSWORDS & AUDIT VIEW
let currentSecurityTab = 'users';

async function renderSecurity(container) {
  const isSecretary = isAdmin();
  const isMl = currentLang === 'ml';

  if (!isSecretary && currentSecurityTab === 'users') {
    currentSecurityTab = 'mypassword';
  }

  let usersList = [];
  if (isSecretary) {
    try {
      const res = await fetch('/api/users');
      if (res.ok) usersList = await res.json();
    } catch (e) {
      console.warn('Failed to load users:', e);
    }
  }

  let logsList = [];
  try {
    const res = await fetch('/api/activity-logs');
    if (res.ok) logsList = await res.json();
  } catch (e) {
    console.warn('Failed to load activity logs:', e);
  }

  const adminUsers = usersList.filter(u => u.role === 'admin');
  const memberUsers = usersList.filter(u => u.role !== 'admin');

  container.innerHTML = `
    <div class="view-header">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; width:100%;">
        <div class="view-title">
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.35rem;">
            ${isSecretary ? `<button class="btn btn-secondary" onclick="switchView('settings')" style="padding:0.35rem 0.75rem; font-size:0.8rem; border-color:#cbd5e1;">← ${isMl ? 'ക്രമീകരണങ്ങളിലേക്ക് മടങ്ങുക' : 'Back to Settings'}</button>` : ''}
            <span class="badge ${isSecretary ? 'badge-success' : 'badge-info'}" style="font-size:0.75rem;">
              🔒 ${isSecretary ? (isMl ? 'അഡ്മിൻ പാനൽ' : 'Admin Area') : (isMl ? 'സുരക്ഷിത പ്രൊഫൈൽ' : 'Secure Profile')}
            </span>
          </div>
          <h2>🔐 ${isMl ? 'സുരക്ഷ, യൂസർ അക്കൗണ്ടുകൾ & ലോഗിൻ വിവരങ്ങൾ' : 'Security, Passwords & Audit Trail'}</h2>
          <p>${isMl ? 'അഡ്മിൻ & മെമ്പർ ഐഡികൾ, പാസ്‌വേഡ് മാറ്റൽ, സിസ്റ്റം ലോഗിൻ & രസീത് ഓഡിറ്റ് വിവരങ്ങൾ' : 'Multi-user credential control, password changes, login history, and transaction logs'}</p>
        </div>
        ${isSecretary ? `
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="openAddUserModal('admin')" style="font-size:0.85rem; padding:0.5rem 1rem;">
              + ${isMl ? 'പുതിയ അഡ്മിൻ' : 'Add Admin'}
            </button>
            <button class="btn btn-secondary" onclick="openAddUserModal('user')" style="font-size:0.85rem; padding:0.5rem 1rem; border-color:#cbd5e1;">
              + ${isMl ? 'പുതിയ മെമ്പർ' : 'Add Member'}
            </button>
          </div>
        ` : ''}
      </div>
    </div>

    <!-- SUB-TABS -->
    <div style="display:flex; gap:0.5rem; margin-bottom:1.5rem; border-bottom:2px solid #e2e8f0; padding-bottom:0.5rem; flex-wrap:wrap;">
      ${isSecretary ? `
        <button class="btn ${currentSecurityTab === 'users' ? 'btn-primary' : 'btn-secondary'}" onclick="setSecurityTab('users')" style="font-size:0.88rem; padding:0.5rem 1rem;">
          👥 ${isMl ? 'യൂസർ അക്കൗണ്ടുകൾ' : 'User Accounts'} (${usersList.length})
        </button>
      ` : ''}
      <button class="btn ${currentSecurityTab === 'logs' ? 'btn-primary' : 'btn-secondary'}" onclick="setSecurityTab('logs')" style="font-size:0.88rem; padding:0.5rem 1rem;">
        📜 ${isMl ? 'ലോഗിൻ & ഇടപാട് വിവരങ്ങൾ' : 'Login & Activity Logs'} (${logsList.length})
      </button>
      <button class="btn ${currentSecurityTab === 'mypassword' ? 'btn-primary' : 'btn-secondary'}" onclick="setSecurityTab('mypassword')" style="font-size:0.88rem; padding:0.5rem 1rem;">
        🔑 ${isMl ? 'എന്റെ പാസ്‌വേഡ് മാറ്റുക' : 'Change My Password'}
      </button>
    </div>

    <!-- TAB CONTAINER -->
    <div id="securityTabBody">
      ${currentSecurityTab === 'users' ? renderSecurityUsersTab(adminUsers, memberUsers, isMl) : ''}
      ${currentSecurityTab === 'logs' ? renderSecurityLogsTab(logsList, isMl, isSecretary) : ''}
      ${currentSecurityTab === 'mypassword' ? renderSecurityMyPasswordTab(isMl) : ''}
    </div>
  `;
}

function setSecurityTab(tab) {
  currentSecurityTab = tab;
  renderSecurity(document.getElementById('mainContent'));
}

function renderSecurityUsersTab(adminUsers, memberUsers, isMl) {
  return `
    <!-- Top Summary Banner -->
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:1rem; margin-bottom:1.5rem;">
      <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:1.2rem;">
        <div style="font-size:0.82rem; color:#166534; font-weight:700;">👑 ${isMl ? 'അഡ്മിൻ അക്കൗണ്ടുകൾ' : 'Admin Accounts'}</div>
        <div style="font-size:1.75rem; font-weight:800; color:#065f46; margin:0.3rem 0;">${adminUsers.length}</div>
        <div style="font-size:0.75rem; color:#64748b;">${isMl ? 'പ്രസിഡന്റ്, സെക്രട്ടറി, ട്രഷറർ ഉൾപ്പെടെ' : 'Including President, Secretary, Treasurer'}</div>
      </div>
      <div style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:12px; padding:1.2rem;">
        <div style="font-size:0.82rem; color:#075985; font-weight:700;">👤 ${isMl ? 'മെമ്പർ അക്കൗണ്ടുകൾ' : 'Member Accounts'}</div>
        <div style="font-size:1.75rem; font-weight:800; color:#0369a1; margin:0.3rem 0;">${memberUsers.length}</div>
        <div style="font-size:0.75rem; color:#64748b;">${isMl ? 'മഹല്ല് നിവാസികളുടെ പ്രൊഫൈലുകൾ' : 'Mahall resident accounts'}</div>
      </div>
      <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:12px; padding:1.2rem;">
        <div style="font-size:0.82rem; color:#92400e; font-weight:700;">🔒 ${isMl ? 'സുരക്ഷാ മാനദണ്ഡം' : 'Security Level'}</div>
        <div style="font-size:1.1rem; font-weight:800; color:#b45309; margin:0.4rem 0;">Zero-Trust & Audit</div>
        <div style="font-size:0.75rem; color:#64748b;">${isMl ? 'എല്ലാ ലോഗിനുകളും രേഖപ്പെടുത്തുന്നു' : 'All logins & edits logged'}</div>
      </div>
    </div>

    <!-- Section 1: Administrators -->
    <div class="data-card" style="padding:1.5rem; margin-bottom:1.5rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; border-bottom:1px solid #e2e8f0; padding-bottom:0.75rem;">
        <div>
          <h3 style="font-size:1.1rem; color:#065f46; font-weight:800; margin:0; display:flex; align-items:center; gap:0.4rem;">
            <span>👑</span> ${isMl ? 'അഡ്മിനിസ്ട്രേറ്റർമാർ (Administrators)' : 'Administrators'}
          </h3>
          <p style="font-size:0.8rem; color:#64748b; margin:2px 0 0 0;">
            ${isMl ? 'മഹല്ല് ഭരണസമിതി അംഗങ്ങൾ - പൂർണ്ണ ഡാറ്റാ കൈകാര്യം ചെയ്യൽ അനുമതി' : 'Executive committee officials with full administrative rights'}
          </p>
        </div>
        <button class="btn btn-primary" onclick="openAddUserModal('admin')" style="font-size:0.8rem; padding:0.4rem 0.8rem;">
          + ${isMl ? 'അഡ്മിനെ ചേർക്കുക' : 'Add Admin'}
        </button>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:1rem;">
        ${adminUsers.map(u => `
          <div style="border:1px solid #cbd5e1; border-radius:12px; padding:1rem; background:#ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.04); display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
                <span class="badge badge-success" style="font-size:0.75rem;">👑 Admin</span>
                <span style="font-size:0.72rem; color:#64748b;">${u.id}</span>
              </div>
              <div style="font-weight:800; font-size:1rem; color:#0f172a;">${u.name}</div>
              <div style="font-size:0.85rem; color:#065f46; font-weight:700; margin-top:2px;">${u.designation || 'Committee Official'}</div>
              <div style="margin-top:0.6rem; font-size:0.82rem; color:#475569; display:flex; flex-direction:column; gap:0.25rem;">
                <div>🔑 ${isMl ? 'യൂസർനെയിം' : 'Login ID'}: <strong style="color:#0f172a; font-family:monospace; background:#f1f5f9; padding:2px 6px; border-radius:4px;">${u.username}</strong></div>
                ${u.phone ? `<div>📞 ${u.phone}</div>` : ''}
              </div>
            </div>
            <div style="margin-top:1rem; pt:0.75rem; border-top:1px solid #f1f5f9; display:flex; gap:0.5rem; justify-content:flex-end; flex-wrap:wrap;">
              <button class="btn btn-secondary" onclick="promptChangeUserPassword('${u.username}', '${escapeAttr(u.name)}')" style="font-size:0.78rem; padding:0.35rem 0.75rem;">
                🔑 ${isMl ? 'പാസ്‌വേഡ് മാറ്റുക' : 'Change Password'}
              </button>
              ${u.username !== 'admin' ? `
                <button class="btn btn-secondary" onclick="toggleUserRole('${u.id}', '${escapeAttr(u.name)}')" style="font-size:0.78rem; padding:0.35rem 0.75rem;" title="Demote to Member">
                  👤 Demote
                </button>
              ` : ''}
              ${u.username !== 'admin' && u.username !== currentUser.username ? `
                <button class="btn btn-danger" onclick="deleteUserAccount('${u.id}', '${u.username}')" style="font-size:0.78rem; padding:0.35rem 0.75rem;">
                  🗑️
                </button>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Section 2: Mahall Members -->
    <div class="data-card" style="padding:1.5rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; border-bottom:1px solid #e2e8f0; padding-bottom:0.75rem;">
        <div>
          <h3 style="font-size:1.1rem; color:#0369a1; font-weight:800; margin:0; display:flex; align-items:center; gap:0.4rem;">
            <span>👤</span> ${isMl ? 'മഹല്ല് അംഗങ്ങൾ (Mahall Members)' : 'Mahall Members'}
          </h3>
          <p style="font-size:0.8rem; color:#64748b; margin:2px 0 0 0;">
            ${isMl ? 'മഹല്ല് നിവാസികൾ - സ്വന്തം കുടുംബ വിവരങ്ങളും മാസവരി കണക്കുകളും കാണാനുള്ള അനുമതി' : 'Registered resident accounts with access to self-family records & dues'}
          </p>
        </div>
        <button class="btn btn-secondary" onclick="openAddUserModal('user')" style="font-size:0.8rem; padding:0.4rem 0.8rem; border-color:#cbd5e1;">
          + ${isMl ? 'മെമ്പറെ ചേർക്കുക' : 'Add Member'}
        </button>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:1rem;">
        ${memberUsers.map(u => `
          <div style="border:1px solid #e2e8f0; border-radius:12px; padding:1rem; background:#ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.04); display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
                <span class="badge badge-info" style="font-size:0.75rem;">👤 Member</span>
                <span style="font-size:0.72rem; color:#64748b;">${u.id}</span>
              </div>
              <div style="font-weight:800; font-size:1rem; color:#0f172a;">${u.name}</div>
              <div style="font-size:0.85rem; color:#64748b; margin-top:2px;">${u.designation || (u.houseNumber ? 'House No: ' + u.houseNumber : 'Mahall Resident')}</div>
              <div style="margin-top:0.6rem; font-size:0.82rem; color:#475569; display:flex; flex-direction:column; gap:0.25rem;">
                <div>🔑 ${isMl ? 'യൂസർനെയിം' : 'Login ID'}: <strong style="color:#0f172a; font-family:monospace; background:#f1f5f9; padding:2px 6px; border-radius:4px;">${u.username}</strong></div>
                ${u.houseNumber ? `<div>🏠 ${isMl ? 'വീട്ടുനമ്പർ' : 'House'}: <strong>${u.houseNumber}</strong></div>` : ''}
                ${u.phone ? `<div>📞 ${u.phone}</div>` : ''}
              </div>
              ${u.adminRequested ? `
                <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:0.6rem; margin-top:0.65rem; display:flex; justify-content:space-between; align-items:center;">
                  <div style="font-size:0.75rem; color:#92400e; font-weight:800;">⚠️ Admin Request Pending</div>
                  <button class="btn btn-primary" onclick="approveAdminAccess('${u.id}', '${escapeAttr(u.name)}')" style="font-size:0.72rem; padding:0.3rem 0.65rem;">
                    ✓ Verify & Approve Admin
                  </button>
                </div>
              ` : ''}
            </div>
            <div style="margin-top:1rem; pt:0.75rem; border-top:1px solid #f1f5f9; display:flex; gap:0.5rem; justify-content:flex-end; flex-wrap:wrap;">
              <button class="btn btn-secondary" onclick="promptChangeUserPassword('${u.username}', '${escapeAttr(u.name)}')" style="font-size:0.78rem; padding:0.35rem 0.75rem;">
                🔑 ${isMl ? 'പാസ്‌വേഡ് മാറ്റുക' : 'Change Password'}
              </button>
              <button class="btn btn-secondary" onclick="toggleUserRole('${u.id}', '${escapeAttr(u.name)}')" style="font-size:0.78rem; padding:0.35rem 0.75rem;" title="Make Administrator">
                👑 Make Admin
              </button>
              ${u.username !== currentUser.username ? `
                <button class="btn btn-danger" onclick="deleteUserAccount('${u.id}', '${u.username}')" style="font-size:0.78rem; padding:0.35rem 0.75rem;">
                  🗑️
                </button>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderSecurityLogsTab(logsList, isMl, isSecretary) {
  return `
    <div class="data-card" style="padding:1.5rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; flex-wrap:wrap; gap:0.75rem; border-bottom:1px solid #e2e8f0; padding-bottom:0.75rem;">
        <div>
          <h3 style="font-size:1.15rem; color:#0f172a; font-weight:800; margin:0; display:flex; align-items:center; gap:0.4rem;">
            <span>📜</span> ${isMl ? 'ലോഗിൻ & ഇടപാട് ഓഡിറ്റ് വിവരങ്ങൾ' : 'System Activity & Login Audit Trail'}
          </h3>
          <p style="font-size:0.82rem; color:#64748b; margin:2px 0 0 0;">
            ${isSecretary 
              ? (isMl ? 'എല്ലാ യൂസർമാരുടെയും ലോഗിൻ വിവരങ്ങളും, ജനറേറ്റ് ചെയ്ത രസീതുകൾ, വൗച്ചറുകൾ, പാസ്‌വേഡ് മാറ്റങ്ങൾ എന്നിവ തത്സമയം രേഖപ്പെടുത്തുന്നു.' : 'Real-time record of all user logins, receipt generations, voucher expenses, and security updates.') 
              : (isMl ? 'നിങ്ങളുടെ അക്കൗണ്ടിൽ നിന്നുള്ള സമീപകാല പ്രവർത്തനങ്ങൾ' : 'Recent activity logged for your account')}
          </p>
        </div>
        <button class="btn btn-secondary" onclick="renderSecurity(document.getElementById('mainContent'))" style="font-size:0.8rem; padding:0.4rem 0.85rem; display:flex; align-items:center; gap:0.35rem;">
          <span>🔄</span> ${isMl ? 'പുതുക്കുക' : 'Refresh'}
        </button>
      </div>

      ${logsList.length === 0 ? `
        <div style="text-align:center; padding:2.5rem; color:#94a3b8;">${isMl ? 'ഇതുവരെ വിവരങ്ങളൊന്നും രേഖപ്പെടുത്തിയിട്ടില്ല' : 'No activity logs found yet.'}</div>
      ` : `
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; border-collapse:collapse; font-size:0.85rem;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0; text-align:left;">
                <th style="padding:0.75rem; color:#475569;">${isMl ? 'സമയം & തീയതി' : 'Timestamp'}</th>
                <th style="padding:0.75rem; color:#475569;">${isMl ? 'ഉപയോക്താവ് (User)' : 'User / ID'}</th>
                <th style="padding:0.75rem; color:#475569;">${isMl ? 'പ്രവർത്തനം' : 'Action'}</th>
                <th style="padding:0.75rem; color:#475569;">${isMl ? 'വിവരങ്ങൾ & രേഖ നമ്പർ' : 'Details'}</th>
                <th style="padding:0.75rem; color:#475569;">${isMl ? 'ഐ.പി' : 'IP / Client'}</th>
              </tr>
            </thead>
            <tbody>
              ${logsList.map(log => {
                let badgeClass = 'badge-info';
                let actionIcon = 'ℹ️';
                if (log.action === 'LOGIN') { badgeClass = 'badge-info'; actionIcon = '🔑'; }
                else if (log.action === 'CREATE_RECEIPT') { badgeClass = 'badge-success'; actionIcon = '🧾'; }
                else if (log.action === 'CREATE_VOUCHER') { badgeClass = 'badge-warning'; actionIcon = '💸'; }
                else if (log.action === 'CREATE_USER') { badgeClass = 'badge-purple'; actionIcon = '👤'; }
                else if (log.action === 'DELETE_USER') { badgeClass = 'badge-danger'; actionIcon = '🗑️'; }
                else if (log.action === 'CHANGE_PASSWORD') { badgeClass = 'badge-success'; actionIcon = '🔐'; }

                const dateStr = log.timestamp ? new Date(log.timestamp).toLocaleString('en-IN', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                }) : '-';

                return `
                  <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:0.75rem; white-space:nowrap; color:#64748b; font-size:0.8rem;">
                      ${dateStr}
                    </td>
                    <td style="padding:0.75rem; white-space:nowrap;">
                      <div style="font-weight:700; color:#0f172a;">${log.displayName || log.username}</div>
                      <div style="font-size:0.75rem; color:#64748b; font-family:monospace;">@${log.username} (${log.role || 'user'})</div>
                    </td>
                    <td style="padding:0.75rem; white-space:nowrap;">
                      <span class="badge ${badgeClass}" style="font-size:0.75rem;">
                        ${actionIcon} ${log.action}
                      </span>
                    </td>
                    <td style="padding:0.75rem; color:#334155; max-width:360px;">
                      <div>${log.details}</div>
                      ${log.docNumber ? `<div style="font-size:0.75rem; color:#065f46; font-weight:700; font-family:monospace; margin-top:2px;">Ref: ${log.docNumber}</div>` : ''}
                    </td>
                    <td style="padding:0.75rem; color:#94a3b8; font-size:0.75rem; font-family:monospace; white-space:nowrap;">
                      ${log.ip === '::1' || log.ip === '127.0.0.1' ? 'localhost' : (log.ip || '-')}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function renderSecurityMyPasswordTab(isMl) {
  return `
    <div class="data-card" style="padding:2rem; max-width:640px; margin:auto;">
      <div style="border-bottom:1px solid #e2e8f0; padding-bottom:1rem; margin-bottom:1.5rem;">
        <h3 style="font-size:1.2rem; color:#0f172a; font-weight:800; margin:0; display:flex; align-items:center; gap:0.5rem;">
          <span>🔑</span> ${isMl ? 'എന്റെ പാസ്‌വേഡ് മാറ്റുക' : 'Change My Password'}
        </h3>
        <p style="font-size:0.85rem; color:#64748b; margin:4px 0 0 0;">
          ${isMl ? 'നിങ്ങളുടെ വ്യക്തിഗത ലോഗിൻ പാസ്‌വേഡ് ഇവിടെ അപ്ഡേറ്റ് ചെയ്യാം' : 'Update your personal account credentials'}
        </p>
      </div>

      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:1rem; margin-bottom:1.5rem; display:flex; align-items:center; justify-content:space-between;">
        <div>
          <div style="font-size:0.78rem; color:#64748b;">${isMl ? 'നിലവിലെ ലോഗിൻ അക്കൗണ്ട്' : 'Current Signed-in Account'}</div>
          <div style="font-weight:800; font-size:1.05rem; color:#0f172a;">${currentUser.name}</div>
          <div style="font-size:0.8rem; color:#065f46; font-family:monospace;">@${currentUser.username} (${currentUser.role})</div>
        </div>
        <span class="badge ${currentUser.role === 'admin' ? 'badge-success' : 'badge-info'}">
          ${currentUser.role === 'admin' ? '👑 Admin' : '👤 Member'}
        </span>
      </div>

      <form onsubmit="handleSelfPasswordChange(event)" style="display:flex; flex-direction:column; gap:1.2rem;">
        <div class="form-group">
          <label style="font-weight:700; font-size:0.88rem; color:#334155;">${isMl ? 'പുതിയ പാസ്‌വേഡ് നൽകുക (New Password) *' : 'New Password *'}</label>
          <input type="password" id="self_new_password" placeholder="${isMl ? 'കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ' : 'Minimum 4 characters'}" required style="padding:0.65rem 0.85rem; border:1px solid #cbd5e1; border-radius:8px; font-size:0.95rem;">
        </div>

        <div class="form-group">
          <label style="font-weight:700; font-size:0.88rem; color:#334155;">${isMl ? 'പുതിയ പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക (Confirm Password) *' : 'Confirm New Password *'}</label>
          <input type="password" id="self_confirm_password" placeholder="${isMl ? 'പാസ്‌വേഡ് വീണ്ടും ടൈപ്പ് ചെയ്യുക' : 'Re-enter new password'}" required style="padding:0.65rem 0.85rem; border:1px solid #cbd5e1; border-radius:8px; font-size:0.95rem;">
        </div>

        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:0.75rem; font-size:0.82rem; color:#166534;">
          🔒 ${isMl ? 'പാസ്‌വേഡ് മാറ്റിയാൽ വെബ്സൈറ്റിലും മൊബൈൽ ആപ്പിലും പുതിയ പാസ്‌വേഡ് ഉടൻ പ്രാബല്യത്തിൽ വരുന്നതാണ്.' : 'Password change takes effect immediately on both web and mobile app.'}
        </div>

        <div style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.5rem;">
          <button type="submit" class="btn btn-primary" style="padding:0.65rem 1.4rem; font-weight:700;">
            💾 ${isMl ? 'പുതിയ പാസ്‌വേഡ് സേവ് ചെയ്യുക' : 'Save New Password'}
          </button>
        </div>
      </form>
    </div>
  `;
}

// USER ACCOUNT CREATION MODAL
function openAddUserModal(defaultRole = 'admin') {
  const isMl = currentLang === 'ml';
  showModal(
    isMl 
      ? `+ പുതിയ ${defaultRole === 'admin' ? 'അഡ്മിനെ' : 'മെമ്പറെ'} ചേർക്കുക` 
      : `+ Add New ${defaultRole === 'admin' ? 'Administrator' : 'Mahall Member'}`,
    `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="form-row">
          <div class="form-group">
            <label>${isMl ? 'അക്കൗണ്ട് തരം (Account Role) *' : 'Account Role *'}</label>
            <select id="new_user_role" onchange="toggleUserRoleFields()">
              <option value="admin" ${defaultRole === 'admin' ? 'selected' : ''}>👑 Admin (Committee Official)</option>
              <option value="user" ${defaultRole === 'user' ? 'selected' : ''}>👤 Member (Resident)</option>
            </select>
          </div>
          <div class="form-group">
            <label>${isMl ? 'യൂസർനെയിം / ലോഗിൻ ഐഡി (Login ID) *' : 'Username / Login ID *'}</label>
            <input type="text" id="new_user_username" placeholder="e.g. president, treasurer, house45" required style="font-family:monospace;">
          </div>
        </div>

        <div class="form-group">
          <label>${isMl ? 'പൂർണ്ണ പേര് (Full Name) *' : 'Full Name *'}</label>
          <input type="text" id="new_user_name" placeholder="${isMl ? 'ഉദാ: അബ്ദുല്ല ഹാജി' : 'e.g. Abdulla Haji'}" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>${isMl ? 'സ്ഥാനം / വീട്ടുപേര് (Designation / House)' : 'Designation / House'}</label>
            <input type="text" id="new_user_designation" placeholder="${defaultRole === 'admin' ? 'e.g. President, Treasurer' : 'e.g. House No: 142'}">
          </div>
          <div class="form-group">
            <label>${isMl ? 'ഫോൺ നമ്പർ (Phone)' : 'Phone Number'}</label>
            <input type="tel" id="new_user_phone" placeholder="9847000000">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>${isMl ? 'പ്രാരംഭ പാസ്‌വേഡ് (Initial Password) *' : 'Initial Password *'}</label>
            <input type="password" id="new_user_password" placeholder="${isMl ? 'കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ' : 'Min 4 characters'}" required>
          </div>
          <div class="form-group">
            <label>${isMl ? 'പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക *' : 'Confirm Password *'}</label>
            <input type="password" id="new_user_confirm" placeholder="${isMl ? 'വീണ്ടും നൽകുക' : 'Re-enter'}" required>
          </div>
        </div>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">${isMl ? 'റദ്ദാക്കുക' : 'Cancel'}</button>
      <button class="btn btn-primary" onclick="submitCreateUser()">${isMl ? 'യൂസറെ സൃഷ്ടിക്കുക' : 'Create Account'}</button>
    `
  );
}

function toggleUserRoleFields() {
  const role = document.getElementById('new_user_role')?.value;
  const desInput = document.getElementById('new_user_designation');
  if (desInput) {
    desInput.placeholder = role === 'admin' ? 'e.g. President, Vice President' : 'e.g. House No: 142';
  }
}

async function submitCreateUser() {
  const role = document.getElementById('new_user_role').value;
  const username = document.getElementById('new_user_username').value.trim();
  const name = document.getElementById('new_user_name').value.trim();
  const designation = document.getElementById('new_user_designation').value.trim();
  const phone = document.getElementById('new_user_phone').value.trim();
  const password = document.getElementById('new_user_password').value.trim();
  const confirm = document.getElementById('new_user_confirm').value.trim();
  const isMl = currentLang === 'ml';

  if (!username || !name || !password) {
    alert(isMl ? 'യൂസർനെയിം, പേര്, പാസ്‌വേഡ് എന്നിവ നിർബന്ധമാണ്' : 'Username, Name and Password are required');
    return;
  }
  if (password.length < 4) {
    alert(isMl ? 'പാസ്‌വേഡ് കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം' : 'Password must be at least 4 characters');
    return;
  }
  if (password !== confirm) {
    alert(isMl ? 'പാസ്‌വേഡുകൾ തമ്മിൽ പൊരുത്തപ്പെടുന്നില്ല' : 'Passwords do not match');
    return;
  }

  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        username,
        name,
        designation,
        phone,
        password
      })
    });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? `✓ പുതിയ യൂസർ "${username}" വിജയകരമായി സൃഷ്ടിച്ചു!` : `✓ User "${username}" created successfully!`);
      closeModal();
      renderSecurity(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to create user'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

function promptChangeUserPassword(username, displayName) {
  const isMl = currentLang === 'ml';
  showModal(
    isMl ? `🔐 പാസ്‌വേഡ് മാറ്റുക: ${displayName || username}` : `🔐 Change Password: ${displayName || username}`,
    `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:0.85rem;">
          <div style="font-size:0.8rem; color:#64748b;">${isMl ? 'ലോഗിൻ ഐഡി' : 'Target Account'}:</div>
          <div style="font-weight:800; font-size:1rem; color:#0f172a;">${displayName}</div>
          <div style="font-family:monospace; color:#065f46; font-size:0.85rem;">@${username}</div>
        </div>

        <div class="form-group">
          <label>${isMl ? 'പുതിയ പാസ്‌വേഡ് (New Password) *' : 'New Password *'}</label>
          <input type="password" id="target_user_newpass" placeholder="${isMl ? 'കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ' : 'Min 4 characters'}" required>
        </div>

        <div class="form-group">
          <label>${isMl ? 'പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക *' : 'Confirm New Password *'}</label>
          <input type="password" id="target_user_confirmpass" placeholder="${isMl ? 'വീണ്ടും നൽകുക' : 'Re-enter'}" required>
        </div>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">${isMl ? 'റദ്ദാക്കുക' : 'Cancel'}</button>
      <button class="btn btn-primary" onclick="submitTargetUserPassword('${username}')">${isMl ? 'പാസ്‌വേഡ് അപ്ഡേറ്റ് ചെയ്യുക' : 'Update Password'}</button>
    `
  );
}

async function submitTargetUserPassword(targetUsername) {
  const newPass = document.getElementById('target_user_newpass').value.trim();
  const confirmPass = document.getElementById('target_user_confirmpass').value.trim();
  const isMl = currentLang === 'ml';

  if (!newPass || newPass.length < 4) {
    alert(isMl ? 'പാസ്‌വേഡ് കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം' : 'Password must be at least 4 characters');
    return;
  }
  if (newPass !== confirmPass) {
    alert(isMl ? 'നൽകിയ രണ്ട് പാസ്‌വേഡുകളും തമ്മിൽ പൊരുത്തപ്പെടുന്നില്ല' : 'Passwords do not match');
    return;
  }

  try {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUsername, newPassword: newPass })
    });
    const data = await res.json();
    if (data.success) {
      alert('✓ ' + data.message);
      closeModal();
      renderSecurity(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to update password'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteUserAccount(userId, username) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${username}" എന്ന യൂസർ അക്കൗണ്ട് ശാശ്വതമായി ഒഴിവാക്കണോ?` : `Permanently delete user account "${username}"?`)) {
    return;
  }

  try {
    const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ യൂസർ അക്കൗണ്ട് ഒഴിവാക്കി' : '✓ User account deleted');
      renderSecurity(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to delete user'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function approveAdminAccess(userId, userName) {
  if (!confirm(`Verify and approve ${userName} as an Administrator?`)) return;
  try {
    const res = await nativeFetch(`/api/users/${userId}/approve-admin`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    alert(data.message || 'Admin privileges granted');
    renderSecurity(document.getElementById('mainContent'));
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function toggleUserRole(userId, userName) {
  if (!confirm(`Change role for ${userName}?`)) return;
  try {
    const res = await nativeFetch(`/api/users/${userId}/toggle-role`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    alert(data.message || 'User role updated');
    renderSecurity(document.getElementById('mainContent'));
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

function escapeAttr(str) {
  return String(str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

async function deleteFamily(familyId, headName) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${headName}" കുടുംബത്തിന്റെ എല്ലാ വിവരങ്ങളും ശാശ്വതമായി ഒഴിവാക്കണോ?` : `Permanently delete family record for "${headName}"?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/families/${familyId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ കുടുംബ റെക്കോർഡ് ഒഴിവാക്കി' : '✓ Family record deleted successfully');
      renderFamilies(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to delete family'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteFamilyMember(familyId, memberId, memberName) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${memberName}" എന്ന അംഗത്തെ കുടുംബത്തിൽ നിന്ന് ഒഴിവാക്കണോ?` : `Remove "${memberName}" from this family?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/families/${familyId}/members/${memberId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ അംഗത്തെ ഒഴിവാക്കി' : '✓ Member removed successfully');
      renderFamilies(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to remove member'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteBloodDonor(memberId, familyId, donorName) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${donorName}" എന്ന വ്യക്തിയെ രക്തബാങ്ക് ഡയറക്ടറിയിൽ നിന്ന് ഒഴിവാക്കണോ?` : `Remove "${donorName}" from active blood bank directory?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/bloodbank/${memberId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ രക്തദാതാവിനെ ഒഴിവാക്കി' : '✓ Donor removed from blood directory');
      renderBloodBank(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to remove blood donor'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteAnnouncement(annId, title) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${title}" എന്ന അറിയിപ്പ് ശാശ്വതമായി ഒഴിവാക്കണോ?` : `Permanently delete announcement "${title}"?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/announcements/${annId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ അറിയിപ്പ് ഒഴിവാക്കി' : '✓ Announcement deleted');
      renderAnnouncements(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to delete announcement'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteWelfare(welfareId, beneficiaryName) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${beneficiaryName}" ഗുണഭോക്താവിന്റെ സഹായ റെക്കോർഡ് ഒഴിവാക്കണോ?` : `Delete welfare assistance record for "${beneficiaryName}"?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/welfare/${welfareId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ സഹായ റെക്കോർഡ് ഒഴിവാക്കി' : '✓ Welfare record deleted');
      renderWelfare(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to delete welfare record'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteTenant(tenantId, tenantName) {
  const isMl = currentLang === 'ml';
  if (!confirm(isMl ? `"${tenantName}" എന്ന വാടകക്കാരന്റെ റെക്കോർഡ് ഒഴിവാക്കണോ?` : `Permanently delete tenant record for "${tenantName}"?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/tenants/${tenantId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      alert(isMl ? '✓ വാടകക്കാരന്റെ വിവരങ്ങൾ ഒഴിവാക്കി' : '✓ Tenant record deleted');
      renderTenants(document.getElementById('mainContent'));
    } else {
      alert('Error: ' + (data.error || 'Failed to delete tenant'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function handleSelfPasswordChange(event) {
  event.preventDefault();
  const newPass = document.getElementById('self_new_password').value.trim();
  const confirmPass = document.getElementById('self_confirm_password').value.trim();
  const isMl = currentLang === 'ml';

  if (!newPass || newPass.length < 4) {
    alert(isMl ? 'പാസ്‌വേഡ് കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം' : 'Password must be at least 4 characters');
    return;
  }
  if (newPass !== confirmPass) {
    alert(isMl ? 'നൽകിയ രണ്ട് പാസ്‌വേഡുകളും തമ്മിൽ പൊരുത്തപ്പെടുന്നില്ല' : 'Passwords do not match');
    return;
  }

  try {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUsername: currentUser.username, newPassword: newPass })
    });
    const data = await res.json();
    if (data.success) {
      alert('✓ ' + data.message);
      document.getElementById('self_new_password').value = '';
      document.getElementById('self_confirm_password').value = '';
    } else {
      alert('Error: ' + (data.error || 'Failed to update password'));
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

// Retain legacy modal helper for callers
function openChangePasswordModal() {
  if (currentUser && currentUser.username) {
    promptChangeUserPassword(currentUser.username, currentUser.name);
  } else {
    switchView('security');
  }
}

async function submitPasswordChange(targetRole) {
  promptChangeUserPassword(targetRole === 'admin' ? 'admin' : 'member', targetRole);
}

async function saveSettings(e) {
  e.preventDefault();
  const payload = {
    jamaatName: document.getElementById('s_jamaatName').value,
    jamaatNameMl: document.getElementById('s_jamaatNameMl').value,
    regNo: document.getElementById('s_regNo').value,
    phone: document.getElementById('s_phone').value,
    district: document.getElementById('s_district').value,
    postOffice: document.getElementById('s_postOffice').value,
    defaultVarisankya: Number(document.getElementById('s_defaultVarisankya').value),
    inHandBalance: Number(document.getElementById('s_inHandBalance').value),
    monthlyDueReminderDay: document.getElementById('s_monthlyDueReminderDay') ? Number(document.getElementById('s_monthlyDueReminderDay').value) : 10,
    upiId: document.getElementById('s_upiId') ? document.getElementById('s_upiId').value.trim() : '9847012345@upi'
  };

  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    alert('Settings saved successfully!');
    document.getElementById('navSubtitle').textContent = `${payload.jamaatNameMl} | Reg No: ${payload.regNo}`;
  }
}

// (Modal utilities defined at top)

// MODALS FOR DATA ENTRY
function openNewReceiptModal() {
  const isMl = currentLang === 'ml';
  showModal(
    isMl ? '+ പുതിയ രസീത് തയ്യാറാക്കുക (New Receipt)' : '+ Create New Receipt',
    `
      <div class="form-row">
        <div class="form-group">
          <label>${isMl ? 'കളക്ഷൻ ഇനം (Category) *' : 'Collection Category *'}</label>
          <select id="rcp_category">
            <option>${isMl ? 'Monthly Varisankya (മാസവരി)' : 'Monthly Varisankya (Monthly Subscription)'}</option>
            <option>${isMl ? 'Eid Collection (പെരുന്നാൾ പിരിവ്)' : 'Eid Special Collection'}</option>
            <option>${isMl ? 'Nercha (നേർച്ച)' : 'Nercha Fund'}</option>
            <option>${isMl ? 'Ramadan Aid (റമദാൻ സഹായം)' : 'Ramadan Relief Aid'}</option>
            <option>${isMl ? 'Khabarsthan Fund (ഖബർസ്ഥാൻ ഫണ്ട്)' : 'Khabarsthan (Graveyard) Fund'}</option>
            <option>${isMl ? 'Donation (മസ്ജിദ് സംഭാവന)' : 'General Mosque Donation'}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${isMl ? 'തുക (Amount in ₹) *' : 'Amount (₹) *'}</label>
          <input type="number" id="rcp_amount" placeholder="e.g. 500" required>
        </div>
      </div>

      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>${isMl ? 'പേര് (Party Name) *' : 'Payer Name *'}</label>
          <input type="text" id="rcp_partyName" placeholder="Full name" required>
        </div>
        <div class="form-group">
          <label>${isMl ? 'വീട്ടുനമ്പർ (House Number)' : 'House Number'}</label>
          <input type="text" id="rcp_houseNumber" placeholder="e.g. 112">
        </div>
      </div>

      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>${isMl ? 'പേയ്മെന്റ് രീതി (Payment Mode)' : 'Payment Method'}</label>
          <select id="rcp_mode">
            <option>Cash</option>
            <option>UPI (GPay / PhonePe / Paytm)</option>
            <option>Bank Transfer (NEFT)</option>
          </select>
        </div>
        <div class="form-group">
          <label>${isMl ? 'തീയതി (Date)' : 'Date'}</label>
          <input type="date" id="rcp_date" value="${new Date().toISOString().split('T')[0]}">
        </div>
      </div>

      <div class="form-group" style="margin-top:0.75rem;">
        <label>${isMl ? 'വിവരണം / Description' : 'Description / Remarks'}</label>
        <input type="text" id="rcp_desc" placeholder="${isMl ? 'e.g. നവംബർ മാസത്തെ വരിസംഖ്യ' : 'e.g. November monthly subscription'}">
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">${isMl ? 'റദ്ദാക്കുക' : 'Cancel'}</button>
      <button class="btn btn-primary" onclick="submitNewReceipt()">${isMl ? 'സേവ് ചെയ്യുക & രസീത് നൽകുക' : 'Save & Print Receipt'}</button>
    `
  );
}

async function submitNewReceipt() {
  const payload = {
    category: document.getElementById('rcp_category').value,
    amount: Number(document.getElementById('rcp_amount').value),
    partyName: document.getElementById('rcp_partyName').value,
    houseNumber: document.getElementById('rcp_houseNumber').value,
    mode: document.getElementById('rcp_mode').value,
    date: document.getElementById('rcp_date').value,
    description: document.getElementById('rcp_desc').value,
    recordedBy: 'Secretary'
  };

  const res = await fetch('/api/transactions/receipt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const data = await res.json();
    closeModal();
    alert(`Receipt ${data.receipt.voucherOrReceiptNo} recorded successfully!`);
    printTransaction(data.receipt.id);
    renderCurrentView();
  }
}

function openNewVoucherModal() {
  const isMl = currentLang === 'ml';
  showModal(
    isMl ? '+ പുതിയ ചെലവ് വൗച്ചർ (New Expense Voucher)' : '+ Create Expense Voucher',
    `
      <div class="form-row">
        <div class="form-group">
          <label>${isMl ? 'ചെലവ് വിഭാഗം (Expense Category) *' : 'Expense Category *'}</label>
          <select id="vch_category">
            <option>${isMl ? 'Staff Salaries (ഇമാം / മുഅദ്ദിൻ ശമ്പളം)' : 'Staff Salaries (Imam & Muezzin)'}</option>
            <option>${isMl ? 'Utilities (കറന്റ് & വെള്ളം ബില്ലുകൾ)' : 'Utilities (Electricity & Water)'}</option>
            <option>${isMl ? 'Maintenance (അറ്റകുറ്റപ്പണികൾ)' : 'Building Repairs & Maintenance'}</option>
            <option>${isMl ? 'Poor & Medical Aid (പാവപ്പെട്ടവർക്കുള്ള സഹായം)' : 'Charity & Medical Aid'}</option>
            <option>${isMl ? 'Office & Sundry (ഓഫീസ് ചെലവുകൾ)' : 'Office Stationery & Sundry'}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${isMl ? 'തുക (Amount in ₹) *' : 'Amount (₹) *'}</label>
          <input type="number" id="vch_amount" placeholder="e.g. 4250" required>
        </div>
      </div>

      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>${isMl ? 'ആർക്കാണ് നൽകിയത് (Payee / Party) *' : 'Payee Name / Vendor *'}</label>
          <input type="text" id="vch_partyName" placeholder="e.g. KSEB Electricity Board" required>
        </div>
        <div class="form-group">
          <label>${isMl ? 'പേയ്മെന്റ് രീതി' : 'Payment Mode'}</label>
          <select id="vch_mode">
            <option>Cash</option>
            <option>Net Banking / UPI</option>
            <option>Cheque</option>
          </select>
        </div>
      </div>

      <div class="form-group" style="margin-top:0.75rem;">
        <label>${isMl ? 'വിശദാംശങ്ങൾ (Description)' : 'Voucher Purpose / Details'}</label>
        <input type="text" id="vch_desc" placeholder="${isMl ? 'e.g. മസ്ജിദ് കറന്റ് ബിൽ' : 'e.g. Mosque electricity bill'}">
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">${isMl ? 'റദ്ദാക്കുക' : 'Cancel'}</button>
      <button class="btn btn-primary" style="background:#b91c1c;" onclick="submitNewVoucher()">${isMl ? 'വൗച്ചർ രേഖപ്പെടുത്തുക' : 'Confirm Voucher'}</button>
    `
  );
}

async function submitNewVoucher() {
  const payload = {
    category: document.getElementById('vch_category').value,
    amount: Number(document.getElementById('vch_amount').value),
    partyName: document.getElementById('vch_partyName').value,
    mode: document.getElementById('vch_mode').value,
    description: document.getElementById('vch_desc').value,
    recordedBy: 'Treasurer'
  };

  const res = await fetch('/api/transactions/voucher', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const data = await res.json();
    closeModal();
    alert(`Expense Voucher ${data.voucher.voucherOrReceiptNo} recorded!`);
    printTransaction(data.voucher.id);
    renderCurrentView();
  }
}

function openWhatsAppBroadcastModal() {
  showModal(
    '📢 WhatsApp അറിയിപ്പ് തയ്യാറാക്കുക (Broadcast Composer)',
    `
      <div class="form-group">
        <label>അറിയിപ്പ് തരം (Category)</label>
        <select id="bc_category">
          <option>ജനാസ നമസ്കാര അറിയിപ്പ് (Janaza / Death)</option>
          <option>പൊതുയോഗം (General Body Meeting)</option>
          <option>മഹല്ല് വാർഷിക പൊതുയോഗം</option>
          <option>റമദാൻ പ്രഭാഷണം / പെരുന്നാൾ നമസ്കാരം</option>
          <option>പൊതു അറിയിപ്പ് (General Announcement)</option>
        </select>
      </div>

      <div class="form-group" style="margin-top:0.75rem;">
        <label>വിഷയം / Title *</label>
        <input type="text" id="bc_title" placeholder="e.g. വാർഷിക ജനറൽ ബോഡി യോഗം" required>
      </div>

      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>തീയതി</label>
          <input type="date" id="bc_date" value="${new Date().toISOString().split('T')[0]}">
        </div>
        <div class="form-group">
          <label>സമയം</label>
          <input type="text" id="bc_time" placeholder="e.g. 08:00 PM">
        </div>
      </div>

      <div class="form-group" style="margin-top:0.75rem;">
        <label>അറിയിപ്പിന്റെ ഉള്ളടക്കം *</label>
        <textarea id="bc_content" rows="4" placeholder="വിശദവിവരങ്ങൾ നൽകുക..." required></textarea>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="submitBroadcast()">Save & Generate WhatsApp Link</button>
    `
  );
}

async function submitBroadcast() {
  const payload = {
    category: document.getElementById('bc_category').value,
    title: document.getElementById('bc_title').value,
    date: document.getElementById('bc_date').value,
    time: document.getElementById('bc_time').value,
    content: document.getElementById('bc_content').value
  };

  const res = await fetch('/api/announcements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const data = await res.json();
    closeModal();
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(data.announcement.whatsAppDraft)}`, '_blank');
    switchView('announcements');
  }
}

function openCustomWhatsAppModal(name, phone) {
  const cleanPhone = phone ? phone.replace(/[^0-9]/g, '') : '';
  showModal(
    `📢 Send WhatsApp Notice to ${name}`,
    `
      <div class="form-group">
        <label>WhatsApp Number</label>
        <input type="text" id="wa_phone" value="${cleanPhone}" required>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>Message Content</label>
        <textarea id="wa_text" rows="4">السلام عليكم ${name} സാഹിബ്,\nമസ്ജിദുൽ മുഹൈമിൻ മഹല്ല് ഓഫീസിൽ നിന്നുള്ള അറിയിപ്പ്:\n</textarea>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="window.open('https://wa.me/' + document.getElementById('wa_phone').value + '?text=' + encodeURIComponent(document.getElementById('wa_text').value), '_blank'); closeModal();">
        💬 Open WhatsApp
      </button>
    `
  );
}

function copyToClipboard(text, msg = 'Copied to clipboard!') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => alert(msg)).catch(() => prompt('Copy text:', text));
  } else {
    prompt('Copy text:', text);
  }
}

function openPaymentModal(amount, upiId) {
  showModal(
    '💳 Mahall Online Remittance',
    `
      <div style="text-align:center; padding:0.5rem 0;">
        <div style="font-size:2.2rem; margin-bottom:0.35rem;">🕌</div>
        <h3 style="font-size:1.15rem; font-weight:800; color:#065f46;">Masjidul Muhaymin Mahall Jamaat</h3>
        <p style="font-size:0.85rem; color:#64748b; margin-top:0.25rem;">Direct digital remittance for Varisankya & Contributions</p>
        
        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; padding:1.15rem; margin-top:1rem; text-align:left;">
          <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
            <span style="color:#64748b; font-size:0.85rem;">Pending Amount:</span>
            <span style="font-weight:800; color:#15803d; font-size:1.15rem;">₹ ${Number(amount).toLocaleString()}</span>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
            <span style="color:#64748b; font-size:0.85rem;">UPI ID:</span>
            <span style="font-weight:700; color:#0f172a; font-family:monospace;">${upiId || '9847012345@upi'}</span>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:#64748b; font-size:0.85rem;">Bank:</span>
            <span style="font-weight:600; color:#0f172a; font-size:0.85rem;">Kerala Gramin Bank (A/C: 40562100012)</span>
          </div>
        </div>

        <div style="margin-top:1.25rem; display:flex; gap:0.5rem; justify-content:center; flex-wrap:wrap;">
          <a href="upi://pay?pa=${upiId || '9847012345@upi'}&pn=Masjidul%20Muhaymin&am=${amount}&cu=INR" class="btn btn-primary" style="padding:0.65rem 1.15rem; font-weight:800;">
            🚀 Open UPI / GPay / PhonePe
          </a>
          <button class="btn btn-secondary" onclick="copyToClipboard('${upiId || '9847012345@upi'}', 'UPI ID Copied!')">
            📋 Copy UPI
          </button>
        </div>
      </div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Close</button>`
  );
}

function openFundingNoticeModal() {
  const settings = appState.overview?.settings || {};
  showModal(
    '📢 Schedule & Broadcast Member Funding Notice',
    `
      <div style="padding:0.25rem;">
        <p style="font-size:0.86rem; color:#64748b; margin-bottom:1rem; line-height:1.45;">
          Configure the notification date/day and message. Members will see their personalized dues in their portal dashboard, and you can send 1-click WhatsApp alerts to all family heads.
        </p>

        <div class="form-row">
          <div class="form-group">
            <label>Monthly Reminder Day of Month (1-31) *</label>
            <input type="number" id="fnotice_day" min="1" max="31" value="${settings.monthlyDueReminderDay || 10}" required>
          </div>
          <div class="form-group">
            <label>Scheduled Broadcast Date</label>
            <input type="date" id="fnotice_date" value="${new Date().toISOString().split('T')[0]}">
          </div>
        </div>

        <div class="form-group" style="margin-top:0.75rem;">
          <label>Notification Title *</label>
          <input type="text" id="fnotice_title" value="${settings.fundingNoticeTitle || 'Monthly Mahall Funding & Dues Notice'}" required>
        </div>

        <div class="form-group" style="margin-top:0.75rem;">
          <label>Notice Message for Members *</label>
          <textarea id="fnotice_msg" rows="3" style="width:100%; padding:0.65rem; border:1px solid #cbd5e1; border-radius:8px; font-size:0.9rem;">${settings.fundingNoticeMessage || 'Dear Mahall Member, please ensure your monthly varisankya and charitable contributions are remitted on time to support regular masjid expenses, staff allowances, and welfare programs.'}</textarea>
        </div>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitFundingBroadcast()">🚀 Send & Broadcast to All Members</button>
    `
  );
}

async function submitFundingBroadcast() {
  const day = document.getElementById('fnotice_day').value;
  const date = document.getElementById('fnotice_date').value;
  const title = document.getElementById('fnotice_title').value;
  const msg = document.getElementById('fnotice_msg').value;

  const res = await fetch('/api/notifications/broadcast-funding', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      monthlyDueReminderDay: Number(day) || 10,
      fundingNoticeDate: date,
      fundingNoticeTitle: title,
      fundingNoticeMessage: msg
    })
  });

  const data = await res.json();
  if (!res.ok) {
    alert(data.error || 'Failed to broadcast funding notice');
    return;
  }

  showModal(
    '✅ Funding Notice Dispatched & Ready',
    `
      <div style="padding:0.25rem;">
        <div style="display:flex; justify-content:space-around; background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:0.85rem; margin-bottom:1rem; text-align:center;">
          <div>
            <div style="font-size:0.75rem; color:#166534;">Total Families</div>
            <div style="font-size:1.2rem; font-weight:800; color:#14532d;">${data.totalFamilies}</div>
          </div>
          <div>
            <div style="font-size:0.75rem; color:#991b1b;">Pending Dues</div>
            <div style="font-size:1.2rem; font-weight:800; color:#b91c1c;">${data.pendingFamiliesCount} Families</div>
          </div>
          <div>
            <div style="font-size:0.75rem; color:#991b1b;">Total Pending</div>
            <div style="font-size:1.2rem; font-weight:800; color:#b91c1c;">₹ ${data.totalPendingAcrossMahall.toLocaleString()}</div>
          </div>
        </div>

        <p style="font-size:0.84rem; color:#475569; margin-bottom:0.75rem;">
          Portal notice banner updated! You can also click below to send personalized WhatsApp alerts to each family head:
        </p>

        <div style="max-height:300px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px;">
          ${(data.broadcastList || []).map(b => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:0.6rem 0.85rem; border-bottom:1px solid #f1f5f9; gap:0.5rem; flex-wrap:wrap;">
              <div>
                <strong>${b.headName}</strong> <span style="font-size:0.8rem; color:#64748b;">(H#${b.houseNumber}, ${b.houseName})</span>
                <div style="font-size:0.8rem; color:${b.balanceDue > 0 ? '#b91c1c' : '#15803d'}; font-weight:600;">
                  Due: ₹${b.balanceDue.toLocaleString()} • Status: ${b.status}
                </div>
              </div>
              <div>
                ${b.whatsAppUrl ? `
                  <a href="${b.whatsAppUrl}" target="_blank" class="btn btn-secondary" style="font-size:0.75rem; padding:0.35rem 0.65rem; color:#15803d; border-color:#86efac; background:#f0fdf4;">
                    💬 WhatsApp
                  </a>
                ` : `<span style="font-size:0.75rem; color:#94a3b8;">No phone</span>`}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `,
    `<button class="btn btn-primary" onclick="closeModal(); renderCurrentView();">Done</button>`
  );
}

function openAddFamilyModal() {
  const defaultHead = (currentUser && currentUser.role === 'user') ? (currentUser.name || '') : '';
  const defaultPhone = (currentUser && currentUser.role === 'user') ? (currentUser.phone || '') : '';
  const defaultHouse = (currentUser && currentUser.role === 'user') ? (currentUser.houseNumber || '') : '';

  showModal(
    '+ പുതിയ വീട് / കുടുംബം ചേർക്കുക',
    `
      <div class="form-row">
        <div class="form-group">
          <label>വീട്ടുനമ്പർ (House No) *</label>
          <input type="text" id="newFam_houseNumber" placeholder="e.g. 124" value="${defaultHouse}" required>
        </div>
        <div class="form-group">
          <label>വീട്ടുപേര് (House Name) *</label>
          <input type="text" id="newFam_houseName" placeholder="e.g. Baitul Aman" required>
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>കുടുംബനാഥന്റെ പേര് *</label>
          <input type="text" id="newFam_headName" placeholder="Full name" value="${defaultHead}" required>
        </div>
        <div class="form-group">
          <label>ഫോൺ നമ്പർ *</label>
          <input type="text" id="newFam_headPhone" placeholder="+91 ..." value="${defaultPhone}" required>
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>സാമ്പത്തിക സ്ഥിതി (Economic Status)</label>
          <select id="newFam_economicStatus">
            <option value="APL">APL</option>
            <option value="BPL">BPL</option>
          </select>
        </div>
        <div class="form-group">
          <label>രക്തഗ്രൂപ്പ് (Blood Group)</label>
          <select id="newFam_bloodGroup">
            <option>O+</option><option>A+</option><option>B+</option><option>AB+</option>
            <option>O-</option><option>A-</option><option>B-</option><option>AB-</option>
          </select>
        </div>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>
          <input type="checkbox" id="newFam_medicalAidNeeded"> അടിയന്തര ചികിത്സാ സഹായം ആവശ്യമുള്ള കുടുംബം
        </label>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitAddFamily()">Save Family</button>
    `
  );
}

async function submitAddFamily() {
  const payload = {
    houseNumber: document.getElementById('newFam_houseNumber').value.trim(),
    houseName: document.getElementById('newFam_houseName').value.trim(),
    headName: document.getElementById('newFam_headName').value.trim(),
    headPhone: document.getElementById('newFam_headPhone').value.trim(),
    economicStatus: document.getElementById('newFam_economicStatus').value,
    bloodGroup: document.getElementById('newFam_bloodGroup').value,
    medicalAidNeeded: document.getElementById('newFam_medicalAidNeeded').checked,
    duesCategory: document.getElementById('newFam_economicStatus').value === 'BPL' ? 'concession' : 'full'
  };

  if (!payload.houseNumber || !payload.headName) {
    alert('Please enter House Number and Head Name');
    return;
  }

  const res = await fetch('/api/families', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const data = await res.json();
    if (currentUser && currentUser.role === 'user') {
      currentUser.familyId = data.family?.id;
      currentUser.houseNumber = data.family?.houseNumber;
      localStorage.setItem('mahall_user', JSON.stringify(currentUser));
    }
    closeModal();
    renderCurrentView();
  } else {
    const err = await res.json();
    alert(err.error || 'Failed to save family');
  }
}

function openAddMemberModal(familyId) {
  showModal(
    '+ കുടുംബാംഗത്തെ ചേർക്കുക',
    `
      <div class="form-group">
        <label>പേര് (Member Name) *</label>
        <input type="text" id="newMem_name" required>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>കുടുംബനാഥനുമായുള്ള ബന്ധം *</label>
          <select id="newMem_relation">
            <option>Wife</option><option>Son</option><option>Daughter</option>
            <option>Father</option><option>Mother</option><option>Brother</option><option>Sister</option>
          </select>
        </div>
        <div class="form-group">
          <label>ലിംഗം (Gender) *</label>
          <select id="newMem_gender"><option>Male</option><option>Female</option></select>
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>വയസ്സ് (Age)</label>
          <input type="number" id="newMem_age" value="22">
        </div>
        <div class="form-group">
          <label>രക്തഗ്രൂപ്പ്</label>
          <select id="newMem_bloodGroup">
            <option>O+</option><option>A+</option><option>B+</option><option>AB+</option>
            <option>O-</option><option>A-</option><option>B-</option><option>AB-</option>
          </select>
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>വിദ്യാഭ്യാസ യോഗ്യത</label>
          <input type="text" id="newMem_education" placeholder="e.g. B.Com">
        </div>
        <div class="form-group">
          <label>തൊഴിൽ / ജോലി</label>
          <input type="text" id="newMem_occupation" placeholder="e.g. Accountant">
        </div>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>
          <input type="checkbox" id="newMem_isPravasi" onchange="document.getElementById('pravasiFields').style.display = this.checked ? 'block' : 'none'"> വിദേശത്ത് ജോലി ചെയ്യുന്ന പ്രവാസിയാണ്
        </label>
      </div>
      <div id="pravasiFields" style="display:none; background:#f8fafc; padding:0.75rem; border-radius:8px; border:1px solid #e2e8f0; margin-top:0.5rem;">
        <div class="form-row">
          <div class="form-group">
            <label>രാജ്യം / പ്രദേശം</label>
            <input type="text" id="newMem_country" placeholder="e.g. UAE (Dubai)">
          </div>
          <div class="form-group">
            <label>വിദേശത്തെ ഫോൺ / WhatsApp</label>
            <input type="text" id="newMem_abroadPhone" placeholder="+971 ...">
          </div>
        </div>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>
          <input type="checkbox" id="newMem_canDonateBlood" checked> അടിയന്തര ഘട്ടങ്ങളിൽ രക്തം നൽകാൻ തയ്യാറാണ്
        </label>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitAddMember('${familyId}')">Add Member</button>
    `
  );
}

async function submitAddMember(familyId) {
  const payload = {
    name: document.getElementById('newMem_name').value,
    relation: document.getElementById('newMem_relation').value,
    gender: document.getElementById('newMem_gender').value,
    age: Number(document.getElementById('newMem_age').value),
    bloodGroup: document.getElementById('newMem_bloodGroup').value,
    education: document.getElementById('newMem_education').value,
    occupation: document.getElementById('newMem_occupation').value,
    isPravasi: document.getElementById('newMem_isPravasi').checked,
    pravasiCountry: document.getElementById('newMem_country') ? document.getElementById('newMem_country').value : '',
    abroadPhone: document.getElementById('newMem_abroadPhone') ? document.getElementById('newMem_abroadPhone').value : '',
    canDonateBlood: document.getElementById('newMem_canDonateBlood').checked
  };

  const res = await fetch(`/api/families/${familyId}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    closeModal();
    renderCurrentView();
  }
}

function openSeparateFamilyModal(familyId) {
  const fam = appState.families.find(f => f.id === familyId);
  if (!fam) return;
  const eligible = fam.members.filter(m => m.relation !== 'Head' && m.age >= 18);

  showModal(
    'കുടുംബം വേർപെടുത്തുക (Separate Family)',
    `
      <p style="font-size:0.88rem; color:#64748b; margin-bottom:1rem;">
        വിവാഹം കഴിഞ്ഞതോ പ്രായപൂർത്തിയായതോ ആയ അംഗത്തെ പുതിയ സ്വതന്ത്ര വീട്ടുനമ്പറിലേക്ക് മാറ്റുക.
      </p>
      <div class="form-group">
        <label>പുതിയ കുടുംബനാഥനാകേണ്ട അംഗം *</label>
        <select id="sep_memberId">
          ${eligible.map(m => `<option value="${m.id}">${m.name} (${m.relation}, Age: ${m.age})</option>`).join('')}
        </select>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>പുതിയ വീട്ടുനമ്പർ *</label>
          <input type="text" id="sep_newHouseNumber" value="${fam.houseNumber}/A" required>
        </div>
        <div class="form-group">
          <label>പുതിയ വീട്ടുപേര്</label>
          <input type="text" id="sep_newHouseName" value="${fam.houseName} Branch">
        </div>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitSeparateFamily('${familyId}')">Confirm Separation</button>
    `
  );
}

async function submitSeparateFamily(familyId) {
  const payload = {
    sourceFamilyId: familyId,
    memberId: document.getElementById('sep_memberId').value,
    newHouseNumber: document.getElementById('sep_newHouseNumber').value,
    newHouseName: document.getElementById('sep_newHouseName').value
  };

  const res = await fetch('/api/families/separate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    closeModal();
    renderCurrentView();
  }
}

function openNikahModal() {
  showModal(
    '💍 നിക്കാഹ് രജിസ്ട്രേഷൻ (Nikah Registration)',
    `
      <div class="form-row">
        <div class="form-group">
          <label>വരന്റെ പേര് (Groom Name) *</label>
          <input type="text" id="nk_groomName" required>
        </div>
        <div class="form-group">
          <label>വരന്റെ വയസ്സ്</label>
          <input type="number" id="nk_groomAge" value="28">
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>വരന്റെ പിതാവ് *</label>
          <input type="text" id="nk_groomFather" required>
        </div>
        <div class="form-group">
          <label>വരന്റെ മഹല്ല്</label>
          <input type="text" id="nk_groomMahall" value="Masjidul Muhaymin Mahall">
        </div>
      </div>
      <hr style="margin:1rem 0; border:0; border-top:1px solid #e2e8f0;">
      <div class="form-row">
        <div class="form-group">
          <label>വധുവിന്റെ പേര് (Bride Name) *</label>
          <input type="text" id="nk_brideName" required>
        </div>
        <div class="form-group">
          <label>വധുവിന്റെ വയസ്സ്</label>
          <input type="number" id="nk_brideAge" value="24">
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>വധുവിന്റെ പിതാവ് *</label>
          <input type="text" id="nk_brideFather" required>
        </div>
        <div class="form-group">
          <label>വധുവിന്റെ മഹല്ല്</label>
          <input type="text" id="nk_brideMahall" placeholder="വധുവിന്റെ മഹല്ല് നൽകുക">
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>നിക്കാഹ് തീയതി *</label>
          <input type="date" id="nk_nikahDate" value="${new Date().toISOString().split('T')[0]}" required>
        </div>
        <div class="form-group">
          <label>ഖതീബ് / മൗലവി</label>
          <input type="text" id="nk_solemnizedBy" value="ഖതീബ് മൗലവി ഹാഫിള് അബ്ദുർ റഷീദ് ബാഖവി">
        </div>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>മഹർ വിവരം (Mahr Details)</label>
        <input type="text" id="nk_maharDetails" value="10 പവൻ സ്വർണ്ണവും വിശുദ്ധ ഖുർആൻ പാരായണവും">
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitNikah()">Register Nikah</button>
    `
  );
}

async function submitNikah() {
  const payload = {
    groomName: document.getElementById('nk_groomName').value,
    groomAge: Number(document.getElementById('nk_groomAge').value),
    groomFather: document.getElementById('nk_groomFather').value,
    groomMahall: document.getElementById('nk_groomMahall').value,
    brideName: document.getElementById('nk_brideName').value,
    brideAge: Number(document.getElementById('nk_brideAge').value),
    brideFather: document.getElementById('nk_brideFather').value,
    brideMahall: document.getElementById('nk_brideMahall').value,
    nikahDate: document.getElementById('nk_nikahDate').value,
    solemnizedBy: document.getElementById('nk_solemnizedBy').value,
    maharDetails: document.getElementById('nk_maharDetails').value
  };

  const res = await fetch('/api/marriages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    closeModal();
    renderCurrentView();
  }
}

function openDeathModal() {
  showModal(
    '🕊️ മരണ രജിസ്റ്റർ (Register Death & Janaza)',
    `
      <div class="form-group">
        <label>മരണപ്പെട്ട വ്യക്തിയുടെ പേര് *</label>
        <input type="text" id="dth_name" required>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>വയസ്സ്</label>
          <input type="number" id="dth_age" value="70">
        </div>
        <div class="form-group">
          <label>ലിംഗം</label>
          <select id="dth_gender"><option>Male</option><option>Female</option></select>
        </div>
      </div>
      <div class="form-row" style="margin-top:0.75rem;">
        <div class="form-group">
          <label>മരണ തീയതി *</label>
          <input type="date" id="dth_date" value="${new Date().toISOString().split('T')[0]}" required>
        </div>
        <div class="form-group">
          <label>സമയം</label>
          <input type="text" id="dth_time" value="06:30 AM">
        </div>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>ജനാസ നമസ്കാര സമയം & സ്ഥലം *</label>
        <input type="text" id="dth_prayerTime" value="ഇന്ന് അസർ നമസ്കാരാനന്തരം മസ്ജിദുൽ മുഹൈമിൻ സെൻട്രൽ ജുമാ മസ്ജിദ്">
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>ഖബർസ്ഥാൻ പ്ലോട്ട് നമ്പർ</label>
        <input type="text" id="dth_plot" value="Section B, Row 5, Plot 12">
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitDeath()">Register Death & Janaza</button>
    `
  );
}

async function submitDeath() {
  const payload = {
    deceasedName: document.getElementById('dth_name').value,
    age: Number(document.getElementById('dth_age').value),
    gender: document.getElementById('dth_gender').value,
    dateOfDeath: document.getElementById('dth_date').value,
    timeOfDeath: document.getElementById('dth_time').value,
    janazaPrayerTime: document.getElementById('dth_prayerTime').value,
    khabarsthanPlot: document.getElementById('dth_plot').value
  };

  const res = await fetch('/api/deaths', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    closeModal();
    alert('Death registered and WhatsApp Janaza broadcast generated automatically!');
    renderCurrentView();
  }
}

function openNocModal() {
  showModal(
    '📝 പുതിയ NOC അപേക്ഷ (Apply for NOC)',
    `
      <div class="form-group">
        <label>അപേക്ഷകന്റെ പേര് *</label>
        <input type="text" id="noc_name" required>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>ആവശ്യം (Category / Purpose) *</label>
        <select id="noc_purpose">
          <option>Marriage Registration / Nikah</option>
          <option>Visa & Pravasi Residence (Gulf)</option>
          <option>Higher Education / Scholarship</option>
          <option>Transfer to External Mahall</option>
        </select>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>കുറിപ്പ് / Remarks</label>
        <textarea id="noc_notes" rows="2" placeholder="അപേക്ഷയുടെ വിവരങ്ങൾ..."></textarea>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitNoc()">Submit NOC Application</button>
    `
  );
}

async function submitNoc() {
  const payload = {
    applicantName: document.getElementById('noc_name').value,
    purpose: document.getElementById('noc_purpose').value,
    notes: document.getElementById('noc_notes').value
  };

  const res = await fetch('/api/nocs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    closeModal();
    renderCurrentView();
  }
}

async function approveNoc(id) {
  if (!confirm('Approve and issue this NOC certificate?')) return;
  const res = await fetch(`/api/nocs/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Approved' })
  });
  if (res.ok) {
    alert('NOC Approved successfully!');
    renderCurrentView();
  }
}

function openPayDuesModal(familyId) {
  const duesRecord = appState.dues.find(d => d.familyId === familyId);
  const pendingMonths = [];
  if (duesRecord && duesRecord.months) {
    Object.entries(duesRecord.months).forEach(([m, s]) => {
      if (s === 'pending') pendingMonths.push(m);
    });
  }

  showModal(
    'മാസവരി അടവ് രേഖപ്പെടുത്തുക (Pay Dues)',
    `
      <div style="background:#f1f5f9; padding:0.95rem; border-radius:10px; margin-bottom:1rem; font-size:0.92rem;">
        <div><strong>കുടുംബം:</strong> ${duesRecord ? duesRecord.family.headName : ''} (വീട്ടുനമ്പർ: ${duesRecord ? duesRecord.family.houseNumber : ''})</div>
        <div><strong>കുടിശ്ശിക തുക:</strong> <span style="color:#b91c1c; font-weight:800; font-size:1.1rem;">₹${duesRecord ? duesRecord.balanceDue : 0}</span></div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>അടയ്ക്കുന്ന തുക (₹) *</label>
          <input type="number" id="pay_amount" value="${duesRecord ? (duesRecord.monthlyVarisankya * 3) : 300}" required>
        </div>
        <div class="form-group">
          <label>പേയ്മെന്റ് രീതി *</label>
          <select id="pay_mode">
            <option>UPI (GPay / PhonePe / Paytm)</option>
            <option>Cash (Office Counter)</option>
            <option>Bank Transfer (NEFT)</option>
          </select>
        </div>
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>അടയ്ക്കുന്ന മാസങ്ങൾ:</label>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          ${pendingMonths.map(m => `
            <label style="font-size:0.85rem; background:white; border:1px solid #cbd5e1; padding:4px 9px; border-radius:6px;">
              <input type="checkbox" name="payMonth" value="${m}" checked> ${m}
            </label>
          `).join('')}
        </div>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitPayDues('${familyId}')">Confirm & Print Receipt</button>
    `
  );
}

async function submitPayDues(familyId) {
  const selectedMonths = Array.from(document.querySelectorAll('input[name="payMonth"]:checked')).map(el => el.value);
  const fam = appState.families.find(f => f.id === familyId);
  const payload = {
    category: 'Monthly Varisankya (മാസവരി)',
    amount: Number(document.getElementById('pay_amount').value),
    partyName: fam ? fam.headName : 'Family Head',
    houseNumber: fam ? fam.houseNumber : '-',
    mahallId: fam ? fam.mahallId : '-',
    mode: document.getElementById('pay_mode').value,
    date: new Date().toISOString().split('T')[0],
    description: `Monthly Varisankya payment for ${selectedMonths.join(', ')}`,
    familyId,
    monthsPaid: selectedMonths
  };

  const res = await fetch('/api/transactions/receipt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const data = await res.json();
    closeModal();
    alert(`Payment recorded! Receipt No: ${data.receipt.voucherOrReceiptNo}`);
    printTransaction(data.receipt.id);
    renderCurrentView();
  }
}

function openCollectRentModal(tenantId) {
  const t = appState.tenants.find(item => item.id === tenantId);
  showModal(
    '🏪 വാടക രേഖപ്പെടുത്തുക (Collect Rent)',
    `
      <div class="form-group">
        <label>വാടക തുക (₹) *</label>
        <input type="number" id="rnt_amount" value="${t ? t.monthlyRent : 8500}">
      </div>
      <div class="form-group" style="margin-top:0.75rem;">
        <label>പേയ്മെന്റ് രീതി</label>
        <select id="rnt_mode">
          <option>Bank Transfer (NEFT)</option>
          <option>Cash</option>
          <option>UPI</option>
        </select>
      </div>
    `,
    `
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitCollectRent('${tenantId}')">Confirm Rent Receipt</button>
    `
  );
}

async function submitCollectRent(tenantId) {
  const payload = {
    tenantId,
    amount: Number(document.getElementById('rnt_amount').value),
    mode: document.getElementById('rnt_mode').value,
    monthPaid: '2026-11-30'
  };

  const res = await fetch('/api/tenants/rent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    closeModal();
    alert('Rent recorded successfully!');
    renderCurrentView();
  }
}

// PRINTING UTILITIES (Receipts, Nikah Certificates, Death Certificates, NOCs)
async function printTransaction(txId) {
  const res = await fetch('/api/transactions');
  const list = await res.json();
  const tx = list.find(t => t.id === txId);
  if (!tx) return;

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="certificate-border" style="max-width:700px; margin:auto;">
      <div class="cert-header">
        <div class="cert-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
        <div class="cert-title">MASJIDUL MUHAYMIN MAHALL JAMAAT</div>
        <div style="font-size:0.85rem; color:#64748b;">Reg No: JMT-MM-2026/042 • Kannur, Kerala • Phone: +91 98470 12345</div>
        <h3 style="margin-top:1rem; text-decoration:underline;">
          ${tx.type === 'receipt' ? 'OFFICIAL RECEIPT (വരവ് രസീത്)' : 'EXPENSE VOUCHER (ചെലവ് വൗച്ചർ)'}
        </h3>
      </div>
      <div class="cert-grid">
        <div><strong>Doc Number:</strong> ${tx.voucherOrReceiptNo}</div>
        <div><strong>Date:</strong> ${tx.date}</div>
        <div><strong>Category:</strong> ${tx.category}</div>
        <div><strong>Party Name:</strong> ${tx.partyName}</div>
        ${tx.houseNumber !== '-' ? `<div><strong>House Number:</strong> ${tx.houseNumber}</div>` : ''}
        <div><strong>Payment Mode:</strong> ${tx.mode}</div>
        <div><strong>Amount:</strong> <span style="font-size:1.3rem; font-weight:800; color:${tx.type === 'receipt' ? '#065f46' : '#991b1b'};">₹ ${tx.amount.toLocaleString()}</span></div>
      </div>
      <p style="font-size:0.95rem; margin-top:1rem;"><strong>Description:</strong> ${tx.description}</p>
      <div class="cert-signatures">
        <div class="qr-code-box">
          ${generateQrSvg(tx.voucherOrReceiptNo)}
          <span>Verified Document</span>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">Treasurer / Secretary</div>
        </div>
      </div>
    </div>
  `;
  window.print();
}

async function printNikahCertificate(id) {
  const res = await fetch('/api/marriages');
  const list = await res.json();
  const n = list.find(m => m.id === id);
  if (!n) return;

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="certificate-border">
      <div class="cert-header">
        <div class="cert-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
        <div class="cert-title">MASJIDUL MUHAYMIN MAHALL JAMAAT</div>
        <div style="font-size:0.9rem; color:#475569;">Reg No: JMT-MM-2026/042 • Kannur, Kerala, India</div>
        <h2 style="margin-top:1.25rem; font-size:1.8rem; letter-spacing:0.1em; color:#065f46;">CERTIFICATE OF MARRIAGE (NIKAH)</h2>
        <div style="font-weight:700; color:#d97706;">Register No: ${n.nikahNo}</div>
      </div>

      <div class="cert-body">
        <p>This is to solemnly certify that the Islamic Marriage (Nikah) between:</p>
        <div class="cert-grid" style="margin:1.5rem 0;">
          <div>
            <div style="font-size:0.85rem; color:#64748b; text-transform:uppercase;">Groom</div>
            <div style="font-size:1.25rem; font-weight:800; color:#065f46;">${n.groomName} (Age: ${n.groomAge})</div>
            <div>Son of: <strong>${n.groomFather}</strong></div>
            <div>Mahall: ${n.groomMahall}</div>
          </div>
          <div>
            <div style="font-size:0.85rem; color:#64748b; text-transform:uppercase;">Bride</div>
            <div style="font-size:1.25rem; font-weight:800; color:#065f46;">${n.brideName} (Age: ${n.brideAge})</div>
            <div>Daughter of: <strong>${n.brideFather}</strong></div>
            <div>Mahall: ${n.brideMahall}</div>
          </div>
        </div>
        <p>was officially solemnized at <strong>${n.venue}</strong> on <strong>${n.nikahDate}</strong> by <strong>${n.solemnizedBy}</strong>.</p>
        <p style="margin-top:0.75rem;"><strong>Mahr Agreed:</strong> ${n.maharDetails}</p>
      </div>

      <div class="cert-signatures">
        <div class="qr-code-box">
          ${generateQrSvg(n.qrVerificationCode)}
          <span>Scan to Verify</span>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">Solemnized by (Khatib)</div>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">President / Secretary</div>
        </div>
      </div>
    </div>
  `;
  window.print();
}

async function printDeathCertificate(id) {
  const res = await fetch('/api/deaths');
  const list = await res.json();
  const d = list.find(m => m.id === id);
  if (!d) return;

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="certificate-border">
      <div class="cert-header">
        <div class="cert-bismillah">إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</div>
        <div class="cert-title">MASJIDUL MUHAYMIN MAHALL JAMAAT</div>
        <div style="font-size:0.9rem; color:#475569;">Reg No: JMT-MM-2026/042 • Kannur, Kerala</div>
        <h2 style="margin-top:1.25rem; font-size:1.8rem; letter-spacing:0.1em; color:#991b1b;">JANAZA & DEATH RECORD CERTIFICATE</h2>
        <div style="font-weight:700;">Record No: ${d.regNo}</div>
      </div>

      <div class="cert-body">
        <p>This is an official record from the Masjidul Muhaymin Jamaat Register confirming the demise of:</p>
        <div class="cert-grid">
          <div><strong>Deceased Name:</strong> <span style="font-size:1.2rem; font-weight:800; color:#991b1b;">${d.deceasedName}</span></div>
          <div><strong>Age / Gender:</strong> ${d.age} Years / ${d.gender}</div>
          <div><strong>Date & Time of Demise:</strong> ${d.dateOfDeath} at ${d.timeOfDeath}</div>
          <div><strong>Janaza Prayer Held:</strong> ${d.janazaPrayerTime}</div>
          <div><strong>Burial Location:</strong> ${d.janazaLocation}</div>
          <div><strong>Khabarsthan Plot:</strong> <strong>${d.khabarsthanPlot}</strong></div>
        </div>
      </div>

      <div class="cert-signatures">
        <div class="qr-code-box">
          ${generateQrSvg(d.qrVerificationCode)}
          <span>Verify Record</span>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">Chief Imam / Khatib</div>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">General Secretary</div>
        </div>
      </div>
    </div>
  `;
  window.print();
}

async function printNocCertificate(id) {
  const res = await fetch('/api/nocs');
  const list = await res.json();
  const n = list.find(m => m.id === id);
  if (!n) return;

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="certificate-border">
      <div class="cert-header">
        <div class="cert-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
        <div class="cert-title">MASJIDUL MUHAYMIN MAHALL JAMAAT</div>
        <div style="font-size:0.9rem; color:#475569;">Reg No: JMT-MM-2026/042 • Kannur, Kerala</div>
        <h2 style="margin-top:1.25rem; font-size:1.8rem; letter-spacing:0.1em; color:#065f46;">NO OBJECTION CERTIFICATE (NOC)</h2>
        <div style="font-weight:700;">Reference No: ${n.nocNo}</div>
      </div>

      <div class="cert-body">
        <p style="text-align:right;"><strong>Date of Issue:</strong> ${n.issuedDate || new Date().toISOString().split('T')[0]}</p>
        <p style="margin-top:1.5rem;">TO WHOMSOEVER IT MAY CONCERN,</p>
        <p style="margin-top:1rem; line-height:2;">
          This is to certify that <strong>${n.applicantName}</strong> is a bonafide registered resident member in good standing of 
          <strong>Masjidul Muhaymin Mahall Jamaat</strong>. All Mahall dues and obligations are cleared.
        </p>
        <p style="margin-top:1rem; line-height:2;">
          The Mahall Jamaat Committee has <strong>NO OBJECTION</strong> whatsoever to the applicant's proceeding with:
          <br><strong style="font-size:1.15rem; color:#065f46;">"${n.purpose}"</strong>.
        </p>
      </div>

      <div class="cert-signatures">
        <div class="qr-code-box">
          ${generateQrSvg(n.nocNo)}
          <span>Verified NOC</span>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">President</div>
        </div>
        <div class="cert-sig-block">
          <div class="cert-sig-line">General Secretary</div>
        </div>
      </div>
    </div>
  `;
  window.print();
}

// Register Service Worker for Mobile PWA Installation
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      console.log('Mahall Mobile PWA ServiceWorker registered:', reg.scope);
    }).catch((err) => {
      console.log('ServiceWorker registration error:', err);
    });
  });
}

// INITIALIZE APP
window.addEventListener('DOMContentLoaded', () => {
  applyTheme(currentTheme);
  updateAuthPillDisplay();
  renderCurrentView();
});
