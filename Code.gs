// ===== Restaurant backend (Google Apps Script) =====
// Is file ko Google Sheet > Extensions > Apps Script me paste karein.
const PIN = '87654321';        // <-- setup.js me set kiya hua Counter PIN isi se match hona chahiye
const TZ = 'Asia/Kolkata';

const OH = ['id','no','date','ts','table','name','phone','items','itemsText','note','subtotal','discount','total','served','paid','claim'];
const MH = ['id','cat','name','price','veg','img'];
const PUBLIC = { menu: 1, order: 1, placeOrder: 1, status: 1, claim: 1, customerPaid: 1 };

function sh(n, h) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(n);
  if (!s) {
    s = ss.insertSheet(n);
    s.appendRow(h);
    s.setFrozenRows(1);
    if (n === 'Orders') ['A:A', 'C:C', 'G:G'].forEach(r => s.getRange(r).setNumberFormat('@'));
  }
  return s;
}
function readRows(s, h) {
  const n = s.getLastRow();
  if (n < 2) return [];
  return s.getRange(2, 1, n - 1, h.length).getValues().map((r, i) => {
    const o = { _row: i + 2 };
    h.forEach((k, j) => (o[k] = r[j]));
    return o;
  });
}
const dateStr = v => (v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v));
function toClient(o) {
  return {
    id: String(o.id), no: +o.no, date: dateStr(o.date), ts: +o.ts, table: +o.table,
    name: String(o.name || ''), phone: String(o.phone || ''),
    items: JSON.parse(o.items), note: String(o.note || ''),
    d: o.discount ? JSON.parse(o.discount) : null, total: +o.total,
    served: +o.served ? 1 : 0, paid: o.paid ? String(o.paid) : 0, claim: o.claim ? String(o.claim) : '',
    customerPaid: o.claim ? String(o.claim) : ''
  };
}

function doGet(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const r = Object.assign({}, e && e.parameter ? e.parameter : {});
    r.action = r.action || '';
    if (r.action === 'menu') return out(Object.assign({ ok: true }, handle(r)));
    if (r.action === 'status') return out(Object.assign({ ok: true }, handle(r)));
    if (r.action === 'auth') return out(Object.assign({ ok: true }, handle(r)));
    return out({ ok: true, message: 'Restaurant API running' });
  } catch (err) {
    return out({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const r = JSON.parse(e.postData.contents);
    if (!PUBLIC[r.action] && r.pin !== PIN) throw new Error('Wrong PIN');
    return out(Object.assign({ ok: true }, handle(r)));
  } catch (err) {
    return out({ ok: false, error: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function handle(r) {
  switch (r.action) {
    case 'auth': return { sheet: SpreadsheetApp.getActiveSpreadsheet().getUrl() };
    case 'login': return { sheet: SpreadsheetApp.getActiveSpreadsheet().getUrl() };
    case 'menu': return { menu: getMenu() };
    case 'order':
    case 'placeOrder': {
      const placed = placeOrder(r, !!r.manual && r.pin === PIN);
      return { order: placed };
    }
    case 'status': {
      const o = readRows(sh('Orders', OH), OH).find(x => x.id == r.id);
      if (!o) throw new Error('Order not found');
      const c = toClient(o);
      return { no: c.no, total: c.total, served: c.served, paid: c.paid, claim: c.claim };
    }
    case 'claim': {
      const s = sh('Orders', OH), o = readRows(s, OH).find(x => x.id == r.id);
      if (!o) throw new Error('Order not found');
      if (!o.paid) { o.claim = 'UPI'; writeOrder(s, o); }
      return {};
    }
    case 'customerPaid': {
      const s = sh('Orders', OH), o = readRows(s, OH).find(x => x.id == r.id);
      if (!o) throw new Error('Order not found');
      o.claim = 'UPI';
      writeOrder(s, o);
      return {};
    }
    case 'list': {
      let L = readRows(sh('Orders', OH), OH).map(toClient);
      if (r.date) L = L.filter(o => o.date == r.date);
      return { orders: L.sort((a, b) => b.ts - a.ts) };
    }
    case 'orders': {
      let L = readRows(sh('Orders', OH), OH).map(toClient);
      if (r.date) L = L.filter(o => o.date == r.date);
      return { orders: L.sort((a, b) => b.ts - a.ts) };
    }
    case 'update': return update(r);
    case 'saveMenu': {
      const s = sh('Menu', MH);
      const menu = Array.isArray(r.menu) ? r.menu : [];
      s.clearContents();
      s.appendRow(MH);
      s.setFrozenRows(1);
      menu.forEach(m => s.appendRow(MH.map(k => m[k] === undefined ? '' : m[k])));
      return { saved: true };
    }
    case 'restore': {
      const s = sh('Orders', OH);
      const rows = Array.isArray(r.orders) ? r.orders : [];
      let added = 0;
      rows.forEach(order => {
        if (!order.id) return;
        const existing = readRows(s, OH).find(x => x.id == order.id);
        if (!existing) {
          s.appendRow(OH.map(k => k === 'items' ? JSON.stringify(order.items || []) : (order[k] === undefined ? '' : order[k])));
          added++;
        }
      });
      return { added };
    }
    case 'backupNow': return { name: 'Restaurant backup created', url: backup().url };
    case 'allOrders': return { orders: readRows(sh('Orders', OH), OH).map(toClient) };
    case 'del': {
      const s = sh('Orders', OH), o = readRows(s, OH).find(x => x.id == r.id);
      if (o) s.deleteRow(o._row);
      return {};
    }
    case 'menuSave': return menuSave(r);
    case 'menuDel': {
      const s = sh('Menu', MH), o = readRows(s, MH).find(x => x.id == r.id);
      if (o) s.deleteRow(o._row);
      return {};
    }
    case 'seed': {
      const s = sh('Menu', MH);
      if (!readRows(s, MH).length) (r.menu || []).forEach(m => s.appendRow(MH.map(k => (m[k] === undefined ? '' : m[k]))));
      return {};
    }
    case 'backup': return backup();
  }
  throw new Error('Unknown action');
}

function getMenu() {
  return readRows(sh('Menu', MH), MH).map(m => ({
    id: +m.id, cat: String(m.cat), name: String(m.name), price: +m.price, veg: +m.veg ? 1 : 0, img: String(m.img || '')
  }));
}

function writeOrder(s, o) {
  o.date = dateStr(o.date);
  s.getRange(o._row, 1, 1, OH.length).setValues([OH.map(k => o[k])]);
}

function placeOrder(r, manual) {
  const menu = {};
  getMenu().forEach(m => (menu[m.id] = m));
  const items = (r.items || []).map(i => {
    const m = menu[i.id];
    return {
      id: +i.id,
      n: m ? m.name : String(i.n || 'Item').slice(0, 80),
      p: m ? m.price : Math.max(0, +i.p || 0),
      q: Math.max(0, Math.min(99, Math.floor(+i.q || 0)))
    };
  }).filter(i => i.q > 0);
  if (!items.length) throw new Error('No items');
  const table = Math.floor(+r.table || 0);
  if (table < 1) throw new Error('Table required');
  const name = String(r.name || '').trim().slice(0, 60);
  const phone = String(r.phone || '').replace(/\D/g, '').slice(-10);
  if (!manual && (name.length < 2 || phone.length !== 10)) throw new Error('Name and valid 10 digit phone required');

  const now = Date.now();
  const date = Utilities.formatDate(new Date(now), TZ, 'yyyy-MM-dd');
  const s = sh('Orders', OH);
  const no = Math.max(0, ...readRows(s, OH).filter(o => dateStr(o.date) == date).map(o => +o.no || 0)) + 1;
  const subtotal = items.reduce((a, i) => a + i.p * i.q, 0);
  const o = {
    id: Utilities.getUuid().slice(0, 8), no, date, ts: now, table, name, phone,
    items: JSON.stringify(items), itemsText: items.map(i => i.q + ' x ' + i.n).join('; '),
    note: String(r.note || '').slice(0, 200), subtotal, discount: '', total: subtotal,
    served: 0, paid: '', claim: ''
  };
  s.appendRow(OH.map(k => o[k]));
  return { id: o.id, no, table, name, phone, note: o.note, items, total: subtotal };
}

function update(r) {
  const s = sh('Orders', OH), o = readRows(s, OH).find(x => x.id == r.id);
  if (!o) throw new Error('Order not found');
  const p = r.patch || {};
  if (p.deleted) {
    s.deleteRow(o._row);
    return {};
  }
  if ('served' in p) o.served = p.served ? 1 : 0;
  if ('paid' in p) { o.paid = p.paid ? String(p.paid).slice(0, 10) : ''; o.claim = ''; }
  if ('d' in p) o.discount = p.d && +p.d.v > 0 ? JSON.stringify({ t: p.d.t === '%' ? '%' : '₹', v: +p.d.v }) : '';
  const sub = +o.subtotal, d = o.discount ? JSON.parse(o.discount) : null;
  const ds = d ? Math.min(sub, d.t === '%' ? Math.round(sub * d.v / 100) : d.v) : 0;
  o.total = sub - ds;
  writeOrder(s, o);
  return {};
}

function menuSave(r) {
  const s = sh('Menu', MH), rows = readRows(s, MH), it = r.item || {};
  const name = String(it.name || '').trim(), price = +it.price;
  if (!name || !(price > 0)) throw new Error('Name and valid price required');
  const rec = { id: +it.id || 0, cat: String(it.cat || '').trim() || 'Menu', name, price, veg: +it.veg ? 1 : 0, img: String(it.img || '').trim() };
  const ex = rows.find(x => +x.id === rec.id);
  if (ex) s.getRange(ex._row, 1, 1, MH.length).setValues([MH.map(k => rec[k])]);
  else { rec.id = Math.max(0, ...rows.map(x => +x.id || 0)) + 1; s.appendRow(MH.map(k => rec[k])); }
  return { id: rec.id };
}

// Google Drive me poore Sheet ki copy banata hai
function backup() {
  const id = SpreadsheetApp.getActiveSpreadsheet().getId();
  const f = DriveApp.getFileById(id).makeCopy('Restaurant backup ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'));
  return { url: f.getUrl() };
}
// Roz automatic backup ke liye: Apps Script > Triggers > dailyBackup > Time-driven > Day timer
function dailyBackup() { backup(); }
