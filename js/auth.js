/* auth.js – signup & login */
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const showErr = (id, msg) => { const e = document.getElementById(id); e.textContent = msg; e.classList.toggle('d-none', !msg); };

if (getUser()) location.replace(getUser().role === 'admin' ? 'admin/dashboard.html' : 'shop.html');

document.getElementById('signupForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const name = fName.value.trim(), email = fEmail.value.trim().toLowerCase(), pw = fPass.value, cpw = fConfirm.value;
  if (!name || !email || !pw || !cpw) return showErr('formErr', 'Please fill in all fields.');
  if (!emailRe.test(email)) return showErr('formErr', 'Enter a valid email address.');
  if (pw.length < 6) return showErr('formErr', 'Password must be at least 6 characters.');
  if (pw !== cpw) return showErr('formErr', 'Passwords do not match.');
  const users = DB.get('users');
  if (users.some(u => u.email === email)) return showErr('formErr', 'This email is already registered. Try logging in.');
  users.push({ id: uid('USR'), name, email, password: pw, role: 'customer' }); DB.set('users', users);
  toast('Account created! Please log in.'); setTimeout(() => location.href = 'login.html', 900);
});

document.getElementById('loginForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const emailInput = document.getElementById('fEmail');
  const passInput = document.getElementById('fPass');
  const email = emailInput.value.trim().toLowerCase();
  const pw = passInput.value;
  if (!email || !pw) return showErr('formErr', 'Enter your email and password.');

  const u = DB.get('users').find(user =>
    String(user.email || '').trim().toLowerCase() === email &&
    String(user.password || '') === pw
  );
  if (!u) return showErr('formErr', 'Incorrect email or password.');

  const signedIn = { id: u.id, name: u.name, email: u.email, role: u.role };
  if (!DB.set('currentUser', signedIn)) {
    return showErr('formErr', 'Unable to save your login. Please check browser storage and try again.');
  }
  location.href = u.role === 'admin' ? 'admin/dashboard.html' : 'shop.html';
});

/* show/hide password */
document.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => {
  const i = b.parentElement.querySelector('input'), show = i.type === 'password'; i.type = show ? 'text' : 'password';
  b.innerHTML = `<i class="bi bi-eye${show ? '-slash' : ''}"></i>`;
}));
/* password strength */
document.getElementById('strengthBar') && fPass.addEventListener('input', () => {
  const v = fPass.value; let s = 0;
  if (v.length >= 6) s++; if (v.length >= 10) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
  const L = [['0%', 'transparent', 'Use 6+ characters with a number and a capital letter.'], ['25%', '#dc3545', 'Weak'], ['50%', '#fd7e14', 'Fair'], ['75%', '#ffc107', 'Good'], ['100%', '#198754', 'Strong']][v ? Math.max(1, s) : 0];
  strengthBar.style.width = L[0]; strengthBar.style.background = L[1]; strengthTxt.textContent = L[2];
});
