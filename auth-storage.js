// simple client-side user store + password hashing (SHA-256)
// WARNING: demo-only. Use a backend for production.

async function hashPassword(password) {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(password));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function getUsers() {
  return JSON.parse(localStorage.getItem('nwr-users') || '[]');
}
function saveUsers(users) {
  localStorage.setItem('nwr-users', JSON.stringify(users));
}

async function createUser({ username, email, password }) {
  const users = getUsers();
  const e = (email || '').toLowerCase().trim();
  if (users.find(u => u.email === e)) throw new Error('Email already registered');
  if (users.find(u => u.username === username)) throw new Error('Username already taken');
  const passwordHash = await hashPassword(password);
  users.push({ username, email: e, passwordHash, createdAt: Date.now() });
  saveUsers(users);
  return true;
}

async function verifyUser(email, password) {
  const users = getUsers();
  const e = (email || '').toLowerCase().trim();
  const passwordHash = await hashPassword(password);
  return users.find(u => u.email === e && u.passwordHash === passwordHash) || null;
}

// expose to pages
window.authStore = { createUser, verifyUser, getUsers, saveUsers, hashPassword };