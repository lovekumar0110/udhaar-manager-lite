// Udhaar Manager Lite - Weeks 9-12: ledger, entries, running balance, WhatsApp reminder (FR-1 to FR-24)
const K = { u: 'um_user', c: 'um_customers', t: 'um_txns', s: 'um_session' };
const $ = id => document.getElementById(id);
const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const sv = (k, v) => localStorage.setItem(k, JSON.stringify(v));   // FR-18: save immediately
const rs = n => 'Rs. ' + n.toLocaleString('en-PK');
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const shopName = () => ld(K.u, {}).shopName || '';
let cur = null;                                                     // customer id open in ledger

// ---------- security (NFR-3) ----------
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const mkSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const hash = async (salt, pw) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw)));

// ---------- navigation ----------
const views = ['setup', 'login', 'dash', 'cust', 'led'];
function show(v) {
  views.forEach(x => $(x).classList.toggle('hide', x !== v));
  const inApp = v === 'dash' || v === 'cust' || v === 'led';
  $('nav').classList.toggle('hide', !inApp);
  document.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === v));
  if (v === 'dash') drawDash();
  if (v === 'cust') drawList();
  if (v === 'led') drawLedger();
}
function route() {                                                  // FR-4: no page without session
  if (!window.isSecureContext || !crypto.subtle) return $('secure').classList.remove('hide');
  const u = ld(K.u, null);
  if (!u) return show('setup');
  $('shop').textContent = u.shopName;
  $('lShop').textContent = u.shopName;
  show(sessionStorage.getItem(K.s) === 'true' ? 'dash' : 'login');  // FR-5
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
$('back').onclick = () => show('cust');

// ---------- transactions & balances (BR-1, BR-2) ----------
const txns = () => ld(K.t, []);
const custTx = id => txns().filter(t => t.customerId === id);
// sort by date, then by time added; running balance after each entry
function runBal(list) {
  let r = 0;
  return [...list].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
    .map(t => { r += t.type === 'CREDIT' ? t.amount : -t.amount; return { ...t, run: r }; });
}
// BR-2: running balance must never go below 0 on any date
const isValidLedger = list => runBal(list).every(t => t.run >= 0);
const bal = id => { const r = runBal(custTx(id)); return r.length ? r[r.length - 1].run : 0; };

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
$('q').oninput = drawList;                                           // FR-11: search while typing

function drawList() {                                                // FR-10
  const q = $('q').value.trim().toLowerCase();
  const cs = ld(K.c, []).filter(c => c.name.toLowerCase().includes(q));
  $('list').replaceChildren(...cs.map(c => {
    const li = document.createElement('li'), b = bal(c.id);
    li.innerHTML = '<div class="nm"><b></b><span></span></div><span class="bal"></span><button class="del">Delete</button>';
    li.querySelector('b').textContent = c.name;                      // textContent: no HTML injection
    li.querySelector('.nm span').textContent = c.phone;
    li.querySelector('.nm').onclick = () => openLed(c.id);           // FR-13: open ledger
    const el = li.querySelector('.bal'); el.textContent = rs(b); el.classList.toggle('zero', b === 0);
    li.querySelector('.del').onclick = () => delCust(c);
    return li;
  }));
  $('none').classList.toggle('hide', cs.length > 0 || !q);
}
async function delCust(c) {                                          // FR-12, BR-4
  if (!await ask(`Delete ${c.name} and all entries?`)) return;
  sv(K.c, ld(K.c, []).filter(x => x.id !== c.id));
  sv(K.t, txns().filter(t => t.customerId !== c.id));
  drawList();
}

// ---------- M-5 ledger (FR-13 to FR-19, Weeks 9-10) ----------
// ---------- items in a credit entry: any shop, free-text names ----------
function addItemRow() {
  const d = document.createElement('div'); d.className = 'row item';
  d.innerHTML = '<div><input class="iN" maxlength="30" placeholder="Item name (e.g. dodh)"></div>' +
    '<div><input class="iP" inputmode="numeric" placeholder="Price"></div><button type="button" class="del">X</button>';
  d.querySelector('.del').onclick = () => { d.remove(); updTotal(); };
  d.querySelectorAll('input').forEach(i => i.oninput = updTotal);
  $('itemRows').appendChild(d); updTotal();
}
function getItems() {
  return [...$('itemRows').children].map(r => ({ name: r.querySelector('.iN').value.trim(), price: Number(r.querySelector('.iP').value) }));
}
function updTotal() {                                                // amount = sum of items when items exist
  const its = getItems(), on = its.length > 0;
  const t = its.reduce((s, i) => s + (Number.isInteger(i.price) && i.price > 0 ? i.price : 0), 0);
  $('iTot').textContent = rs(t);
  if (on) $('tAmt').value = t;
  else if ($('tAmt').readOnly) $('tAmt').value = '';
  $('tAmt').readOnly = on;
}

function openLed(id) { cur = id; show('led'); }
$('tDate').value = today();
$('addItem').onclick = addItemRow;
$('tType').onchange = () => {
  const cr = $('tType').value === 'CREDIT';
  $('items').classList.toggle('hide', !cr);
  if (!cr) $('itemRows').replaceChildren();
  updTotal();
};

$('fTx').onsubmit = e => {
  e.preventDefault();
  const ty = $('tType').value, am = Number($('tAmt').value), dt = $('tDate').value, nt = $('tNote').value.trim();
  const a = err('eTA', !(Number.isInteger(am) && am > 0 && am <= 1000000) ? 'Amount must be a whole number from 1 to 10,00,000' : '');
  const b = err('eTD', !dt || dt > today() ? 'Date is required and cannot be in the future' : '');
  const c = err('eTN', nt.length > 60 ? 'Note max 60 characters' : '');
  const its = ty === 'CREDIT' ? getItems() : [];
  const ei = err('eIt', its.some(i => !i.name || i.name.length > 30 || !(Number.isInteger(i.price) && i.price > 0))
    ? 'Each item needs a name (max 30 characters) and a whole-number price' : '');
  if (!(a && b && c && ei)) return;
  const entry = { id: 't' + Date.now(), customerId: cur, type: ty, amount: am, date: dt, note: nt, createdAt: Date.now(), items: its.length ? its.map(i => ({ name: i.name, price: i.price })) : undefined };
  if (!isValidLedger([...custTx(cur), entry]))                       // BR-2
    return err('eTA', 'Payment is more than the balance on that date');
  sv(K.t, [...txns(), entry]);
  $('fTx').reset(); $('tType').value = ty; $('itemRows').replaceChildren(); updTotal(); err('eIt'); $('tDate').value = today();   // keep last type err('eTA'); err('eTD'); err('eTN'); err('lMsg');
  drawLedger();
};

async function delTx(id) {                                           // FR-17, BR-3
  const rest = txns().filter(t => t.id !== id);
  if (!await ask('Delete this entry?')) return;
  if (!isValidLedger(rest.filter(t => t.customerId === cur)))
    return err('lMsg', 'Cannot delete: balance would become negative');
  sv(K.t, rest); err('lMsg'); drawLedger();
}

function waLink(c, b) {                                              // FR-24: WhatsApp reminder
  const msg = `Assalam o Alaikum ${c.name}, ${shopName()} ki taraf se yaad dihani: aap ka udhaar ` +
    `Rs. ${b.toLocaleString('en-PK')} baqi hai. Meherbani farma kar jald ada kar dein. Shukriya.`;
  return `https://wa.me/92${c.phone.slice(1)}?text=${encodeURIComponent(msg)}`;
}

function drawLedger() {
  const c = ld(K.c, []).find(x => x.id === cur);
  if (!c) return show('cust');
  const r = runBal(custTx(cur)), b = r.length ? r[r.length - 1].run : 0;
  $('lName').textContent = c.name; $('lPhone').textContent = c.phone;
  $('lBal').textContent = rs(b); $('lBal').classList.toggle('zero', b === 0);
  $('lWa').classList.toggle('hide', b <= 0);
  $('lWa').href = b > 0 ? waLink(c, b) : '#';
  $('lRows').replaceChildren(...[...r].reverse().map(t => {   // newest first (FR-20)
    const tr = document.createElement('tr');
    const note = t.items ? t.items.map(i => i.name + ' ' + rs(i.price)).join(', ') + (t.note ? ' | ' + t.note : '') : (t.note || '-');
    const vals = [t.date, note, t.type === 'CREDIT' ? rs(t.amount) : '', t.type === 'PAYMENT' ? rs(t.amount) : '', rs(t.run)];
    vals.forEach((v, i) => {
      const td = document.createElement('td'); td.textContent = v;
      if (i === 2) td.className = 'cr'; if (i === 3) td.className = 'py';
      tr.appendChild(td);
    });
    const d = document.createElement('td'), db = document.createElement('button');
    db.className = 'del'; db.textContent = 'Delete'; db.onclick = () => delTx(t.id);
    d.appendChild(db); tr.appendChild(d);
    return tr;
  }));
  $('lNone').classList.toggle('hide', r.length > 0);
}

route();
