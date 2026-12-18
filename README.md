# BOB COUTURE — Maison de Haute Couture Africaine

Plateforme web officielle de **BOB COUTURE** (*« L’élégance dans la simplicité »*) réunissant la présentation de la maison, les collections **Homme, Femme et Enfant**, les services sur mesure, la galerie éditoriale, la prise de rendez-vous styliste, la commande sur mesure avec photo d’inspiration, la boutique en ligne avec commande WhatsApp et l’espace d’administration sécurisé.

---

## 1. Installation locale

```bash
npm install
cp .env.example .env
npm run dev
```

L’application démarre sur `http://localhost:3000` (serveur Express + Vite).  
Les données initiales **BOB COUTURE** fonctionnent immédiatement sans configuration externe. Aucune donnée personnelle fictive (nom de créateur, adresse, faux avis ou faux prix) n’est inventée.

---

## 2. Sécurité & Accès Administrateur (`/admin`)

1. Ouvrez `/admin` dans le navigateur.
2. **Premier démarrage** : si `ADMIN_PASSCODE` n’est pas défini dans `.env`, un formulaire sécurisé vous invite à créer votre mot de passe administrateur (minimum 8 caractères). Celui-ci est haché côté serveur via `crypto.scryptSync` avec un sel aléatoire (jamais stocké dans `site_configs` ni dans une table lisible par le public).
3. **Production** : définissez obligatoirement `ADMIN_PASSCODE` et `SESSION_SECRET` dans vos variables d’environnement serveur (jamais dans `VITE_*`). Sans `SESSION_SECRET`, les sessions administrateur sont invalidées à chaque redémarrage du serveur.

---

## 3. Gestion depuis l’espace `/admin`

- **Créations & Boutique** : ajouter des tenues Homme, Femme, Enfant ou Créations spéciales, importer ou supprimer des photos (WebP, JPEG ou PNG, 5 Mo max), définir un tarif ou choisir « Tarif sur devis », gérer tailles/couleurs/tissus et publier ou masquer chaque création.
- **Galerie & Portfolio** : remplacer les visuels d’illustration par vos vraies photos de créations, essayages, défilés et étoffes.
- **Services & Avis clients** : gérer les 8 prestations de l’atelier et publier de véritables avis clients (la section avis sur l’accueil reste masquée tant qu’aucun avis réel n’est publié).
- **Sur-mesure, RDV & Messages** : consulter les demandes de création sur mesure (avec photo d’inspiration), les rendez-vous styliste, les commandes WhatsApp et les messages visiteurs.
- **Maison & Personnalisation** : renseigner le nom du créateur, le portrait du styliste, l’adresse de l’atelier, le numéro WhatsApp, les réseaux sociaux et adapter les couleurs ou polices.

---

## 4. Architecture à source de vérité unique & Deux modes de stockage

Le navigateur communique **exclusivement avec le serveur Express** (`/api/public-data`, `/api/orders`, `/api/admin/*`, etc.) et ne se connecte jamais directement à Supabase. Le serveur choisit automatiquement sa couche de stockage selon l’environnement :

1. **Mode local (`fileStore`, par défaut)** — activé lorsque `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` ne sont pas définis :
   - Les données et images sont enregistrées dans `./data/studio-store.json`.
   - **Important en production** : sur les offres gratuites ou éphémères (Render Free, Railway éphémère, Cloud Run), le disque local est réinitialisé à chaque redéploiement. Pour conserver ce mode en production, montez un **disque persistant** (Render Persistent Disk ou Railway Volume) pointé vers `./data`.

2. **Mode Supabase (`supabaseStore`)** — activé automatiquement côté serveur lorsque **`SUPABASE_URL`** et **`SUPABASE_SERVICE_ROLE_KEY`** sont définis :
   - Toutes les lectures et écritures utilisent PostgreSQL (`site_configs`, `categories`, `services`, `products`, `portfolio_projects`, `testimonials`, `orders`, `custom_orders`, `appointments`, `contact_messages`) ainsi que la table privée `server_admin_credentials`.
   - Les images téléversées (WebP, JPEG, PNG, **5 Mo max**) sont envoyées automatiquement dans le bucket Supabase Storage **`bob-couture-media`** au lieu d’être conservées en base64.
   - La clé `SUPABASE_SERVICE_ROLE_KEY` ne doit **jamais** porter le préfixe `VITE_`, ni être exposée au navigateur ou écrite dans les journaux.

---

## 5. Mise en place de Supabase & Migration des données locales

1. Dans **SQL Editor** sur votre projet Supabase, exécutez le fichier `supabase/schema.sql` (script idempotent, rejouable sans erreur).
2. *(Recommandé)* Dans **Authentication → Sign In / Providers**, désactivez les inscriptions publiques (*« Allow new users to sign up »*).
3. Définissez côté serveur :
   - `SUPABASE_URL` : URL de votre projet Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` : clé `service_role` secrète (serveur uniquement)
4. **Rappel sur les règles RLS** : les politiques Row Level Security définies dans `supabase/schema.sql` constituent une **protection supplémentaire** au niveau de la base de données (si un accès direct avec une clé publique `anon` ou `authenticated` est tenté). Le serveur Express utilise la clé `service_role`, qui contourne les règles RLS : c’est donc le serveur Express qui vérifie les autorisations, valide les entrées, calcule les totaux des commandes et protège l’espace `/admin`.
5. **Importer vos données locales existantes (une seule fois)** : si vous aviez déjà des créations ou commandes dans `data/studio-store.json`, connectez-vous à `/admin` en mode Supabase et cliquez sur **« Importer le fichier local vers Supabase »** (ou appelez l’endpoint protégé `POST /api/admin/import-local-to-supabase`). L’importation transfère les données et images vers `bob-couture-media` sans doublons et se verrouille une fois terminée.

---

## 6. Déploiement (Render / Railway / hébergeur Node)

Le projet compile le frontend React (`dist/`) et le serveur Express (`dist/server.js`), et écoute automatiquement sur `process.env.PORT || 3000`.

- **Commande de build** :
  ```bash
  npm install --include=dev && npm run build
  ```
- **Commande de démarrage** :
  ```bash
  npm start
  ```
  *(exécute `node dist/server.js` qui sert `dist/` en statique et renvoie `dist/index.html` pour toutes les routes React)*
- **Variables d’environnement requises** :
  - `NODE_ENV=production`
  - `ADMIN_PASSCODE` : mot de passe administrateur robuste
  - `SESSION_SECRET` : longue chaîne aléatoire secrète (ex. générée via `openssl rand -hex 32`)
  - **Pour le mode Supabase** : `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` *(serveur uniquement, sans `VITE_`)*
