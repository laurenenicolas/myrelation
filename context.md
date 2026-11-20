# MyLoveLab · Contexte du projet (pour reprendre le travail)

Ce fichier résume l'état du site pour une nouvelle session de travail. Les
autres documents détaillés sont dans `docs/` (mode Duo, SEO, légal, i18n...).

## Le site en deux mots

- **MyLoveLab** (www.mylovelab.fr) : test de couple adaptatif, programme guidé
  au quotidien (« sessions ludiques »), jeux, mode Duo (deux comptes reliés).
- Stack : Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v3 +
  Zustand, hébergé sur Vercel. Comptes et mode Duo sur Supabase
  (`supabase/schema.sql`, variables `NEXT_PUBLIC_SUPABASE_*`).
- Deux langues : le français à la racine (`/test`), l'anglais sous `/en`.
  Toutes les pages vivent dans `app/[locale]/`.
- Mesure d'audience : Microsoft Clarity + Google Analytics 4, chargés
  uniquement après « Accepter » sur le bandeau cookies (`public/cookie-consent.js`).
- Le nom du dépôt Git est encore « myrelation » ; tous les textes visibles
  disent **MyLoveLab**.

## Application installable (PWA) · étape 1, faite le 20 novembre 2026

Le site s'installe sur l'écran d'accueil (Android, iPhone, ordinateur) sans
devenir un second produit : c'est le même site, ouvert en plein écran.

| Quoi | Où |
|---|---|
| Manifeste (nom « MyLoveLab », plein écran, couleur `#FC355A`, fond crème `#FFF8F0`, ouverture sur `/programme`) | `app/manifest.ts` → `/manifest.webmanifest` |
| Icônes générées depuis le logo cœur (192, 512, versions « maskable » à fond crème, icône Apple 180 à fond crème) | `public/icons/`, `app/apple-icon.png` |
| Balises iPhone (plein écran, titre, icône) et lien vers le manifeste | `app/[locale]/layout.tsx` (métadonnées) |
| Service worker minimal | `public/sw.js` |
| Page hors ligne (français + anglais, autonome) | `public/offline.html` |
| Enregistrement du service worker + interception de l'invitation Chrome | `components/pwa/PwaRegister.tsx` (monté dans le layout racine) |
| Bloc « Installer l'application » (Android) / « Partager, puis Sur l'écran d'accueil » (iPhone) | `components/pwa/InstallCard.tsx` |
| Utilitaires (détection app installée, iPhone, mesure) | `lib/pwa/index.ts` |

Règles du service worker :
- il ne regarde **que** notre domaine : Supabase, Stripe, Clarity, GA4 ne sont jamais touchés ;
- les pages HTML (connectées ou non) sont **toujours** demandées au réseau et jamais stockées ; sans réseau, il affiche `offline.html` ;
- il met en cache uniquement les fichiers immuables (`/_next/static/`, empreinte dans le nom) et les icônes ;
- les appels `/api/` et les données des espaces personnels passent en direct ;
- il n'est enregistré qu'en production (jamais en `npm run dev`).

Où la proposition d'installation s'affiche (jamais à l'arrivée sur le site,
jamais si l'app est déjà installée) :
- en bas de la page de résultats du test (`ResultsScreen.tsx`), avec un lien « Plus tard » (masqué 30 jours) ;
- dans « Mon compte Duo » (`components/duo/space/SettingsCard.tsx`), ligne « L'application sur mon téléphone ».

Mesure (seulement si les cookies sont acceptés) : événements `pwa_install_shown`,
`pwa_install_clicked`, `pwa_install_accepted`, `pwa_install_dismissed`, `pwa_installed`.

Pour publier une nouvelle version du service worker : changer `VERSION` dans
`public/sw.js` (les anciens caches sont alors supprimés).

## Étape 2 (à venir, sur demande) : notifications

Prévu : notifications push web (clés VAPID dans les variables Vercel), table
Supabase des abonnements protégée par RLS, autorisation demandée seulement
après un clic « Activer mes rappels », rappel quotidien via tâche planifiée
Vercel, réglage de l'heure dans le compte, cas iPhone (uniquement une fois
l'app installée), mention dans la politique de confidentialité.

## Vérifier en local

```
npm run build && npm run start   # puis ouvrir http://localhost:3000
```
Dans Chrome : Outils de développement → Application → Manifest / Service workers.
