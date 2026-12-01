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
| `script.js` | Menu mobile, projets de l'accueil, zoom des images |
| `img/` | Photos, logos, vignettes (`img/photo.png` = ma photo) |
| `docs/` | Fichiers à télécharger (CV en PDF) |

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
- **Changer ma photo** → remplacer le fichier `img/photo.png` (garder le même nom).
- **Changer une couleur / police** → dans `style.css`, tout en haut, bloc `:root { ... }` (les `--...`).
- **Ajouter un projet (accueil)** → dans `script.js`, tableau `projects`.
- **Ajouter une doc** → ajouter une ligne `<a class="doc" ...>` dans `documentation.html`.
- **Ajouter une fiche mémo** → copier un `memo-*.html` existant, et l'ajouter dans `aide-memoire.html`.

> En cas de doute, je copie un bloc qui existe déjà et je le modifie : c'est le plus sûr.

---

## 6. Règles d'or

1. **Un commit = une idée**, avec un message clair (ex. `"Mise à jour page CTF"`).
2. **Pull avant de commencer** si je bosse sur 2 ordis, pour éviter les conflits.
3. **Tester en local** avant de `push`.
4. Les pages `.html` restent **à la racine**, les images dans `img/`.
5. Ne pas mettre d'infos sensibles (identifiants, IP de clients) : le dépôt est **public**.

---

## 7. Rattraper une erreur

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

## 8. Aide-mémoire express

```bash
git pull                     # récupérer la dernière version
git status                   # qu'est-ce qui a changé ?
git add -A                   # préparer tous les changements
git commit -m "message"      # enregistrer
git push                     # publier en ligne
```
