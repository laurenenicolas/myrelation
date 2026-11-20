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
| Icônes générées depuis le logo cœur (192, 512, versions « maskable » et icône Apple 180 à **fond blanc**, logo réduit à environ 58 % pour que la flèche reste entière sous les coins arrondis) | `public/icons/`, `app/apple-icon.png` |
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

Où la proposition d'installation s'affiche (jamais si l'app est déjà installée) :
- **dès l'arrivée sur le site**, petit bandeau en bas de page une fois le choix cookies fait (`components/pwa/InstallBanner.tsx`, monté dans le layout racine), sur toutes les pages sauf pendant le test ; « Fermer » le masque 7 jours. Bouton « Installer l'application » : sur Android il lance l'installation ; sur iPhone (où un site ne peut pas la lancer lui-même) il ouvre un guide en 3 gestes avec une flèche vers la barre de Safari. Tant que le guide est ouvert, le titre de la page devient « MyLoveLab » pour que l'iPhone propose ce nom sous l'icône (constaté le 20 nov. 2026 : sans cela il reprenait le titre complet de la page) ;
- lien « Installer l'application » dans les deux pieds de page (`components/pwa/InstallLink.tsx`), qui rouvre ce parcours à tout moment ;
- en bas de la page de résultats du test (`ResultsScreen.tsx`), avec un lien « Plus tard » (masqué 30 jours) ;
- dans « Mon compte Duo » (`components/duo/space/SettingsCard.tsx`), ligne « L'application sur mon téléphone ».

Mesure (seulement si les cookies sont acceptés) : événements `pwa_install_shown`,
`pwa_install_clicked`, `pwa_install_accepted`, `pwa_install_dismissed`, `pwa_installed`.

Pour publier une nouvelle version du service worker : changer `VERSION` dans
`public/sw.js` (les anciens caches sont alors supprimés).

## Notifications (rappels) · étape 2, faite le 20 novembre 2026

Rappels par notification push (Web Push), réservés aux personnes qui ont un
compte Duo et qui touchent « Activer mes rappels ». Aucune autorisation n'est
demandée au chargement d'une page.

| Quoi | Où |
|---|---|
| Tables Supabase `push_subscriptions` (un abonnement par appareil) et `push_prefs` (activé, heure, fuseau, langue, dates des derniers envois), protégées par RLS | `supabase/schema.sql` (fin du fichier) |
| Côté navigateur : support, autorisation, abonnement, réglages | `lib/push/client.ts` |
| Côté serveur : envoi (bibliothèque `web-push`), accès Supabase avec la clé `service_role`, heure locale | `lib/push/server.ts` |
| Textes des notifications (fr / en) | `lib/push/messages.ts` |
| Passage horaire : rappel du jour à l'heure choisie (une fois par jour max, pas si la session est déjà faite) et série sur le point de s'arrêter (21 h locale) | `app/api/push/cron/route.ts`, appelée chaque heure par le planificateur Supabase `supabase/push-scheduler.sql` (pg_cron + pg_net ; Vercel Hobby n'autorise qu'un passage par jour) |
| « Partenaire a rejoint votre duo » : appelée par le site juste après un code validé | `app/api/push/partner-joined/route.ts`, appel dans `DuoProvider.join` |
| Notification d'essai | `app/api/push/test/route.ts` |
| Réglage « Mes rappels » (activer, désactiver, heure, essai, cas iPhone, cas bloqué) | `components/duo/space/RemindersCard.tsx`, affiché dans l'espace Duo (`DuoSpace.tsx`) |
| Réception et clic sur la notification | `public/sw.js` (événements `push` et `notificationclick`) |
| Politique de confidentialité, section « 3 bis » ; registre RGPD, traitement 8 | `app/[locale]/politique-confidentialite/page.tsx`, `docs/rgpd-registre-des-traitements.md` |

Variables Vercel nécessaires (détail dans `.env.example` et `supabase/README.md` section 6) :
`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`,
`SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, puis le minuteur Supabase
(`supabase/push-scheduler.sql`, section 7 du README). Tant que la clé publique
VAPID manque, la carte « Mes rappels » affiche « Les rappels arrivent bientôt »
et rien d'autre ne change.

Cas iPhone : les notifications ne marchent qu'une fois l'app ajoutée à l'écran
d'accueil ; la carte l'explique et ne propose le bouton qu'une fois dans l'app.

## Vérifier en local

```
npm run build && npm run start   # puis ouvrir http://localhost:3000
```
Dans Chrome : Outils de développement → Application → Manifest / Service workers.
