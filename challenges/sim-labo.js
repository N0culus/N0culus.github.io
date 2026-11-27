/* Instance simulée de « Fichiers sensibles du labo » (Flask + MariaDB).
   Routes identiques à app.py. Chaque dossier est chiffré avec une clé dérivée
   de son id : il faut réellement interroger les id pour lire les dossiers. */
(function () {
  'use strict';
  const el = document.getElementById('simb');
  if (!el || !window.NHK || !window.LABO_DB) return;
  const { decrypt, escape, SimBrowser } = window.NHK;

  const CSS = `body{background:#0e1525;color:#e1e8f0;font-family:Arial,sans-serif;margin:0;padding:0}
.container{width:60%;margin:60px auto;background:#1c2537;padding:30px;border-radius:8px;box-shadow:0 0 10px #00000055}
@media(max-width:600px){.container{width:auto;margin:20px}}
h1,h2{color:#5eb3ff}
.hint{margin-top:20px;padding:10px;background:#24324a;border-left:4px solid #5eb3ff;border-radius:4px}`;

  const tpl = (title, inner) => `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <style>${CSS}</style>
</head>
<body>
<div class="container">
${inner}
</div>
</body>
</html>`;

  const INDEX = tpl('Laboratoire des Scientifiques', `    <h1>Laboratoire Central de Recherche</h1>
    <p>
    Bienvenue sur le portail interne du laboratoire.
    <br>
    Seuls les membres autorisés peuvent accéder aux rapports.
    </p>
    <p class="hint">
    Accès restreint / navigation interne requise.
    </p>`);
  const INTER = tpl('Dossier Scientifique', `    <h2>Accès intermédiaire détecté. Aucune donnée confidentielle n'a été déverrouillée pour votre session.</h2>`);
  const AUCUN = tpl('Dossier Scientifique', `    <h2>Page de scientifique inexistante.</h2>`);
  const LAB = u => tpl('Dossier Scientifique', `    <h2>Dossier de ${escape(u.username)}</h2>

    <p><strong>Informations :</strong><br>
    ${escape(u.secret_note)}
    </p>`);
  const werk = (code, title, msg) => `<!doctype html>
<html lang=en>
<title>${code} ${title}</title>
<h1>${title}</h1>
<p>${msg}</p>
`;
  const NOT_FOUND = werk(404, 'Not Found', 'The requested URL was not found on the server. If you entered the URL manually please check your spelling and try again.');
  const NOT_ALLOWED = werk(405, 'Method Not Allowed', 'The method is not allowed for the requested URL.');

  /* « WHERE id=%s » avec une chaîne : MySQL convertit le préfixe numérique (' 7', '7abc', '1e2'…). */
  function mysqlNumber(s) {
    const m = /^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s);
    return m ? parseFloat(m[0]) : 0;
  }

  async function lab(req) {
    const id = req.query.get('id');
    if (!id) return { status: 200, body: INTER };
    const n = mysqlNumber(id);
    if (!Number.isInteger(n) || n < 1 || n > window.LABO_DB.length) return { status: 200, body: AUCUN };
    const json = await decrypt('labo:' + n, window.LABO_DB[n - 1], 1000);
    return { status: 200, body: json ? LAB(JSON.parse(json)) : AUCUN };
  }

  async function handle(req) {
    const p = req.pathname, routes = { '/': 1, '/lab': 1, '/static/style.css': 1 };
    if (!routes[p]) return { status: 404, body: NOT_FOUND };
    if (req.method !== 'GET' && req.method !== 'HEAD') return { status: 405, body: NOT_ALLOWED };
    if (p === '/') return { status: 200, body: INDEX };
    if (p === '/static/style.css') return { status: 200, body: CSS, type: 'text/css; charset=utf-8' };
    return lab(req);
  }

  const sb = SimBrowser(el, { handle });
  window.instance = { get: path => sb.request('GET', path) };
  console.info('%cInstance « Fichiers sensibles du labo »', 'font-weight:bold', "\n  await instance.get('/')  →  {status, body}");
})();
