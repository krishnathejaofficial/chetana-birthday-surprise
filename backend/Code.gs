/**
 * Chetana Birthday Project: backend for the website.
 *
 * Paste this whole file into Extensions > Apps Script of the Google Sheet,
 * run `setup` once, then deploy as a Web app. Full steps: backend/SETUP.md.
 *
 * Sign-in: each person types their name and the shared chat password.
 * Optional settings in Project Settings > Script properties:
 *   CHAT_PASSWORD   the shared password (default: aashu)
 *   NOTIFY_EMAIL    optional: where to email you when she sends a message (default: your account)
 *   HER_EMAIL       optional: email her when you send a message
 *   SITE_URL        optional: link used in those emails
 */

const HER = 'Aashu';
const ME = 'Krishna';
const MSG_COLS = ['id', 'created', 'updatedAt', 'from', 'text', 'type', 'media', 'replyTo', 'editedAt', 'deleted', 'reactions', 'starredBy', 'hiddenFor', 'sendAt'];
const DEFAULT_PASSWORD = 'aashu';
const MAX_TEXT = 4000;
const MAX_MEDIA_BYTES = 8 * 1024 * 1024;

/* ------------------------------------------------------------------ setup */

/** Run once from the editor. Creates the tabs, the media folder and default settings. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tabs = {
    Messages: MSG_COLS,
    Sessions: ['token', 'user', 'created', 'lastUsed', 'device'],
    Wishes: ['id', 'created', 'name', 'relation', 'text', 'approved'],
    Notes: ['date (YYYY-MM-DD, or MM-DD for every year)', 'title', 'text']
  };
  Object.keys(tabs).forEach(name => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.getRange(1, 1, 1, tabs[name].length).setValues([tabs[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  // Keep dates and ids as plain text so Sheets does not convert them.
  ss.getSheetByName('Notes').getRange('A:A').setNumberFormat('@');
  ss.getSheetByName('Messages').getRange('A:A').setNumberFormat('@');
  ss.getSheetByName('Wishes').getRange('F2:F1000').insertCheckboxes();
  const def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('MEDIA_FOLDER')) {
    const folder = DriveApp.createFolder('Chetana Birthday Project - chat media (private)');
    p.setProperty('MEDIA_FOLDER', folder.getId());
  }
  if (!p.getProperty('version')) p.setProperty('version', '1');
  Logger.log('Setup done. Now deploy it as a web app.');
}

/* ------------------------------------------------------------------ http */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'ping';
  if (action === 'wishes' || action === 'ping' || action === 'config') return json(route(Object.assign({}, e.parameter, { action })));
  return json({ ok: true, name: 'Chetana Birthday Project' });
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json({ ok: false, error: 'Bad request' }); }
  try { return json(route(body)); } catch (err) { return json({ ok: false, error: String(err && err.message || err) }); }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

const PUBLIC = {
  ping: () => ({ ok: true, name: 'Chetana Birthday Project', time: Date.now() }),
  config: () => ({ ok: true, ready: true }),
  enter: b => enter(b),
  wishes: () => listWishes(),
  wish: b => addWish(b),
  notes: b => notes(b)
};
const PRIVATE = {
  logout: (b, u) => logout(b),
  sync: (b, u) => sync(b, u),
  send: (b, u) => send(b, u),
  edit: (b, u) => edit(b, u),
  remove: (b, u) => remove(b, u),
  react: (b, u) => react(b, u),
  star: (b, u) => star(b, u),
  pin: (b, u) => pin(b, u),
  typing: (b, u) => typing(b, u),
  clear: (b, u) => clearChat(u),
  upload: (b, u) => upload(b, u),
  media: (b, u) => media(b),
  backupSave: (b, u) => backupSave(b, u),
  backupLoad: (b, u) => backupLoad(u)
};

function route(b) {
  const a = String(b.action || '');
  if (PUBLIC[a]) return PUBLIC[a](b);
  if (PRIVATE[a]) {
    const user = userFor(b.token);
    if (!user) return { ok: false, error: 'auth', message: 'Please unlock the chat again.' };
    return PRIVATE[a](b, user);
  }
  return { ok: false, error: 'Unknown action' };
}

/* ------------------------------------------------------------------ helpers */

const prop = k => PropertiesService.getScriptProperties().getProperty(k);
const setProp = (k, v) => PropertiesService.getScriptProperties().setProperty(k, String(v));
const cache = () => CacheService.getScriptCache();
const sheet = n => SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);
const other = u => (u === HER ? ME : HER);
const chatPassword = () => String(prop('CHAT_PASSWORD') || DEFAULT_PASSWORD).trim().toLowerCase();
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
const today = () => Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');

function bump() {
  const v = Number(prop('version') || 1) + 1;
  setProp('version', v);
  cache().put('version', String(v), 21600);
  return v;
}
function version() {
  const c = cache().get('version');
  if (c) return Number(c);
  const v = Number(prop('version') || 1);
  cache().put('version', String(v), 21600);
  return v;
}

function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/** Constant-time-ish comparison. */
function same(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/* ------------------------------------------------------------------ auth */

function newSession(user, device) {
  const token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  sheet('Sessions').appendRow([token, user, new Date(), new Date(), clip(device, 120)]);
  cache().put('t_' + token, user, 21600);
  return token;
}

function userFor(token) {
  if (!token) return null;
  const c = cache().get('t_' + token);
  if (c) return c;
  const rows = sheet('Sessions').getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === token) {
      sheet('Sessions').getRange(i + 1, 4).setValue(new Date());
      cache().put('t_' + token, rows[i][1], 21600);
      return rows[i][1];
    }
  }
  return null;
}

function logout(b) {
  const sh = sheet('Sessions');
  const rows = sh.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) if (rows[i][0] === b.token) sh.deleteRow(i + 1);
  cache().remove('t_' + b.token);
  return { ok: true };
}

/** Too many wrong tries in a day locks sign-in until tomorrow. */
function rateLimited(key, max) {
  const k = key + '_' + today();
  const n = Number(cache().get(k) || 0) + 1;
  cache().put(k, String(n), 21600 * 4);
  return n > max;
}

/** Works out who is signing in from the name they type. */
function whoIs(name) {
  const n = String(name || '').toLowerCase().replace(/[^a-z]/g, '');
  if (/krishna|teja/.test(n)) return ME;
  if (/aashu|ashu|chetana|chethana|aashrita|aasritha|ashritha|ashrita/.test(n)) return HER;
  return null;
}

/** Sign-in: name + shared password. Each phone stays signed in until it logs out. */
function enter(b) {
  const user = whoIs(b.name);
  if (!user) return { ok: false, error: 'name', message: 'This chat is only for Chetana and Krishna. Please type your name.' };
  if (rateLimited('enter', 40)) return { ok: false, error: 'limit', message: 'Too many tries today. Please try again tomorrow.' };
  if (!same(String(b.password || '').trim().toLowerCase(), chatPassword())) return { ok: false, error: 'wrong', message: 'Wrong password.' };
  return { ok: true, token: newSession(user, b.device), user };
}

/* ------------------------------------------------------------------ chat */

function rowToMsg(r) {
  const parse = v => { try { return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  return {
    id: String(r[0]), created: Number(r[1]), updatedAt: Number(r[2]), from: r[3], text: r[4], type: r[5] || 'text',
    media: r[6] || '', replyTo: r[7] || '', editedAt: Number(r[8]) || 0, deleted: r[9] === true || r[9] === 'TRUE',
    reactions: parse(r[10]) || {}, starredBy: parse(r[11]) || [], hiddenFor: parse(r[12]) || [], sendAt: Number(r[13]) || 0
  };
}

function allRows() {
  const sh = sheet('Messages');
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, MSG_COLS.length).getValues();
}

function findRow(id) {
  const sh = sheet('Messages');
  const n = sh.getLastRow();
  if (n < 2) return -1;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return -1;
}

function getMsg(row) {
  return rowToMsg(sheet('Messages').getRange(row, 1, 1, MSG_COLS.length).getValues()[0]);
}

function putMsg(row, m) {
  m.updatedAt = Date.now();
  sheet('Messages').getRange(row, 1, 1, MSG_COLS.length).setValues([[
    m.id, m.created, m.updatedAt, m.from, m.text, m.type, m.media, m.replyTo, m.editedAt || '', m.deleted,
    JSON.stringify(m.reactions || {}), JSON.stringify(m.starredBy || []), JSON.stringify(m.hiddenFor || []), m.sendAt || ''
  ]]);
  bump();
  return m;
}

/** Messages a user may see: scheduled messages stay hidden from the other person until their time. */
function visible(m, user, now) {
  return !(m.sendAt && m.sendAt > now && m.from !== user);
}

function presence(user) {
  const now = Date.now();
  cache().put('seen_' + user, String(now), 21600);
  const lastSaved = Number(prop('seen_' + user) || 0);
  if (now - lastSaved > 60000) setProp('seen_' + user, now);
}

/** Scheduled messages whose time has come get a fresh updatedAt, so both phones pick them up. */
function releaseDue(now) {
  withLock(() => {
    const sh = sheet('Messages');
    const n = sh.getLastRow();
    let next = 0;
    if (n >= 2) {
      const rng = sh.getRange(2, 1, n - 1, MSG_COLS.length);
      const rows = rng.getValues();
      let changed = false;
      rows.forEach(r => {
        const at = Number(r[13]) || 0;
        if (!at) return;
        if (at <= now && Number(r[2]) < at) { r[2] = now; changed = true; }
        else if (at > now) next = next ? Math.min(next, at) : at;
      });
      if (changed) { rng.setValues(rows); bump(); }
    }
    setProp('nextDue', next || 0);
  });
}

function sync(b, user) {
  const now = Date.now();
  presence(user);
  if (b.read) {
    const cur = Number(prop('read_' + user) || 0);
    if (Number(b.read) > cur) setProp('read_' + user, Number(b.read));
  }
  const o = other(user);
  const status = {
    lastRead: Number(prop('read_' + o) || 0),
    lastSeen: Number(cache().get('seen_' + o) || prop('seen_' + o) || 0),
    typing: cache().get('typing_' + o) === '1',
    myRead: Number(prop('read_' + user) || 0)
  };
  const v = version();
  const nextDue = Number(prop('nextDue') || 0);
  const due = nextDue && now >= nextDue;
  const out = { ok: true, me: user, other: o, version: v, now, status, pinned: prop('pinned') || '' };
  if (Number(b.version) === v && !due) { out.messages = []; out.same = true; return out; }

  if (due) releaseDue(now);
  const since = Number(b.since || 0);
  out.messages = allRows().map(rowToMsg).filter(m => m.updatedAt > since && visible(m, user, now));
  return out;
}

function send(b, user) {
  const text = clip(b.text, MAX_TEXT);
  const type = ['text', 'image', 'audio'].indexOf(b.type) >= 0 ? b.type : 'text';
  if (!text.trim() && type === 'text') return { ok: false, error: 'Empty message' };
  return withLock(() => {
    const id = clip(b.id || Utilities.getUuid(), 40);
    const existing = findRow(id);
    if (existing > 0) return { ok: true, message: getMsg(existing) }; // a retry: already saved
    const now = Date.now();
    const sendAt = Number(b.sendAt) > now + 30000 ? Number(b.sendAt) : 0;
    const m = { id, created: sendAt || now, updatedAt: now, from: user, text, type, media: clip(b.media, 100), replyTo: clip(b.replyTo, 40), editedAt: 0, deleted: false, reactions: {}, starredBy: [], hiddenFor: [], sendAt };
    sheet('Messages').appendRow([m.id, m.created, m.updatedAt, m.from, m.text, m.type, m.media, m.replyTo, '', false, '{}', '[]', '[]', m.sendAt || '']);
    if (sendAt) {
      const nd = Number(prop('nextDue') || 0);
      if (!nd || sendAt < nd) setProp('nextDue', sendAt);
    }
    cache().remove('typing_' + user);
    bump();
    notify(user, m);
    return { ok: true, message: m };
  });
}

function edit(b, user) {
  return withLock(() => {
    const row = findRow(b.id);
    if (row < 0) return { ok: false, error: 'Not found' };
    const m = getMsg(row);
    if (m.from !== user || m.deleted || m.type !== 'text') return { ok: false, error: 'You can only edit your own text messages.' };
    const text = clip(b.text, MAX_TEXT);
    if (!text.trim()) return { ok: false, error: 'Empty message' };
    m.text = text; m.editedAt = Date.now();
    return { ok: true, message: putMsg(row, m) };
  });
}

function remove(b, user) {
  return withLock(() => {
    const row = findRow(b.id);
    if (row < 0) return { ok: false, error: 'Not found' };
    const m = getMsg(row);
    if (b.scope === 'all') {
      if (m.from !== user) return { ok: false, error: 'You can only delete your own messages for everyone.' };
      if (m.media) trashMedia(m.media);
      m.deleted = true; m.text = ''; m.media = ''; m.reactions = {};
      if (prop('pinned') === m.id) setProp('pinned', '');
    } else if (m.hiddenFor.indexOf(user) < 0) {
      m.hiddenFor.push(user);
    }
    return { ok: true, message: putMsg(row, m) };
  });
}

function react(b, user) {
  return withLock(() => {
    const row = findRow(b.id);
    if (row < 0) return { ok: false, error: 'Not found' };
    const m = getMsg(row);
    if (m.deleted) return { ok: false, error: 'Message was deleted' };
    const e = clip(b.emoji, 16);
    if (!e || m.reactions[user] === e) delete m.reactions[user]; else m.reactions[user] = e;
    return { ok: true, message: putMsg(row, m) };
  });
}

function star(b, user) {
  return withLock(() => {
    const row = findRow(b.id);
    if (row < 0) return { ok: false, error: 'Not found' };
    const m = getMsg(row);
    const i = m.starredBy.indexOf(user);
    if (i >= 0) m.starredBy.splice(i, 1); else m.starredBy.push(user);
    return { ok: true, message: putMsg(row, m) };
  });
}

function pin(b) {
  setProp('pinned', clip(b.id || '', 40));
  bump();
  return { ok: true, pinned: prop('pinned') || '' };
}

function typing(b, user) {
  if (b.on) cache().put('typing_' + user, '1', 6); else cache().remove('typing_' + user);
  presence(user);
  return { ok: true };
}

function clearChat(user) {
  return withLock(() => {
    const sh = sheet('Messages');
    const n = sh.getLastRow();
    if (n < 2) return { ok: true };
    const rng = sh.getRange(2, 1, n - 1, MSG_COLS.length);
    const rows = rng.getValues();
    const now = Date.now();
    rows.forEach(r => {
      let h = [];
      try { h = JSON.parse(r[12] || '[]'); } catch (e) { h = []; }
      if (h.indexOf(user) < 0) { h.push(user); r[12] = JSON.stringify(h); r[2] = now; }
    });
    rng.setValues(rows);
    bump();
    return { ok: true };
  });
}

/** Emails a short heads-up, at most once every 10 minutes per person. Never includes the message itself. */
function notify(user, m) {
  try {
    const to = user === HER ? (prop('NOTIFY_EMAIL') || Session.getEffectiveUser().getEmail()) : prop('HER_EMAIL');
    if (!to || m.sendAt) return;
    const key = 'mail_' + user;
    if (cache().get(key)) return;
    cache().put(key, '1', 600);
    const site = prop('SITE_URL') || '';
    MailApp.sendEmail({
      to,
      subject: user === HER ? 'Chetana sent you a message' : 'A new message is waiting for you',
      body: (user === HER ? 'Chetana' : 'Krishna') + ' sent you a message on your little chat.' + (site ? '\n\nOpen it here: ' + site : '')
    });
  } catch (e) { /* email is optional */ }
}

/* ------------------------------------------------------------------ media (photos, voice notes) */

function folder() {
  return DriveApp.getFolderById(prop('MEDIA_FOLDER'));
}

function upload(b, user) {
  const mime = String(b.mime || '');
  if (!/^(image\/(jpeg|png|webp|gif)|audio\/(mp4|aac|mpeg|webm|ogg|x-m4a))$/.test(mime.split(';')[0])) return { ok: false, error: 'This file type is not supported.' };
  const bytes = Utilities.base64Decode(String(b.data || ''));
  if (bytes.length > MAX_MEDIA_BYTES) return { ok: false, error: 'File is too big (8 MB max).' };
  const name = user + '-' + Date.now() + '.' + (mime.split('/')[1] || 'bin').split(';')[0];
  const file = folder().createFile(Utilities.newBlob(bytes, mime.split(';')[0], name));
  return { ok: true, id: file.getId() };
}

/** Only files inside the chat media folder can be read, nothing else in your Drive. */
function inFolder(file) {
  const id = prop('MEDIA_FOLDER');
  const ps = file.getParents();
  while (ps.hasNext()) if (ps.next().getId() === id) return true;
  return false;
}

function media(b) {
  const file = DriveApp.getFileById(String(b.id || ''));
  if (!inFolder(file)) return { ok: false, error: 'Not allowed' };
  const blob = file.getBlob();
  return { ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}

function trashMedia(id) {
  try { const f = DriveApp.getFileById(id); if (inFolder(f)) f.setTrashed(true); } catch (e) { /* already gone */ }
}

/* ------------------------------------------------------------------ cloud backup of her tools */

function backupFile(user, create) {
  const name = 'backup-' + user + '.json';
  const it = folder().getFilesByName(name);
  if (it.hasNext()) return it.next();
  return create ? folder().createFile(name, '{}', 'application/json') : null;
}

function backupSave(b, user) {
  const data = String(b.data || '');
  if (data.length > 20 * 1024 * 1024) return { ok: false, error: 'Backup is too big.' };
  backupFile(user, true).setContent(data);
  return { ok: true, savedAt: Date.now() };
}

function backupLoad(user) {
  const f = backupFile(user, false);
  if (!f) return { ok: false, error: 'No cloud backup yet.' };
  return { ok: true, data: f.getBlob().getDataAsString(), savedAt: f.getLastUpdated().getTime() };
}

/* ------------------------------------------------------------------ wishes wall (public, with approval) */

function listWishes() {
  const c = cache().get('wishes');
  if (c) return JSON.parse(c);
  const rows = sheet('Wishes').getDataRange().getValues().slice(1);
  const out = { ok: true, wishes: rows.filter(r => r[5] === true && r[4]).map(r => ({ from: r[2], relation: r[3], text: r[4] })) };
  cache().put('wishes', JSON.stringify(out), 120);
  return out;
}

function addWish(b) {
  const name = clip(b.name, 60).trim(), text = clip(b.text, 600).trim();
  if (!name || text.length < 3) return { ok: false, error: 'Please add your name and a wish.' };
  if (rateLimited('wish', 40)) return { ok: false, error: 'Lots of wishes today! Please try again tomorrow.' };
  sheet('Wishes').appendRow([Utilities.getUuid().slice(0, 8), new Date(), name, clip(b.relation, 60).trim(), text, false]);
  return { ok: true, message: 'Thank you! Your wish will appear after a quick check.' };
}

/* ------------------------------------------------------------------ notes for special dates */

/** Rows in the Notes tab show on the main page on their date. Use MM-DD (e.g. 01-01) to repeat every year. */
function notes(b) {
  const ymd = String(b.ymd || ''), mmdd = ymd.slice(5);
  const tz = Session.getScriptTimeZone();
  const rows = sheet('Notes').getDataRange().getValues().slice(1);
  const list = rows.filter(r => {
    const d = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0]).trim();
    return d && (d === ymd || d === mmdd) && r[2];
  }).map(r => ({ title: r[1], text: r[2] }));
  return { ok: true, notes: list };
}
