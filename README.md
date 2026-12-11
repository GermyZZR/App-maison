# App Maison

Application familiale de planification du quotidien (repas, courses, agenda, défis, frigo, maison), pensée pour une tablette fixée au frigo et pour les téléphones de la famille.

## Organisation
- `docs/` : l'application prête à l'emploi, publiée par **GitHub Pages** : https://germyzzr.github.io/App-maison/
- `redirect/` : page publiée sur l'ancienne adresse Netlify, qui renvoie vers la nouvelle.
- `netlify/functions/` : petits services serveur
  - `recette` : import d'une recette depuis un lien (données schema.org),
  - `image` : récupération de la photo de la recette importée,
  - `ics` : lecture d'un agenda Google (adresse secrète iCal),
  - `push` : notifications sur les téléphones (clés créées automatiquement, stockage Netlify Blobs).
- `source/` : sources de l'application et script de construction (`build.py`), plus les tests.

## Mise en ligne
- **L'app** : GitHub → Settings → Pages → « Deploy from a branch », branche `main`, dossier `/docs`. Chaque modification poussée est publiée gratuitement, sans limite.
- **Les services** (`/api/*`) restent sur Netlify (maisonzzr.netlify.app). Grâce à la règle `ignore` de `netlify.toml`, Netlify ne republie que si `netlify/` change : l'offre gratuite ne permet que 20 publications par mois.
