# Premium Web Studio — Modèle 3-en-1 (Vitrine, Portfolio & Boutique)

Plateforme web professionnelle réutilisable combinant **site vitrine d’entreprise**, **portfolio de réalisations**, **boutique en ligne avec commande WhatsApp** et **espace d’administration sécurisé**.

---

## 1. Installation locale

```bash
npm install
cp .env.example .env
npm run dev
```

L’application démarre sur `http://localhost:3000` (serveur Express + Vite).  
Les données de démonstration (**Maison Valmont**, entreprise fictive) fonctionnent immédiatement sans configuration de base de données externe.

---

## 2. Sécurité & Accès Administrateur (`/admin`)

1. Ouvrez `/admin` dans le navigateur.
2. **Premier démarrage** : si `ADMIN_PASSCODE` n’est pas défini dans `.env`, un formulaire sécurisé vous invite à créer votre mot de passe administrateur (minimum 8 caractères). Celui-ci est haché côté serveur via `crypto.scryptSync` avec un sel aléatoire.
3. **Production** : définissez `ADMIN_PASSCODE` et `SESSION_SECRET` dans vos variables d’environnement serveur (jamais dans `VITE_*`).

---

## 3. Personnalisation multi-client

Vous pouvez personnaliser le site pour un nouveau client de deux façons :

1. **Via l’interface Administrateur (`/admin` → Personnalisation)** :
   - Choisissez un préréglage sectoriel (Architecture, Immobilier, Gastronomie, Cabinet) ou définissez vos propres couleurs, polices, logo, titre Hero, coordonnées et numéro WhatsApp.
   - Exportez le fichier JSON via **Exporter siteConfig.json**.
2. **Par duplication du dépôt / fichier de configuration** :
   - Éditez `src/config/siteConfig.ts` (`DEFAULT_SITE_CONFIG` et `INITIAL_DEMO_DATA`).
   - Remplacez les visuels dans `public/` ou `src/assets/images/` et mettez à jour `index.html`, `public/logo.svg` et `public/sitemap.xml`.

---

## 4. Migration vers Supabase (Base de données & Authentification)

Le service `src/services/database.ts` est conçu pour basculer vers Supabase sans réécrire les composants UI :

1. Créez un projet sur [Supabase](https://supabase.com).
2. Exécutez le script `supabase/schema.sql` dans **SQL Editor** pour créer les tables (`site_configs`, `categories`, `services`, `products`, `portfolio_projects`, `testimonials`, `orders`, `contact_messages`) et activer les **politiques RLS (Row Level Security)**.
3. Configurez les variables d’environnement :
   ```env
   VITE_SUPABASE_URL="https://votre-projet.supabase.co"
   VITE_SUPABASE_ANON_KEY="votre_cle_publique_anon"
   ```
4. N’exposez jamais la clé `service_role` dans le navigateur.

---

## 5. Déploiement en production

```bash
npm run build
npm start
```

- `npm run build` génère le bundle client optimisé dans `dist/` et copie les images dans `dist/src/assets/`.
- `npm start` lance `node server.ts` en mode production, servant les routes API `/api/*` et les fichiers statiques de `dist/`.
- Pensez à configurer `ADMIN_PASSCODE`, `SESSION_SECRET` et `APP_URL` dans l’environnement de production (Cloud Run, Railway, Render ou VPS Node.js ≥ 22).
