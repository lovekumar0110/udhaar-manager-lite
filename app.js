// Udhaar Manager Lite - Week 7-8: account, login, customers (FR-1 to FR-12)
const K = { u: 'um_user', c: 'um_customers', t: 'um_txns', s: 'um_session' };
const $ = id => document.getElementById(id);
const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const sv = (k, v) => localStorage.setItem(k, JSON.stringify(v));   // FR-18: save immediately
const rs = n => 'Rs. ' + n.toLocaleString('en-PK');

// ---------- security (NFR-3) ----------
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const mkSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const hash = async (salt, pw) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw)));

// ---------- navigation ----------
const views = ['setup', 'login', 'dash', 'cust'];
function show(v) {
  views.forEach(x => $(x).classList.toggle('hide', x !== v));
  const inApp = v === 'dash' || v === 'cust';
  $('nav').classList.toggle('hide', !inApp);
  document.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === v));
  if (v === 'dash') drawDash();
  if (v === 'cust') drawList();
}
function route() {                                   // FR-4: no page without session
  if (!window.isSecureContext || !crypto.subtle) return $('secure').classList.remove('hide');
  const u = ld(K.u, null);
  if (!u) return show('setup');
  $('shop').textContent = u.shopName;
  $('lShop').textContent = u.shopName;
  show(sessionStorage.getItem(K.s) === 'true' ? 'dash' : 'login');   // FR-5
}

// ---------- confirmation dialog (UI-5) ----------
function ask(msg) {
  return new Promise(ok => {
    $('mMsg').textContent = msg; $('modal').classList.remove('hide');
    const done = v => { $('modal').classList.add('hide'); $('mOk').onclick = $('mNo').onclick = null; ok(v); };
    $('mOk').onclick = () => done(true); $('mNo').onclick = () => done(false);
  });
}
const err = (id, m) => { $(id).textContent = m || ''; return !m; };

// ---------- FR-1 setup ----------
$('fSetup').onsubmit = async e => {
  e.preventDefault();
  const u = $('sU').value.trim(), p = $('sP').value, s = $('sS').value.trim();
  const a = err('eSU', u.length < 3 || u.length > 20 ? 'Username must be 3-20 characters' : '');
  const b = err('eSP', p.length < 6 ? 'Password must be at least 6 characters' : '');
  const c = err('eSS', s.length < 2 || s.length > 40 ? 'Shop name must be 2-40 characters' : '');
  if (!(a && b && c)) return;
  const salt = mkSalt();
  sv(K.u, { username: u, salt, passwordHash: await hash(salt, p), shopName: s });
  route();
};

// ---------- FR-2, FR-3 login / FR-6 logout ----------
$('fLogin').onsubmit = async e => {
  e.preventDefault();
  const u = ld(K.u, {}), name = $('lU').value.trim(), pw = $('lP').value;
  if (name === u.username && await hash(u.salt, pw) === u.passwordHash) {
    sessionStorage.setItem(K.s, 'true'); $('fLogin').reset(); err('eL'); route();
  } else err('eL', 'Invalid username or password');
};
$('out').onclick = () => { sessionStorage.removeItem(K.s); route(); };
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));

// ---------- balances (BR-1) ----------
const txns = () => ld(K.t, []);
const bal = id => txns().filter(t => t.customerId === id)
  .reduce((s, t) => s + (t.type === 'CREDIT' ? t.amount : -t.amount), 0);

// ---------- FR-22 dashboard ----------
function drawDash() {
  const t = txns(), sum = ty => t.filter(x => x.type === ty).reduce((s, x) => s + x.amount, 0);
  const g = sum('CREDIT'), r = sum('PAYMENT');
  $('dC').textContent = ld(K.c, []).length;
  $('dG').textContent = rs(g); $('dR').textContent = rs(r); $('dP').textContent = rs(g - r);
}

// ---------- FR-7 to FR-12 customers ----------
$('fCust').onsubmit = e => {
  e.preventDefault();
  const n = $('cN').value.trim(), p = $('cP').value.trim(), cs = ld(K.c, []);
  const a = err('eCN', n.length < 2 || n.length > 40 ? 'Name must be 2-40 characters' : '');
  const b = err('eCP', !/^03\d{9}$/.test(p) ? 'Enter 11 digits starting with 03'
              : cs.some(c => c.phone === p) ? 'Customer already exists' : '');
  if (!(a && b)) return;
  cs.push({ id: 'c' + Date.now(), name: n, phone: p, createdAt: Date.now() });
  sv(K.c, cs); $('fCust').reset(); drawList();
};
$('q').oninput = drawList;                                   // FR-11: search while typing

function drawList() {                                        // FR-10
  const q = $('q').value.trim().toLowerCase();
  const cs = ld(K.c, []).filter(c => c.name.toLowerCase().includes(q));
  $('list').replaceChildren(...cs.map(c => {
    const li = document.createElement('li'), b = bal(c.id);
    li.innerHTML = '<div class="nm"><b></b><span></span></div><span class="bal"></span><button class="del">Delete</button>';
    li.querySelector('b').textContent = c.name;              // textContent: no HTML injection
    li.querySelector('.nm span').textContent = c.phone;
    const el = li.querySelector('.bal'); el.textContent = rs(b); el.classList.toggle('zero', b === 0);
    li.querySelector('.del').onclick = () => delCust(c);
    return li;
  }));
  $('none').classList.toggle('hide', cs.length > 0 || !q);
}
async function delCust(c) {                                  // FR-12, BR-4
  if (!await ask(`Delete ${c.name} and all entries?`)) return;
  sv(K.c, ld(K.c, []).filter(x => x.id !== c.id));
  sv(K.t, txns().filter(t => t.customerId !== c.id));
  drawList();
}

route();
