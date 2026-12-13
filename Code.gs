// Coffee shop POS - Google Sheet backend.
// Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
// Then copy the Web app URL into the POS app. Keep that URL private.
// Optional: put a PIN between the quotes for extra safety, e.g. '4821'.
const PIN = '';

function doPost(e) {
  let body = {};
  try { body = JSON.parse(e.postData.contents); } catch (err) {}
  return run(body);
}

// Open the web app link in a browser to check it works (shows "ok").
function doGet(e) {
  return out({ ok: true, hello: 'Coffee shop POS backend is running' });
}

function run(b) {
  if (PIN && String(b.key || '') !== String(PIN)) return out({ ok: false, error: 'bad_key' });
  const ops = Array.isArray(b.ops) ? b.ops : [];
  const since = Number(b.since || 0);
  const cache = CacheService.getScriptCache();
  // Fast answer when nothing changed since the device last asked.
  if (!ops.length && since) {
    const last = Number(cache.get('last') || 0);
    if (last && last < since) return out({ ok: true, now: Date.now(), docs: [] });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sh = getSheet();
    const lastRow = sh.getLastRow();
    const width = Math.max(3, sh.getLastColumn());
    const rows = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, width).getValues() : [];
    const idx = {};
    rows.forEach(function (r, i) { idx[String(r[0])] = i; });
    const now = Date.now();
    ops.forEach(function (o) {
      if (!o || typeof o.path !== 'string' || !o.path) return;
      const json = o.op === 'del' || o.data == null ? '' : JSON.stringify(o.data);
      const row = [o.path, now];
      for (let i = 0; i < json.length; i += 45000) row.push('~' + json.slice(i, i + 45000));
      if (o.path in idx) rows[idx[o.path]] = row;
      else { idx[o.path] = rows.length; rows.push(row); }
    });
    if (ops.length) {
      let w = width;
      rows.forEach(function (r) { if (r.length > w) w = r.length; });
      const data = rows.map(function (r) { const a = r.slice(); while (a.length < w) a.push(''); return a; });
      sh.getRange(2, 1, data.length, w).setNumberFormat('@').setValues(data);
      cache.put('last', String(now), 21600);
    }
    const from = String(b.daysFrom || '');
    const docs = [];
    rows.forEach(function (r) {
      if (!(Number(r[1]) >= since)) return;
      const path = String(r[0]);
      const m = path.match(/^(?:days|counts)\/(\d{4}-\d\d-\d\d)/);
      if (m && from && m[1] < from) return;
      const json = r.slice(2).map(function (c) { return String(c).slice(1); }).join('');
      let data = null;
      try { data = json ? JSON.parse(json) : null; } catch (err) { return; }
      docs.push({ path: path, data: data });
    });
    return out({ ok: true, now: now, docs: docs });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('pos_data');
  if (!sh) {
    sh = ss.insertSheet('pos_data');
    sh.getRange(1, 1, 1, 3).setValues([['path', 'updated', 'data (do not edit)']]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
