/* Arène CTF : validation des flags, progression locale, navigateur simulé.
   Aucun flag en clair : seules des empreintes SHA-256 (arena-data.js) sont comparées. */
(function () {
  'use strict';
  const A = window.ARENA;
  if (!A) return;
  const $ = id => document.getElementById(id);
  const te = new TextEncoder(), td = new TextDecoder();
  const hasCrypto = !!(window.crypto && crypto.subtle);

  /* ---------- progression (localStorage, facultatif) ---------- */
  const KEY = 'nhk26-arena-v1';
  let st = { solved: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.solved) st = s; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const bySlug = Object.fromEntries(A.challenges.map(c => [c.slug, c]));

  /* ---------- crypto ---------- */
  async function sha(s) {
    const b = await crypto.subtle.digest('SHA-256', te.encode(A.salt + s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  async function decrypt(password, blob, iterations) {
    const b = Uint8Array.from(atob(blob), c => c.charCodeAt(0));
    const base = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b.slice(0, 16), iterations, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    try { return td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, key, b.slice(28))); }
    catch (e) { return null; }
  }

  /* ---------- affichage du score et des tampons ---------- */
  function paint() {
    document.querySelectorAll('.a-card').forEach(a => {
      const s = !!st.solved[a.dataset.slug];
      a.classList.toggle('done', s);
      const stamp = a.querySelector('.stamp:not(.grey)');
      if (stamp) stamp.hidden = !s;
    });
    document.querySelectorAll('[data-solved]').forEach(e => { e.hidden = !st.solved[e.dataset.solved]; });
    const play = A.challenges.filter(c => c.playable), done = play.filter(c => st.solved[c.slug]);
    const pts = done.reduce((a, c) => a + c.value, 0), tot = play.reduce((a, c) => a + c.value, 0);
    if ($('sc-pts')) $('sc-pts').textContent = pts;
    if ($('sc-n')) $('sc-n').textContent = done.length;
    if ($('sc-bar')) $('sc-bar').style.width = (tot ? 100 * pts / tot : 0) + '%';
  }

  /* ---------- formulaires de flag ---------- */
  document.querySelectorAll('.flag-form').forEach(f => {
    const c = bySlug[f.dataset.slug], out = f.querySelector('.status'), inp = f.querySelector('input');
    const say = (cls, msg) => { out.className = 'status ' + cls; out.textContent = msg; };
    if (st.solved[c.slug]) say('ok', 'Déjà résolu. Bien joué !');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const v = inp.value.trim();
      if (!v) return;
      if (!hasCrypto) return say('err', "Validation impossible : ton navigateur n'expose pas l'API WebCrypto (page servie en HTTP ?).");
      say('', 'Vérification…');
      const h = await sha(v);
      if (h === c.h) {
        const first = !st.solved[c.slug];
        st.solved[c.slug] = Date.now(); save(); paint();
        return say('ok', first ? `Flag validé : +${c.value} points.` : 'Flag correct (déjà résolu).');
      }
      for (const p of c.partial || []) if (p.h.includes(h)) return say('warn', p.msg);
      say('err', /^NHK26\{.+\}$/.test(v) ? "Ce n'est pas le bon flag." : 'Format attendu : NHK26{…}');
    });
  });

  /* ---------- réinitialisation (confirmation intégrée, sans confirm()) ---------- */
  const rb = $('sc-reset');
  if (rb) {
    let armed = null;
    const label = rb.textContent;
    rb.addEventListener('click', () => {
      if (!armed) {
        rb.textContent = 'Confirmer : tout effacer ?'; rb.classList.add('armed');
        armed = setTimeout(() => { armed = null; rb.textContent = label; rb.classList.remove('armed'); }, 4000);
        return;
      }
      clearTimeout(armed); armed = null;
      st = { solved: {} }; save(); paint();
      rb.textContent = 'Progression effacée'; rb.classList.remove('armed');
      setTimeout(() => { rb.textContent = label; }, 2000);
    });
  }
  paint();

  /* ======================================================================
     Navigateur simulé : la "cible" est une fonction JS, jamais le réseau.
     Le rendu se fait dans une iframe sandbox (origine opaque) : le HTML
     injecté par le joueur ne peut rien toucher sur ce site.
     ====================================================================== */
  const BRIDGE = `<script>(function(){
var P=function(m){parent.postMessage(Object.assign({__simb:1},m),'*')};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;e.preventDefault();P({t:'nav',href:a.getAttribute('href')})},true);
document.addEventListener('submit',function(e){e.preventDefault();var f=e.target,fields=[];
for(var i=0;i<f.elements.length;i++){var el=f.elements[i];if(!el.name)continue;
if(el.type==='file'){var x=el.files&&el.files[0];fields.push([el.name,{filename:x?x.name:'',type:x?(x.type||'application/octet-stream'):'application/octet-stream',size:x?x.size:0}])}
else if((el.type!=='checkbox'&&el.type!=='radio')||el.checked)fields.push([el.name,el.value])}
P({t:'submit',action:f.getAttribute('action')||'',method:(f.getAttribute('method')||'GET').toUpperCase(),enctype:f.enctype,fields:fields})},true);
})();<\/script>`;
  const REASON = { 200: 'OK', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error' };
  const BOUNDARY = '----WebKitFormBoundaryNHK26arena';

  function SimBrowser(el, opts) {
    const host = el.dataset.host, origin = 'http://' + host;
    el.innerHTML = `
      <div class="simb-bar">
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <button type="button" class="b-back" aria-label="Page précédente">←</button>
        <button type="button" class="b-reload" aria-label="Recharger">↻</button>
        <form class="simb-url"><span>${origin}</span><input aria-label="Adresse" spellcheck="false" autocomplete="off"></form>
        ${el.dataset.proxy ? '<label class="simb-proxy"><input type="checkbox"> Proxy</label>' : ''}
      </div>
      <div class="simb-intercept" hidden>
        <div class="hd">Requête interceptée : modifie-la puis transmets-la</div>
        <textarea spellcheck="false" aria-label="Requête HTTP brute"></textarea>
        <div class="act"><button type="button" class="btn primary b-fwd">Transmettre</button><button type="button" class="btn ghost b-drop">Abandonner</button></div>
      </div>
      <iframe sandbox="allow-scripts allow-forms" title="Instance simulée" referrerpolicy="no-referrer"></iframe>
      <div class="simb-status" aria-live="polite"></div>`;
    const q = s => el.querySelector(s);
    const frame = q('iframe'), urlIn = q('.simb-url input'), status = q('.simb-status');
    const proxy = q('.simb-proxy input'), icpt = q('.simb-intercept'), raw = q('.simb-intercept textarea');
    let cur = '/', hist = [], pending = null;

    const toPath = s => {
      s = s.trim();
      if (/^https?:\/\//i.test(s)) {
        const u = new URL(s);
        if (u.host !== host) return null;
        return u.pathname + u.search;
      }
      const u = new URL(s || '/', origin + cur);
      return u.pathname + u.search;
    };

    function rawOf(req) {
      const head = `${req.method} ${req.path} HTTP/1.1\nHost: ${host}\nUser-Agent: Mozilla/5.0 (NHK26 Arena)\nReferer: ${origin}${cur}\n`;
      if (req.method === 'GET') return head + '\n';
      if (req.enctype === 'multipart/form-data') {
        let body = '';
        for (const [n, v] of req.fields) {
          body += `--${BOUNDARY}\nContent-Disposition: form-data; name="${n}"` +
            (typeof v === 'object' ? `; filename="${v.filename.replace(/"/g, '%22')}"\nContent-Type: ${v.type}\n\n[contenu du fichier : ${v.size} octets]\n` : `\n\n${v}\n`);
        }
        return head + `Content-Type: multipart/form-data; boundary=${BOUNDARY}\n\n${body}--${BOUNDARY}--\n`;
      }
      return head + 'Content-Type: application/x-www-form-urlencoded\n\n' + new URLSearchParams(req.fields.filter(f => typeof f[1] !== 'object')).toString() + '\n';
    }

    function parseRaw(text) {
      const lines = text.replace(/\r/g, '').split('\n');
      const m = /^([A-Z]+)\s+(\S+)/.exec(lines[0] || '');
      if (!m) return null;
      const req = { method: m[1], path: m[2], fields: [], enctype: '' };
      const sep = lines.indexOf('');
      const headers = lines.slice(1, sep < 0 ? undefined : sep).join('\n'), body = sep < 0 ? '' : lines.slice(sep + 1).join('\n');
      if (/multipart\/form-data/i.test(headers)) {
        req.enctype = 'multipart/form-data';
        const re = /Content-Disposition:\s*form-data;\s*name="([^"]*)"(?:;\s*filename=(?:"((?:\\.|[^"\\])*)"|([^;\n]*)))?/gi;
        let p;
        while ((p = re.exec(body))) {
          if (p[2] !== undefined || p[3] !== undefined) req.fields.push([p[1], { filename: (p[2] !== undefined ? p[2].replace(/\\(.)/g, '$1') : p[3].trim()), type: '', size: 0 }]);
          else req.fields.push([p[1], '']);
        }
      } else if (body.trim()) {
        req.enctype = 'application/x-www-form-urlencoded';
        for (const [k, v] of new URLSearchParams(body.trim())) req.fields.push([k, v]);
      }
      return req;
    }

    async function respond(req) {
      const u = new URL(req.path, origin);
      req.pathname = u.pathname; req.query = u.searchParams;
      try { return await opts.handle(req); }
      catch (err) { console.error(err); return { status: 500, body: '<h1>500 Internal Server Error</h1>' }; }
    }

    function render(req, res) {
      cur = req.path; urlIn.value = req.path;
      const type = res.type || 'text/html; charset=UTF-8';
      const body = /^text\/html/.test(type) ? res.body : '<pre style="white-space:pre-wrap;font:13px monospace;margin:8px">' +
        res.body.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])) + '</pre>';
      frame.srcdoc = BRIDGE + body;
      status.textContent = `${req.method} ${req.path} · ${res.status} ${REASON[res.status] || ''} · ${type.split(';')[0]}`;
    }

    async function go(req, push = true) {
      if (proxy && proxy.checked) {
        pending = { push };
        raw.value = rawOf(req); icpt.hidden = false; raw.focus();
        status.textContent = 'Requête en attente dans le proxy…';
        return;
      }
      if (push && cur !== req.path) hist.push(cur);
      render(req, await respond(req));
    }

    q('.b-fwd').addEventListener('click', async () => {
      const req = parseRaw(raw.value);
      if (!req) { status.textContent = 'Requête illisible : la première ligne doit être « MÉTHODE /chemin HTTP/1.1 ».'; return; }
      icpt.hidden = true;
      if (pending && pending.push && cur !== req.path) hist.push(cur);
      pending = null;
      render(req, await respond(req));
    });
    q('.b-drop').addEventListener('click', () => { icpt.hidden = true; pending = null; status.textContent = 'Requête abandonnée.'; });

    q('.simb-url').addEventListener('submit', e => {
      e.preventDefault();
      const p = toPath(urlIn.value);
      if (p === null) { status.textContent = `Hors périmètre : cette instance ne répond que sur ${host}.`; return; }
      go({ method: 'GET', path: p, fields: [] });
    });
    q('.b-reload').addEventListener('click', () => go({ method: 'GET', path: cur, fields: [] }, false));
    q('.b-back').addEventListener('click', () => { if (hist.length) go({ method: 'GET', path: hist.pop(), fields: [] }, false); });

    window.addEventListener('message', e => {
      if (e.source !== frame.contentWindow || !e.data || !e.data.__simb) return;
      const d = e.data;
      if (d.t === 'nav') {
        const p = toPath(String(d.href));
        if (p === null) { status.textContent = 'Lien externe ignoré.'; return; }
        go({ method: 'GET', path: p, fields: [] });
      } else if (d.t === 'submit') {
        const p = toPath(String(d.action || cur)) || cur;
        const fields = Array.isArray(d.fields) ? d.fields : [];
        if (d.method === 'POST') go({ method: 'POST', path: p, fields, enctype: d.enctype });
        else {
          const u = new URL(p, origin);
          for (const [k, v] of fields) if (typeof v !== 'object') u.searchParams.append(k, v);
          go({ method: 'GET', path: u.pathname + u.search, fields: [] });
        }
      }
    });

    go({ method: 'GET', path: opts.home || '/', fields: [] }, false);

    /* API console : rejoue une requête sans passer par l'affichage ni le proxy */
    return {
      request: async (method, path, fields = [], enctype = '') => {
        const req = { method, path: toPath(path) || '/', fields, enctype };
        const res = await respond(req);
        return { status: res.status, body: res.body };
      }
    };
  }

  window.NHK = { sha, decrypt, SimBrowser, escape: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c])) };
})();
