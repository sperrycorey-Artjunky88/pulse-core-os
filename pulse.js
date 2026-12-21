/* Pulse Core-OS shared client */
window.Pulse = (function(){
  const BASE = new URL('.', document.currentScript ? document.currentScript.src : location.href);
  const FEED = new URL('pulse.json', BASE).href;
  const LS = { bm:'pulse.bookmarks', pins:'pulse.pins' };
  const COLORS = { ai:'#7C9CFF', tech:'#5EE0C5', politics:'#FFB86B', family:'#FF8FCB' };
  const LABELS = { ai:'AI & MCP', tech:'Elon & Tech', politics:'Politics', family:'Father-Daughter' };
  let feed = null;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch(e){ return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };

  async function load(){
    const t0 = performance.now();
    try {
      const r = await fetch(FEED + '?t=' + Date.now(), { cache:'no-store' });
      if(!r.ok) throw new Error('HTTP ' + r.status);
      feed = await r.json();
      feed._health = { ok:true, status:r.status, ms:Math.round(performance.now()-t0), at:new Date() };
    } catch(e){
      feed = feed || { name:'Pulse Core-OS', lanes:[], signals:[], updatedLabel:'offline' };
      feed._health = { ok:false, error:String(e.message||e), ms:Math.round(performance.now()-t0), at:new Date() };
    }
    return feed;
  }
  const bookmarks = () => read(LS.bm, []);
  const isBookmarked = id => bookmarks().includes(id);
  function toggleBookmark(id){ const b = bookmarks(); const i = b.indexOf(id); if(i>=0) b.splice(i,1); else b.push(id); write(LS.bm, b); return i<0; }
  const pins = () => read(LS.pins, []);
  function addPin(text, lane){
    const p = pins();
    const item = { id:'pin-' + Date.now().toString(36), lane: lane || 'ai', date: new Date().toISOString().slice(0,10), dateLabel:'Pinned', title:text, summary:'Pinned on this iPhone · saved locally', label:'Pinned Note', pinned:true };
    p.unshift(item); write(LS.pins, p); return item;
  }
  function removePin(id){ write(LS.pins, pins().filter(p => p.id !== id)); }
  const allSignals = () => [...pins(), ...((feed && feed.signals) || [])];
  const laneColor = id => COLORS[id] || '#9aa';
  const laneLabel = id => LABELS[id] || id;

  function ctClock(){
    const now = new Date();
    const t = new Intl.DateTimeFormat('en-US',{ timeZone:'America/Chicago', hour:'numeric', minute:'2-digit' }).format(now);
    const d = new Intl.DateTimeFormat('en-US',{ timeZone:'America/Chicago', weekday:'short', month:'short', day:'numeric' }).format(now);
    return { t, d };
  }
  function startClock(timeEl, dateEl){
    const tick = () => { const c = ctClock(); if(timeEl) timeEl.textContent = c.t; if(dateEl) dateEl.textContent = c.d + ' · CT'; };
    tick(); setInterval(tick, 1000 * 10);
  }
  let toastTimer;
  function toast(msg){
    let el = document.querySelector('.toast');
    if(!el){ el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove('show'), 1800);
  }
  async function copyText(text){
    try { await navigator.clipboard.writeText(text); return true; }
    catch(e){
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch(_){}
      ta.remove(); return ok;
    }
  }
  async function fetchWidget(file){
    const r = await fetch(new URL('widgets/' + file, BASE).href, { cache:'no-store' });
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  }
  function download(name, text){
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type:'text/plain' })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function cardHTML(s, opts={}){
    const c = laneColor(s.lane);
    const bm = isBookmarked(s.id);
    const tag = s.label && s.label !== 'Signal' ? '<span class="tag">' + esc(s.label) + '</span>' : '';
    return '<article class="card" style="--c:' + c + '" data-id="' + esc(s.id) + '">' +
      '<div class="meta"><span class="lane">' + esc(laneLabel(s.lane)) + '</span><span>·</span><span>' + esc(s.dateLabel || s.date) + '</span>' + tag + '</div>' +
      '<h3>' + esc(s.title) + '</h3>' + (s.summary ? '<p>' + esc(s.summary) + '</p>' : '') +
      '<div class="acts"><button class="iconbtn bm' + (bm ? ' on' : '') + '" data-bm="' + esc(s.id) + '">' + (bm ? '★ Saved' : '☆ Save') + '</button>' +
      (opts.open ? '<a class="iconbtn" href="' + opts.open + '?story=' + encodeURIComponent(s.id) + '">Open in app</a>' : '') +
      (s.pinned ? '<button class="iconbtn" data-unpin="' + esc(s.id) + '">Remove pin</button>' : '') + '</div></article>';
  }

  function filterSignals(list, { lane='all', q='', savedOnly=false } = {}){
    q = q.trim().toLowerCase();
    return list.filter(s => (lane === 'all' || s.lane === lane) && (!savedOnly || isBookmarked(s.id)) &&
      (!q || (s.title + ' ' + (s.summary||'') + ' ' + laneLabel(s.lane) + ' ' + (s.label||'')).toLowerCase().includes(q)));
  }

  /* Widget preview renderer (mirrors the Scriptable layouts) */
  function widgetHTML(size, mode, data){
    const sig = (data && data.signals) || [];
    const lanes = (data && data.lanes) || [];
    const top = sig[0] || { title:'No signals yet', lane:'ai' };
    const upd = (data && data.updatedLabel) || '';
    const row = s => '<div class="row"><i style="background:' + laneColor(s.lane) + '"></i><span>' + esc(s.title) + '</span></div>';
    const head = '<div class="h"><span>◉ PULSE</span><span>' + esc(ctClock().t) + '</span></div>';
    let body = '';
    if(size === 's'){
      body = head + '<div class="sub" style="margin-top:8px;color:' + laneColor(top.lane) + ';opacity:1;font-weight:750">' + esc(laneLabel(top.lane)).toUpperCase() + '</div>' +
        '<div class="t" style="font-size:14.5px;margin-top:3px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">' + esc(top.title) + '</div>' +
        '<div class="sub" style="margin-top:auto">' + sig.length + ' signals · ' + esc(top.dateLabel||'') + '</div>';
    } else if(size === 'm'){
      body = head + '<div style="margin-top:4px">' + sig.slice(0,3).map(row).join('') + '</div>' +
        '<div class="sub" style="margin-top:auto">' + esc(upd) + '</div>';
    } else {
      const counts = lanes.map(l => '<div class="lb"><b style="color:' + laneColor(l.id) + '">' + sig.filter(s => s.lane === l.id).length + '</b><small>' + esc(l.label) + '</small></div>').join('');
      body = head + '<div class="sub" style="margin-top:10px;font-weight:750;letter-spacing:.06em">TOP SIGNAL</div>' +
        '<div class="t" style="font-size:18px;margin:3px 0 8px">' + esc(top.title) + '</div>' +
        sig.slice(1,6).map(row).join('') + '<div class="lanes">' + counts + '</div>';
    }
    return '<div class="pw ' + size + ' ' + mode + '">' + body + '</div>';
  }

  const WIDGETS = [
    { file:'pulse-small-widget.js', name:'Small widget', note:'Top signal + lane' },
    { file:'pulse-medium-widget.js', name:'Medium widget', note:'Top 3 signals' },
    { file:'pulse-large-widget.js', name:'Large widget', note:'Top signal, 5 more, lane counts' },
    { file:'PulseCoreOSWidget.swift', name:'SwiftUI WidgetKit', note:'Native bonus (needs Xcode / cloud build)' }
  ];
  function widgetListHTML(){
    return '<div class="dl">' + WIDGETS.map(w => '<div class="dlrow"><div><b>' + w.name + '</b><small>' + w.note + '</small></div><div style="display:flex;gap:6px">' +
      '<button class="btn small" data-copy="' + w.file + '">Copy</button><a class="btn small" href="' + new URL('widgets/' + w.file, BASE).href + '" download="' + w.file + '">Download</a></div></div>').join('') + '</div>';
  }
  function bindWidgetButtons(root){
    root.addEventListener('click', async e => {
      const b = e.target.closest('[data-copy]'); if(!b) return;
      try { const t = await fetchWidget(b.dataset.copy); const ok = await copyText(t); toast(ok ? 'Copied ' + b.dataset.copy : 'Copy failed — use Download'); }
      catch(err){ toast('Could not load widget file'); }
    });
  }

  return { BASE, FEED, load, get feed(){ return feed; }, bookmarks, isBookmarked, toggleBookmark, pins, addPin, removePin, allSignals,
    laneColor, laneLabel, ctClock, startClock, toast, copyText, fetchWidget, download, cardHTML, filterSignals, widgetHTML, widgetListHTML, bindWidgetButtons, esc, WIDGETS };
})();
