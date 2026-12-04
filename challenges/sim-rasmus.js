/* Instance simulée de « PHP n'est pas le bienvenu » (php:8.2-apache + SQLite).
   Reproduit upload.php : l'extension du nom de fichier envoyé est concaténée
   dans la requête, exécutée par un vrai SQLite (sql.js) dans le navigateur. */
(async function () {
  'use strict';
  const el = document.getElementById('simb');
  if (!el || !window.NHK || !window.initSqlJs) return;
  const { decrypt, escape, SimBrowser } = window.NHK;
  const SQL = await initSqlJs({ locateFile: f => 'challenges/vendor/' + f });

  let db;
  function fresh() {
    db = new SQL.Database();
    db.run('CREATE TABLE pages (\n    id INTEGER PRIMARY KEY AUTOINCREMENT,\n    type TEXT,\n    content TEXT\n)');
    const ins = db.prepare('INSERT INTO pages (id, type, content) VALUES (?, ?, ?)');
    window.RASMUS_ROWS.forEach(r => ins.run(r));
    ins.free();
  }
  fresh();

  const FONT = '<style>@font-face { font-family: \'Orbitron\'; font-style: normal; font-weight: 400; font-display: swap; src: url(/fonts/orbitron-400-latin.woff2) format(\'woff2\'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; } @font-face { font-family: \'Orbitron\'; font-style: normal; font-weight: 600; font-display: swap; src: url(/fonts/orbitron-600-latin.woff2) format(\'woff2\'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }</style>';
  const INDEX = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Laboratoire de Rasmus Lerdorf</title>
    ${FONT}
    <style>
        body{margin:0;font-family:'Orbitron',sans-serif;background:linear-gradient(135deg,#0f2027,#203a43,#2c5364);color:#e0f7fa;display:flex;justify-content:center;align-items:center;min-height:100vh}
        .container{background:rgba(0,0,0,.7);padding:60px;border-radius:20px;box-shadow:0 0 40px #00e5ff;text-align:center;width:600px;max-width:calc(100% - 40px);box-sizing:border-box}
        h1{margin-bottom:20px;font-size:32px;color:#00e5ff}
        p{font-size:18px;opacity:.9}
        input[type="file"]{margin-top:30px;padding:15px;background:#112;border:2px solid #00e5ff;color:white;border-radius:8px;font-size:16px;width:80%}
        button{margin-top:30px;padding:15px 30px;border:none;background:#00e5ff;color:black;font-weight:bold;border-radius:8px;cursor:pointer;font-size:18px;transition:.3s}
        button:hover{background:#00bcd4;box-shadow:0 0 20px #00e5ff}
        .footer{margin-top:30px;font-size:14px;opacity:.7}
    </style>
</head>
<body>
    <div class="container">
        <h1>Laboratoire de Rasmus Lerdorf</h1>
        <p>Centre de téléversement expérimental</p>

        <form action="upload.php" method="POST" enctype="multipart/form-data">
            <input type="file" name="file">
            <br>
            <button type="submit">Uploader</button>
        </form>

        <div class="footer">
            Projet scientifique - Département PHP Research
        </div>
    </div>
</body>
</html>`;

  const RESULT = (query, result) => `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Résultat d'analyse</title>
    ${FONT}
    <style>
        body{margin:0;font-family:'Orbitron',sans-serif;background:radial-gradient(circle at center,#1c1c1c,#000);color:#00e5ff;display:flex;justify-content:center;align-items:center;min-height:100vh}
        .box{background:rgba(0,0,0,.85);padding:60px;border-radius:20px;box-shadow:0 0 40px #00e5ff;text-align:center;width:700px;max-width:calc(100% - 40px);box-sizing:border-box}
        h2{margin-bottom:30px;font-size:28px}
        .query{font-size:16px;color:#aaa;margin-bottom:30px;word-break:break-all}
        .result{font-size:22px;margin-top:30px;word-break:break-word}
        a{display:inline-block;margin-top:30px;color:#00e5ff;text-decoration:none;border:2px solid #00e5ff;padding:12px 25px;border-radius:8px;transition:.3s;font-size:16px}
    </style>
</head>
<body>

<div class="box">
    <h2>Analyse du fichier</h2>

    <div class="query">
        Requête exécutée : ${escape(query)}
    </div>

    <div class="result">
        ${result}
    </div>

    <a href="index.php">⬅ Retour au laboratoire</a>
</div>

</body>
</html>`;

  const phpMsg = (level, msg, line) => `<br />\n<b>${level}</b>:  ${msg} in <b>/var/www/html/upload.php</b> on line <b>${line}</b><br />\n`;
  const NOT_FOUND = `<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">
<html><head>
<title>404 Not Found</title>
</head><body>
<h1>Not Found</h1>
<p>The requested URL was not found on this server.</p>
<hr>
<address>Apache/2.4.62 (Debian) Server at ${el.dataset.host} Port 80</address>
</body></html>`;

  /* Comme PHP : le nom reçu est réduit à son basename (après le dernier / ou \),
     puis pathinfo(PATHINFO_EXTENSION) garde ce qui suit le dernier point. */
  const basename = n => n.split(/[\\/]/).pop();
  const extension = n => { const b = basename(n), i = b.lastIndexOf('.'); return i < 0 ? '' : b.slice(i + 1); };

  async function display(v) {
    if (v === null || v === undefined) return '';
    v = String(v);
    if (!v.startsWith('ENC:')) return v;
    const t = db.exec('SELECT type FROM pages WHERE content = ?', [v]);
    const type = t.length ? t[0].values[0][0] : '';
    return (await decrypt('pages:' + type, v.slice(4), 1000)) ?? '';
  }

  async function upload(req) {
    let pre = '', filename;
    const f = req.method === 'POST' ? req.fields.find(x => x[0] === 'file' && typeof x[1] === 'object') : null;
    if (!f) {
      pre += phpMsg('Warning', 'Undefined array key "file"', 4) + phpMsg('Warning', 'Trying to access array offset on value of type null', 4) +
        phpMsg('Deprecated', 'pathinfo(): Passing null to parameter #1 ($path) of type string is deprecated', 5);
      filename = '';
    } else filename = basename(f[1].filename || '');
    const ext = extension(filename);
    const query = `SELECT content FROM pages WHERE type='${ext}'`;
    let row;
    try {
      const stmt = db.prepare(query);          // comme PDO::query : seule la première instruction est exécutée
      row = stmt.step() ? stmt.get() : null;
      stmt.free();
    } catch (err) {
      const arg = query.length > 15 ? query.slice(0, 15) + '...' : query;
      return { status: 200, body: pre +`<br />\n<b>Fatal error</b>:  Uncaught PDOException: SQLSTATE[HY000]: General error: 1 ${escape(err.message)} in /var/www/html/upload.php:8\nStack trace:\n#0 /var/www/html/upload.php(8): PDO-&gt;query('${escape(arg)}')\n#1 {main}\n  thrown in <b>/var/www/html/upload.php</b> on line <b>8</b><br />\n` };
    }
    const result = row ? await display(row[0]) : 'Aucun résultat, essaye encore.';
    return { status: 200, body: pre + RESULT(query, result) };
  }

  async function handle(req) {
    const p = req.pathname;
    if (p === '/' || p === '/index.php') return { status: 200, body: INDEX };
    if (p === '/upload.php') return upload(req);
    return { status: 404, body: NOT_FOUND };
  }

  const sb = SimBrowser(el, { handle });
  window.instance = {
    get: path => sb.request('GET', path),
    upload: filename => sb.request('POST', '/upload.php', [['file', { filename: String(filename), type: 'application/octet-stream', size: 0 }]], 'multipart/form-data'),
    reset: () => { fresh(); return 'Base réinitialisée.'; }
  };
  console.info("%cInstance « PHP n'est pas le bienvenu »", 'font-weight:bold', '\n  await instance.get(\'/index.php\')\n  await instance.upload(\'nom.ext\')');
})();
