# BOB COUTURE — Maison de Haute Couture Africaine

Plateforme web officielle de **BOB COUTURE** (*« L'élégance africaine, façonnée avec passion. »*) réunissant la présentation de la maison, les collections **Homme, Femme et Enfant**, les services sur mesure, la galerie éditoriale, la prise de rendez-vous styliste, la commande sur mesure avec photo d’inspiration, la boutique en ligne avec commande WhatsApp et l’espace d’administration sécurisé.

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
2. **Premier démarrage** : si `ADMIN_PASSCODE` n’est pas défini dans `.env`, un formulaire sécurisé vous invite à créer votre mot de passe administrateur (minimum 8 caractères). Celui-ci est haché côté serveur via `crypto.scryptSync` avec un sel aléatoire.
3. **Production** : définissez `ADMIN_PASSCODE` et `SESSION_SECRET` dans vos variables d’environnement serveur (jamais dans `VITE_*`).

---

## 3. Gestion depuis l’espace `/admin`

- **Créations & Boutique** : ajouter des tenues Homme, Femme, Enfant ou Créations spéciales, importer des photos, définir un tarif ou choisir « Tarif sur devis », gérer tailles/couleurs/tissus et publier ou masquer chaque création.
- **Galerie & Portfolio** : remplacer les visuels d’illustration par vos vraies photos de créations, essayages, défilés et étoffes.
- **Services & Avis clients** : gérer les 8 prestations de l’atelier et publier de véritables avis clients (la section avis sur l’accueil reste masquée tant qu’aucun avis réel n’est publié).
- **Sur-mesure, RDV & Messages** : consulter les demandes de création sur mesure (avec photo d’inspiration), les rendez-vous styliste, les commandes WhatsApp et les messages visiteurs.
- **Maison & Personnalisation** : renseigner le nom du créateur, l’adresse de l’atelier, le numéro WhatsApp, les réseaux sociaux et adapter les couleurs ou polices.

---

## 4. Migration vers Supabase

Exécutez `supabase/schema.sql` dans **SQL Editor** sur votre projet Supabase et renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. N’exposez jamais la clé `service_role` dans le navigateur.

---

## 5. Déploiement en production

```bash
npm run build
npm start
```
