# Portfolio — Valentin Le Marie

Site personnel publié sur **https://valentinlemariegit.github.io/**.

Site **statique** généré par [Jekyll](https://jekyllrb.com/) et hébergé gratuitement par **GitHub Pages** :
aucun serveur ni base de données à maintenir. À chaque `git push` sur la branche `main`,
GitHub reconstruit et republie le site automatiquement, en une à deux minutes.

---

## 1. Structure du projet

```
valentinlemarieGit.github.io/
├── _config.yml              Réglages généraux : titre, URL, e-mail, GitHub, LinkedIn, chemin du CV
├── _data/                   LE CONTENU (fichiers texte YAML, faciles à modifier)
│   ├── profil.yml           Accroche, présentation, domaines, langues, qualités, intérêts
│   ├── experiences.yml      Expériences professionnelles
│   ├── formations.yml       Diplômes et formations
│   ├── competences.yml      Compétences et leurs sources (Pro / Formation / Perso)
│   └── navigation.yml       Liens du menu
├── _projets/                UN FICHIER MARKDOWN = UN PROJET
│   ├── network-manager.md
│   └── maisons-rascol.md
├── _layouts/                Gabarits de page
│   ├── default.html         Squelette commun (en-tête, pied de page)
│   ├── page.html            Pages intérieures (bandeau sombre + contenu)
│   └── projet.html          Page détaillée d'un projet (fiche technique)
├── _includes/               Morceaux réutilisables
│   ├── head.html            Balises <head> : SEO, favicon, CSS, polices
│   ├── header.html          En-tête et menu
│   ├── footer.html          Pied de page
│   ├── projet-card.html     Carte de projet (accueil et page Projets)
│   ├── architecture.html    Schéma en couches d'un projet
│   ├── captures.html        Galerie de captures d'un projet
│   └── icon.html            Icônes SVG
├── assets/
│   ├── css/main.css         Toute la mise en forme (couleurs en variables en haut du fichier)
│   ├── js/main.js           Menu mobile, animations, filtre des compétences
│   ├── img/                 Favicon PNG, image de partage, images des projets
│   └── cv/                  CV au format PDF
├── index.html               Accueil
├── a-propos.html            Parcours et formations
├── competences.html         Compétences
├── projets.html             Liste des projets
├── contact.html             Contact
├── 404.html                 Page « introuvable »
├── favicon.svg              Icône de l'onglet
├── cv-source/cv-public.html Source du CV public (non publiée, sert à générer le PDF)
└── Gemfile                  Dépendances Ruby, pour la prévisualisation locale
```

**Principe :** le **contenu** est dans `_data/` et `_projets/`, la **présentation** est dans
`_layouts/`, `_includes/` et `assets/`. Pour mettre à jour le site, on modifie presque
toujours le contenu seul, sans toucher au HTML.

---

## 2. Modifications courantes

### Ajouter une expérience
Ouvrir `_data/experiences.yml`, copier un bloc complet (de `- poste:` jusqu'à la dernière
mission), le coller **en haut** de la liste et l'adapter.

> ⚠️ En YAML, l'indentation compte : utiliser des espaces (jamais de tabulations) et
> respecter l'alignement des blocs existants. Une valeur qui contient `:` ou `#`
> doit être mise entre guillemets.

### Ajouter une compétence
Dans `_data/competences.yml`, ajouter une ligne dans le bon groupe :
```yaml
      - { nom: "Docker", sources: [perso] }
```
Sources possibles : `pro`, `formation`, `perso` (une ou plusieurs).

### Ajouter un projet
1. Copier `_projets/maisons-rascol.md` sous un nouveau nom, par exemple `_projets/mon-projet.md`.
   Le nom du fichier donne l'adresse de la page : `/projets/mon-projet/`.
2. Modifier l'en-tête (entre les `---`) : `title`, `resume`, `technologies`, `ordre`,
   `vedette` (`true` pour l'afficher sur l'accueil), `depot`, `demo`...
3. Créer le dossier `assets/img/projets/mon-projet/` et y mettre les images.
4. Rédiger le texte en Markdown sous l'en-tête.

Le projet apparaît automatiquement dans la page Projets, et sur l'accueil si `vedette: true`.

### Remplacer les captures d'écran de Maisons Rascol
Les images actuelles sont des emplacements réservés. Pour les remplacer :
1. Faire des captures de l'application (format paysage, idéalement 1600 × 1000 px).
2. Les enregistrer dans `assets/img/projets/maisons-rascol/` (format `.png`, `.jpg` ou `.webp`).
3. Dans `_projets/maisons-rascol.md`, mettre à jour `couverture` et la liste `captures`
   (chemin + légende de chaque image).

Conseil : compresser les images (par exemple avec [Squoosh](https://squoosh.app/)) pour
que le site reste rapide.

### Mettre à jour le CV
Le CV public est généré à partir de `cv-source/cv-public.html` (ce fichier n'est pas publié).

1. Modifier le texte dans `cv-source/cv-public.html`.
2. Régénérer le PDF avec Microsoft Edge, depuis le dossier du site :
   ```powershell
   $edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
   $src  = "file:///" + ((Resolve-Path "cv-source\cv-public.html").Path -replace "\\","/")
   & $edge --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 "--print-to-pdf=$PWD\assets\cv\CV-Valentin-Le-Marie.pdf" $src
   ```
   Vérifier ensuite que le PDF tient sur une seule page.
3. Modifier la date `mis_a_jour` dans `_config.yml`.

On peut aussi remplacer directement `assets/cv/CV-Valentin-Le-Marie.pdf` par un autre PDF,
en gardant **exactement** ce nom de fichier.

> 🔒 Le CV publié doit rester une version **publique** : sans adresse postale, sans numéro
> de téléphone et sans date de naissance ni âge.

### Ajouter LinkedIn
Dans `_config.yml`, renseigner `linkedin: "votre-identifiant"`. Le lien apparaît
automatiquement dans le pied de page et sur la page Contact.

### Changer les couleurs
Toutes les couleurs sont définies en haut de `assets/css/main.css`, dans le bloc `:root`.

---

## 3. Prévisualiser le site sur son ordinateur (Windows)

Ce n'est pas obligatoire : on peut aussi modifier les fichiers et pousser directement sur
GitHub. Mais c'est plus confortable pour vérifier une modification avant de la publier.

### Installation (une seule fois)
1. Télécharger **Ruby+Devkit 3.3** (version x64) sur https://rubyinstaller.org/downloads/
   et l'installer avec les options par défaut. À la fin, laisser cocher
   « Run 'ridk install' », puis choisir l'option **3** (MSYS2 and MINGW development toolchain).
2. Ouvrir un nouveau terminal PowerShell dans le dossier du site et lancer :
   ```powershell
   gem install bundler
   bundle install
   ```

### Lancer la prévisualisation
```powershell
bundle exec jekyll serve --livereload
```
Ouvrir ensuite http://localhost:4000 dans le navigateur. La page se recharge à chaque
enregistrement d'un fichier (sauf `_config.yml` : arrêter avec `Ctrl+C` et relancer).

---

## 4. Publier avec GitHub Pages

### Première publication
1. Sur GitHub, créer un dépôt **public** nommé exactement **`valentinlemarieGit.github.io`**.
   Ne cocher aucune option d'initialisation (pas de README, pas de .gitignore).
2. Dans le dossier du site :
   ```powershell
   git init -b main
   git add .
   git commit -m "Première version du portfolio"
   git remote add origin https://github.com/valentinlemarieGit/valentinlemarieGit.github.io.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages**, puis *Source* : **Deploy from a branch**,
   *Branch* : **main** et dossier **/ (root)**, puis **Save**.
4. Attendre une à deux minutes. L'avancement est visible dans l'onglet **Actions** du dépôt.
   Le site est ensuite en ligne sur https://valentinlemariegit.github.io/.

### Mettre à jour le site
```powershell
git add .
git commit -m "Ajout du projet X"
git push
```
Le site est republié automatiquement.

### En cas de problème
- **Le site ne se met pas à jour :** onglet **Actions** du dépôt. Une croix rouge indique une
  erreur de construction ; le journal donne le fichier et la ligne concernés (souvent une
  erreur d'indentation YAML).
- **Ancienne version affichée :** vider le cache du navigateur (`Ctrl+F5`).

---

## 5. Choix techniques

| Besoin | Solution |
|---|---|
| Hébergement gratuit, sans serveur | GitHub Pages |
| Pages générées à partir de données | Jekyll (intégré à GitHub Pages) |
| SEO, Open Graph, Twitter Cards | Plugin `jekyll-seo-tag` |
| Plan du site pour les moteurs de recherche | Plugin `jekyll-sitemap` |
| Mise en forme | Un seul fichier CSS, sans framework |
| Interactions | JavaScript natif (≈ 100 lignes) ; le site reste utilisable sans JavaScript |
| Polices | IBM Plex Sans et IBM Plex Mono (Google Fonts) |
| Icônes | SVG en ligne (Lucide, licence ISC) |
| Accessibilité | Contrastes AA, navigation au clavier, lien d'évitement, prise en compte de « réduire les animations » |
