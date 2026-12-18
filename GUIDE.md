# Guide du site — mémo perso

Comment fonctionne mon portfolio et comment le modifier avec GitHub.

---

## 1. Comment ça marche

- Le site est **statique** (que du HTML/CSS/JS) et hébergé **gratuitement par GitHub Pages**.
- Dépôt : `N0culus/N0culus.github.io` · En ligne : <https://n0culus.github.io>
- **Dès que je `push` sur la branche `main`, le site se met à jour tout seul** (compter 1 à 2 min).
- Pas de build, pas de serveur : un fichier `.html` = une page.

---

## 2. Où se trouve quoi

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | Page d'accueil (hero, à propos, parcours, compétences, projets, contact) |
| `formation-*.html` | Pages BTS / Bachelor / Manager |
| `entreprise-alternance.html` | Page alternance Absys |
| `ctf.html` | Page CTF |
| `documentation.html` | Bibliothèque de docs (filtres) |
| `aide-memoire.html` + `memo-*.html` | Index des fiches mémo + les fiches |
| `writeup-*.html`, `vps-*.html` | Write-ups HTB et docs VPS |
| `style.css` | **Tout le design** (couleurs, polices, mise en page) |
| `en/` | Version anglaise de 6 pages (accueil, alternance, BTS, Bachelor, Manager, CTF) |
| `fonts/` | Polices hébergées sur le site (Archivo, IBM Plex Mono, Orbitron) + leurs licences OFL. Déclarées en haut de `style.css` |
| `mentions-legales.html`, `en/legal.html` | Mentions légales et politique de confidentialité (lien dans le footer de toutes les pages) |
| `script.js` | Menu mobile, compteurs, frise, formulaire, zoom des images |
| `img/` | Photos, logos, vignettes (`img/photo.webp` = ma photo, `photo-96.webp` = logo de la nav, `favicon.png`, `og-photo.jpg` = aperçu des liens partagés) |
| `docs/` | Fichiers à télécharger (`CV_leo_GAUTHIER.pdf` en français, `CV_anglais_portfolio.pdf` en anglais pour `en/`) |

---

## 3. Modifier le site avec GitHub (l'essentiel)

Le cycle est **toujours le même** :

```bash
# 1. (si je travaille sur plusieurs machines) récupérer la dernière version
git pull

# 2. ... je modifie mes fichiers ...

# 3. voir ce que j'ai changé
git status          # liste des fichiers modifiés
git diff            # détail des changements

# 4. enregistrer (commit) avec un message clair
git add -A                      # prendre tous les changements
git commit -m "Ce que j'ai fait"

# 5. publier en ligne
git push
```

➡️ Après le `push`, j'attends 1-2 min puis je recharge <https://n0culus.github.io>.

---

## 4. Voir le site AVANT de publier (en local)

- **Le plus simple** : double-cliquer sur `index.html` pour l'ouvrir dans le navigateur.
- **Mieux** (certaines choses marchent mieux avec un vrai serveur) :

```bash
cd ~/N0culus.github.io
python3 -m http.server 8000
# puis ouvrir http://localhost:8000 dans le navigateur
```

👉 Toujours jeter un œil en local avant de `push`.

---

## 5. Modifs courantes : où toucher ?

- **Changer un texte** → ouvrir la page `.html` concernée, modifier le texte entre les balises.
- **Changer ma photo** → régénérer `img/photo.webp`, `img/photo-96.webp`, `img/favicon.png` et `img/og-photo.jpg` (mêmes noms). Préférer le WebP pour les images (5 à 10 fois plus léger que le PNG).
- **Changer une couleur / police** → dans `style.css`, tout en haut, bloc `:root { ... }` (les `--...`).
- **Ajouter un projet (accueil)** → dans `index.html`, section `#projets` : copier un bloc `<a class="card" …>`. Les projets en entreprise vont sur `entreprise-alternance.html`.
- **Ajouter une doc** → ajouter une ligne `<a class="doc" ...>` dans `documentation.html`.
- **Ajouter une fiche mémo** → copier un `memo-*.html` existant, et l'ajouter dans `aide-memoire.html`.

> En cas de doute, je copie un bloc qui existe déjà et je le modifie : c'est le plus sûr.

---

## 6. Version anglaise (`en/`)

- Seules **6 pages** sont traduites : `en/index.html`, `en/entreprise-alternance.html`, `en/formation-bts.html`, `en/formation-bachelor.html`, `en/formation-manager.html`, `en/ctf.html`.
- Le reste (documentation, fiches mémo, arène, challenges, writeup) reste **en français** : les pages anglaises y renvoient avec la mention « in French ».
- Le bouton **FR / EN** est dans la nav (`<li class="lang">`). Une page française sans traduction renvoie vers `en/index.html`.
- Dans `en/`, les chemins remontent d'un dossier : `../style.css`, `../img/…`, `../script.js`, `../documentation.html`.
- ⚠️ **Quand je modifie une de ces 6 pages en français, je reporte la modif dans sa version anglaise** (sinon les deux versions divergent).
- Le formulaire de contact affiche ses messages en anglais tout seul sur les pages `lang="en"` (géré dans `script.js`).

## 7. Référencement Google

- Le site est **indexable** : plus de `noindex` (sauf la page 404). `robots.txt` autorise tout, sauf les CV (`/docs/CV_…`, pour ne pas exposer mes coordonnées dans Google).
- `sitemap.xml` liste toutes les pages. **Quand j'ajoute une page**, j'ajoute un bloc `<url>` dans `sitemap.xml` et une balise `<link rel="canonical" href="https://n0culus.github.io/ma-page.html">` dans son `<head>`.
  - Dans chaque bloc `<url>`, l'ordre est imposé : `<loc>`, puis `<lastmod>`, puis les `<xhtml:link>` **en dernier** (sinon Google refuse le sitemap : « Impossible de lire le sitemap »). Vérification : `xmllint --noout sitemap.xml`.
  - Ajouter aussi l'adresse de la page, seule sur une ligne, dans `sitemap.txt` (sitemap de secours).
- Chaque titre de page contient « Léo Gauthier » : je garde ce principe pour les nouvelles pages.
- L'accueil (FR et EN) contient un bloc `application/ld+json` qui décrit qui je suis à Google (nom, poste, liens LinkedIn/GitHub/HTB). À mettre à jour si je change de poste.
- Suivi : Google Search Console (positions, pages indexées, erreurs).
- **Nouvelle page** : mettre le lien « Mentions légales & confidentialité » dans son footer (copier celui d'une page existante), et **pas** de lien vers Google Fonts (les polices sont chargées par `style.css`).
- **Messages du formulaire** : je les supprime de Formspree et de ma boîte mail **au plus tard 12 mois** après le dernier échange (c'est ce qu'annonce la page de confidentialité).

## 8. Règles d'or

1. **Un commit = une idée**, avec un message clair (ex. `"Mise à jour page CTF"`).
2. **Pull avant de commencer** si je bosse sur 2 ordis, pour éviter les conflits.
3. **Tester en local** avant de `push`.
4. Les pages `.html` restent **à la racine**, les images dans `img/`.
5. Ne pas mettre d'infos sensibles (identifiants, IP de clients) : le dépôt est **public**.

---

## 9. Rattraper une erreur

```bash
# annuler mes modifs d'un fichier AVANT de commit
git checkout -- nom-du-fichier.html

# annuler le dernier commit PAS ENCORE poussé (je garde mes modifs)
git reset --soft HEAD~1

# voir l'historique
git log --oneline
```

> Si c'est déjà poussé et cassé : pas de panique, on peut revenir à une version précédente. Dans ce cas, je demande de l'aide plutôt que de bricoler.

---

## 10. Sauvegarde automatique du site

Le site est déjà présent à 3 endroits : **mon PC**, **GitHub** et **le site en ligne**. En plus, une sauvegarde complète part **automatiquement sur mon Google Drive**.

- **Quoi** : un `git bundle` = tout le site **+ tout l'historique** dans un seul fichier.
- **Où** : `GoogleDrive/Sauvegardes-site-portfolio/` (sur mon PC, remonte sur Drive).
- **Quand** : tout seul **chaque dimanche ~20h** (se rattrape si le PC était éteint).
- **Rotation** : les **8 dernières** sauvegardes sont gardées, les plus vieilles s'effacent seules.

```bash
# Lancer une sauvegarde tout de suite (sans attendre dimanche)
systemctl --user start sauvegarde-portfolio.service

# Voir quand aura lieu la prochaine
systemctl --user list-timers sauvegarde-portfolio.timer
```

**Restaurer** le site depuis une sauvegarde (si besoin un jour) :

```bash
git clone ~/GoogleDrive/Sauvegardes-site-portfolio/portfolio-AAAA-MM-JJ.bundle site-restaure
```

> Fichiers de config (hors dépôt, à ne pas committer) : le script `~/.local/bin/sauvegarde-portfolio.sh` et la tâche `~/.config/systemd/user/sauvegarde-portfolio.{service,timer}`.

---

## 11. Aide-mémoire express

```bash
git pull                     # récupérer la dernière version
git status                   # qu'est-ce qui a changé ?
git add -A                   # préparer tous les changements
git commit -m "message"      # enregistrer
git push                     # publier en ligne
```
