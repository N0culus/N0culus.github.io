/* Service simulé de « Back to the Pwn-ture » : remplace `nc <hôte> 1234`.
   Le comportement d'entrée reproduit scanf("%d %d") du binaire. Le flag n'est
   déchiffrable qu'avec les valeurs calculées attendues : rien à lire ici. */
(function () {
  'use strict';
  const el = document.getElementById('term');
  if (!el || !window.NHK || !window.CONVECTEUR) return;
  const { decrypt } = window.NHK;
  const target = el.dataset.target;

  el.innerHTML = `<div class="term-out" role="log" aria-live="polite"></div>
    <form class="term-in"><span aria-hidden="true">›</span><input aria-label="Entrée envoyée au service" spellcheck="false" autocomplete="off" autocapitalize="off"></form>
    <button type="button" class="btn ghost term-re" hidden>Se reconnecter</button>`;
  const out = el.querySelector('.term-out'), form = el.querySelector('.term-in'), inp = form.querySelector('input'), re = el.querySelector('.term-re');

  const line = (text, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = text; out.appendChild(d); out.scrollTop = out.scrollHeight; };

  /* scanf("%d %d") sur un flux : 'need' = attendre d'autres données, 'fail' = échec de correspondance. */
  function scanInt(buf, pos) {
    while (pos < buf.length && /\s/.test(buf[pos])) pos++;
    if (pos >= buf.length) return { s: 'need' };
    const m = /^[+-]?\d+/.exec(buf.slice(pos));
    if (!m) return /^[+-]$/.test(buf.slice(pos)) ? { s: 'need' } : { s: 'fail' };
    let v = BigInt(m[0]);
    const MAX = (1n << 63n) - 1n, MIN = -(1n << 63n);
    v = v > MAX ? MAX : v < MIN ? MIN : v;                // strtol borne à LONG_MAX/LONG_MIN…
    return { s: 'ok', v: Number(BigInt.asIntN(32, v)), pos: pos + m[0].length }; // …puis tronqué en int
  }
  function scan2(buf, pos) {
    const a = scanInt(buf, pos); if (a.s !== 'ok') return a;
    const b = scanInt(buf, a.pos); if (b.s !== 'ok') return b;
    return { s: 'ok', v: [a.v, b.v], pos: b.pos };
  }

  const speed = (a, b) => (((Math.imul(a, 4) + Math.imul(b, 7)) | 0) + ((a - b) | 0)) | 0;
  const power = (c, d) => (((Math.imul(c, 9) + Math.imul(d, 2)) | 0) + ((d + c) | 0)) | 0;

  let buf, pos, step, vals, busy;
  function connect(focus) {
    out.textContent = '';
    line(`$ nc ${target}`, 'cmd');
    buf = ''; pos = 0; step = 0; vals = []; busy = false;
    form.hidden = false; re.hidden = true; inp.value = ''; if (focus) inp.focus({ preventScroll: true });
    line('Entrer les paramètres pour atteindre la vitesse nécessaire:');
  }
  function close(msg) {
    if (msg) line(msg, 'sys');
    line('[connexion fermée par le serveur]', 'sys');
    form.hidden = true; re.hidden = false;
  }

  async function pump() {
    while (step < 2) {
      const r = scan2(buf, pos);
      if (r.s === 'need') return;
      if (r.s === 'fail') return close();
      vals.push(...r.v); pos = r.pos; step++;
      if (step === 1) line('Entrer les paramètres pour obtenir la puissance requise:');
    }
    busy = true; form.hidden = true;
    const key = `${speed(vals[0], vals[1])}|${power(vals[2], vals[3])}`;
    const flag = await decrypt(key, window.CONVECTEUR.blob, window.CONVECTEUR.iters);
    if (flag) { line('Voyage dans le temps réussi !', 'ok'); line('FLAG: ' + flag, 'ok'); }
    else line('Voyage dans le temps échoué...');
    close();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (busy) return;
    line(inp.value, 'in');
    buf += inp.value + '\n'; inp.value = '';
    pump();
  });
  re.addEventListener('click', () => connect(true));
  connect(false);
})();
