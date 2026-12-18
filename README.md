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
2. **Premier démarrage** : si `ADMIN_PASSCODE` n’est pas défini dans `.env`, un formulaire sécurisé vous invite à créer votre mot de passe administrateur (minimum 8 caractères). Celui-ci est haché côté serveur via `crypto.scryptSync` avec un sel aléatoire et stocké dans `data/studio-store.json`.
3. **Production** : définissez obligatoirement `ADMIN_PASSCODE` et `SESSION_SECRET` dans vos variables d’environnement serveur (jamais dans `VITE_*`). Sans `SESSION_SECRET`, les sessions administrateur sont invalidées à chaque redémarrage du serveur.

---

## 3. Gestion depuis l’espace `/admin`

- **Créations & Boutique** : ajouter des tenues Homme, Femme, Enfant ou Créations spéciales, importer ou supprimer des photos, définir un tarif ou choisir « Tarif sur devis », gérer tailles/couleurs/tissus et publier ou masquer chaque création.
- **Galerie & Portfolio** : remplacer les visuels d’illustration par vos vraies photos de créations, essayages, défilés et étoffes.
- **Services & Avis clients** : gérer les 8 prestations de l’atelier et publier de véritables avis clients (la section avis sur l’accueil reste masquée tant qu’aucun avis réel n’est publié).
- **Sur-mesure, RDV & Messages** : consulter les demandes de création sur mesure (avec photo d’inspiration), les rendez-vous styliste, les commandes WhatsApp et les messages visiteurs.
- **Maison & Personnalisation** : renseigner le nom du créateur, le portrait du styliste, l’adresse de l’atelier, le numéro WhatsApp, les réseaux sociaux et adapter les couleurs ou polices.

---

## 4. Stockage local (`data/`) vs Supabase (Avertissement important)

> **Avertissement sur les hébergeurs gratuits ou éphémères** : Par défaut, le serveur Express enregistre les modifications, commandes, rendez-vous et images dans le dossier local `data/` (`data/studio-store.json`). Sur la plupart des offres gratuites (Render Free, Railway éphémère, Cloud Run), **le disque local est réinitialisé à chaque redéploiement ou mise en veille** : toutes les données enregistrées dans `data/` disparaissent.

Pour éviter toute perte de données en production, choisissez l’une des deux options :
1. **Monter un disque persistant** sur l’hébergeur (ex. Render Persistent Disk ou Railway Volume) pointé vers le dossier `./data` du projet.
2. **Passer à Supabase** (recommandé pour la production) : base PostgreSQL persistante + stockage d’images dédié (`bob-couture-media`).

---

## 5. Configuration & Sécurité Supabase

1. Dans **SQL Editor** sur votre projet Supabase, exécutez le fichier `supabase/schema.sql` (le script est idempotent et peut être ré-exécuté sans erreur).
2. **Désactiver les inscriptions publiques** : dans le tableau de bord Supabase, allez dans **Authentication → Sign In / Providers** (ou **User Signups**) et désactivez *« Allow new users to sign up »* afin qu’aucun visiteur ne puisse créer de compte.
3. **Créer et désigner l’administrateur** : créez d’abord votre compte administrateur depuis **Authentication → Users → Add user**, puis exécutez dans **SQL Editor** :

```sql
insert into public.admins (user_id)
select id
from auth.users
where email = 'votre-email-admin@exemple.com';
```

4. Renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans vos variables d’environnement. N’exposez jamais la clé `service_role` dans le navigateur ou dans `VITE_*`.

---

## 6. Déploiement (Render / Railway / hébergeur Node)

Le projet compile le frontend React (`dist/`) et le serveur Express (`dist/server.js`), et écoute automatiquement sur `process.env.PORT || 3000`.

- **Commande de build** :
  ```bash
  npm install && npm run build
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
  - *(Optionnel si Supabase activé)* `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`
