# Profile Studio

Application Next.js permettant d'éditer visuellement un profil GitHub.
L'utilisateur se connecte, édite son contenu, puis publie son README automatiquement
dans le dépôt `<login>/<login>`. La configuration est sauvegardée dans
`.profile-studio.json` sans base de données.

## Installation
1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL : `http://localhost:3000`
   - Callback URL : `http://localhost:3000/auth/callback`
2. `cp .env.example .env` et renseigner `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` et `SESSION_SECRET`
3. `npm install && npm run dev` (Node ≥ 20.6) puis ouvrir http://localhost:3000

## Déploiement public sur Vercel
L'application est un serveur Next.js, pas un site GitHub Pages. L'éditeur reste disponible sur `/`, avec un alias sur `/profil` ; aucun `basePath` exclusif n'est imposé. Une seule OAuth App GitHub peut être partagée par tous les utilisateurs GitHub : chaque personne se connecte avec son propre compte, et Profile Studio publie dans son dépôt `<login>/<login>`. Aucune base de données n'est nécessaire.

### Exemple avec `https://profil.vercel.app`
Remplacer `https://profil.vercel.app` par le domaine de production réellement attribué par Vercel si `profil.vercel.app` n'est pas disponible.

1. Pousser le projet sur GitHub, puis l'importer sur https://vercel.com/new.
2. Dans Vercel, choisir le framework Next.js, le dossier racine du projet et le build `npm run build`. Ajouter le domaine `profil.vercel.app` si le nom `profil` est disponible, sinon utiliser le domaine `*.vercel.app` fourni.
3. Créer une OAuth App GitHub : GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
   - **Homepage URL :** `https://profil.vercel.app`
   - **Authorization callback URL :** `https://profil.vercel.app/auth/callback`
   - L'app demande uniquement le scope `public_repo` ; aucun scope `repo` privé n'est nécessaire pour un profil GitHub public.
4. Dans les variables d'environnement Vercel, renseigner :
   - `GITHUB_CLIENT_ID` : Client ID de l'OAuth App
   - `GITHUB_CLIENT_SECRET` : Client Secret de l'OAuth App
   - `SESSION_SECRET` : secret aléatoire, par exemple généré avec `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `BASE_URL=https://profil.vercel.app` : URL publique de production, sans `/` final
   - Ne jamais committer `GITHUB_CLIENT_SECRET`, `SESSION_SECRET`, `.env` ni les valeurs des secrets.
5. Redéployer après avoir ajouté ou modifié les variables. Ouvrir `https://profil.vercel.app` : l'éditeur est disponible immédiatement ; la connexion GitHub n'est nécessaire que pour publier.
6. Cliquer sur **Se connecter avec GitHub**, autoriser l'app, modifier le profil, puis cliquer sur **Publier sur mon profil**. Après publication, rester sur l'éditeur et utiliser le lien **voir mon profil** affiché pour ouvrir la page GitHub.

### Ce que « mettre `/profil` derrière les liens Git » change réellement
- `https://profil.vercel.app/profil` sert la même éditeur que `https://profil.vercel.app/`. Les appels API restent sur `/api`, la connexion sur `/auth/login`, et la publication sur `/api/publish` de la même origine.
- Une personne entrée par `https://profil.vercel.app/profil` revient vers `/profil` après GitHub OAuth ; une personne entrée par `/` revient vers `/`. Une fois publié, le contenu reste sur la page courante.
- Pour utiliser Profile Studio, ouvrir `https://profil.vercel.app` ou `https://profil.vercel.app/profil`, **pas** `https://github.com/Fifaliana-andrianadison/profil.vercel.app`.
- Pour un utilisateur GitHub `Fifaliana-andrianadison`, le dépôt de profil à utiliser ou créer est `https://github.com/Fifaliana-andrianadison/Fifaliana-andrianadison`, avec `README.md` à sa racine. Le profil s'affiche sur `https://github.com/Fifaliana-andrianadison`.
- `https://github.com/Fifaliana-andrianadison/profil` ou `https://github.com/Fifaliana-andrianadison/profil.vercel.app` désignerait un dépôt ordinaire nommé `profil` ou `profil.vercel.app`, pas le README de profil.
- Pour mettre un lien vers Profile Studio depuis son profil GitHub, ajouter par exemple `[Éditer mon profil](https://profil.vercel.app/profil)`. Mais **Publier sur mon profil** remplace `README.md` du dépôt `<login>/<login>` par le contenu généré : sauvegarder un README existant avant publication.

### Sécurité et comportement après modification
- Les sessions sont chiffrées dans le cookie ; `SESSION_SECRET` doit rester secret et identique entre déploiements.
- `BASE_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` et `SESSION_SECRET` sont lues au runtime côté serveur ; `BASE_URL` doit correspondre exactement à l'URL GitHub OAuth, sans barre oblique finale.
- La configuration modifiée est envoyée à GitHub dans `.profile-studio.json`, et le README généré dans `README.md`. Revenir sur `https://profil.vercel.app` en étant connecté recharge la dernière configuration **publiée** ; les modifications non publiées ne sont conservées que dans la session de la page.
- Si le dépôt `<login>/<login>` n'existe pas, l'app tente de le créer en public. S'il existe déjà, son README est mis à jour ; les autres fichiers du dépôt ne sont pas supprimés.

## Production
- `BASE_URL` en https. Pour limiter le débit sur serverless, utiliser le pare-feu Vercel ou un stockage partagé (Redis/KV) : un compteur en mémoire n'est pas partagé entre instances.
- Scope demandé : `public_repo` uniquement.
