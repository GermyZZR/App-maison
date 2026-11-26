# App Maison

Application familiale de planification du quotidien (repas, courses, agenda, défis, frigo, maison), pensée pour une tablette fixée au frigo et pour les téléphones de la famille.

## Organisation
- `site/` : l'application prête à l'emploi (publiée telle quelle par Netlify).
- `netlify/functions/` : petits services serveur
  - `recette` : import d'une recette depuis un lien (données schema.org),
  - `image` : récupération de la photo de la recette importée,
  - `ics` : lecture d'un agenda Google (adresse secrète iCal),
  - `push` : notifications sur les téléphones (clés créées automatiquement, stockage Netlify Blobs).
- `source/` : sources de l'application et script de construction (`build.py`), plus les tests.

## Mise en ligne
Netlify → « Add new site » → « Import an existing project » → GitHub → `app-maison`.
Tout est déjà réglé par `netlify.toml` : il suffit de cliquer sur « Deploy ».

Chaque modification poussée sur la branche `main` est publiée automatiquement.
