# Mode Duo (comptes reliés)

Créé le 18 octobre 2026. Jusqu'ici, MyLoveLab se vivait chacun de son côté, sans compte : tout restait dans le navigateur. Le Mode Duo ajoute un **compte facultatif** et la **liaison de deux comptes** (par code à 6 caractères, lien ou QR code) pour partager, entre les deux membres seulement : la météo du jour, une question du jour révélée à deux, des pensées, un résumé de progression (avec « Vos deux regards », les scores du test côte à côte), et les dates importantes. Il prépare aussi les jeux à distance (chacun sur son téléphone), qui viendront plus tard.

Principe : **le compte est optionnel**. Le test, le programme et les jeux fonctionnent exactement comme avant sans compte. Le store local du programme reste la source de vérité pour ses propres données ; le serveur ne reçoit que ce qui est partagé, plus une sauvegarde personnelle.

## Pages

| Adresse | Rôle | Indexée |
|---|---|---|
| `/duo` (et `/en/duo`) | Présentation publique : comment ça marche, ce qui est partagé / privé, pourquoi, données, FAQ, boutons selon qu'on est connecté | oui (sitemap) |
| `/compte` | Connexion, création de compte, mot de passe oublié, nouveau mot de passe (lien reçu par e-mail). Paramètres : `?mode=signup`, `?next=/programme/duo` | non |
| `/duo/rejoindre?code=ABC123` | Saisie du code (pré-rempli depuis le lien / QR). Sans compte : renvoie vers `/compte` en gardant le code (`sessionStorage mll_duo_pending_code`) | non |
| `/programme/duo` | L'espace Duo dans le programme (onglet « Duo ») : quatre états (non configuré, visiteur, seul·e, relié·e) | non |

Liens : header de la landing, footer, module « Mode Duo » et ligne sous la météo sur l'accueil du programme, carte « Mon compte Duo » sur le profil, onglet « Duo » dans la barre du programme (pastille quand il y a du nouveau).

## Architecture

- **Serveur : Supabase** (Postgres + Auth + API REST), hébergé en Union européenne. Schéma, règles RLS et fonctions RPC dans `supabase/schema.sql` ; mise en place pas à pas dans `supabase/README.md`. Variables : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (voir `.env.example`). Tant qu'elles manquent, les écrans affichent « Le Mode Duo arrive ».
- **Client sans dépendance** : `lib/duo/supabase.ts` parle à l'API Auth (inscription, connexion, rafraîchissement du jeton, réinitialisation) et à PostgREST (`rest`, `rpc`) en `fetch`. Session dans `localStorage` (`mll_duo_session`), rafraîchie avant expiration, suivie entre onglets. Pas de temps réel : relecture toutes les 30 s quand l'onglet est visible, et au retour sur l'onglet.
- **Interface commune** `DuoApi` (`lib/duo/types.ts`) avec deux implémentations : `lib/duo/api.ts` (Supabase) et `lib/duo/mock.ts` (simulation locale dans `localStorage`, activée hors production par `?duo_mock=1`, avec un panneau pour faire agir « Camille », le ou la partenaire simulé·e). `lib/duo/index.ts` choisit (`backendMode()` dans `config.ts`).
- **Fournisseur React** `components/duo/DuoProvider.tsx` (`useDuo()`), posé par `WindowChrome` autour de toutes les pages du programme : statut (`loading | off | anon | solo | linked`), duo, « aujourd'hui » (`duo_today`), question du jour, pastille, dates de l'autre, actions. Il synchronise en douceur avec le store local : météo du jour (locale → serveur ; ou serveur → locale si l'appareil n'a rien), résumé de progression (envoyé seulement s'il change, empreinte dans `mll_duo_prefs`), dates partagées (différentiel par `local_id`), prénoms (le prénom de l'autre remplace « ton partenaire » dans le programme), sauvegarde quotidienne.
- **Question du jour** : `content/duo/questions.ts` (155 questions FR/EN : 95 légères en semaine, 60 profondes le week-end) ; `lib/duo/daily.ts` choisit la même question pour les deux membres à partir de l'identifiant du duo et de la date (permutation sans répétition avant d'avoir fait le tour). Révélation côté serveur : la réponse de l'autre n'est renvoyée que si on a répondu soi-même (politique RLS + fonction `duo_today`).
- **Pensées** : six types (`lib/duo/strings.ts`), limite de 60 par jour (déclencheur SQL), marquées lues quelques secondes après l'ouverture de l'espace.
- **Vos deux regards** : `components/duo/space/ProgressCard.tsx` compare les scores du test (clé du test → dimension du programme, même table que l'accueil) : même regard (≤ 10 points), un peu différent (≤ 25), à discuter. Les scores ne partent au serveur que si l'option « Partager mes scores du test » est activée (par défaut oui, dans `mll_duo_prefs`).
- **Dates partagées** : chaque date locale a un champ `shared` (défaut : partagée quand on est relié ; case « Partager avec mon duo » dans la fenêtre du calendrier). Les dates de l'autre arrivent en lecture seule dans le calendrier (id `duo:…`, mention « partagée par X »), sans doublon évident (même jour et même type couple, ou même titre), et dans la carte « Vos dates à venir » de l'espace Duo.
- **QR code** : `lib/duo/qr.ts`, générateur maison (mode octets, correction M, versions 1 à 6), rendu SVG par `components/duo/QrCode.tsx`.
- **Sauvegarde** : copie JSON des deux clés `localStorage` (test et programme) dans la table `backups`, une fois par jour quand on est connecté, ou à la demande ; « Restaurer sur cet appareil » remplace les données locales puis recharge. Sur un appareil vierge, une bannière propose la restauration.
- **Mesure** : `lib/duo/track.ts` (`duo_signup`, `duo_login`, `duo_invite_created`, `duo_joined`, `duo_question_answered`, `duo_nudge_sent`, …), uniquement si les cookies ont été acceptés.

## Composants

`components/duo/` : `AuthCard` (connexion / inscription / oubli / récupération), `JoinCard` (code), `InvitePanel` (code, partage, copie, QR), `DuoCta` (boutons de la page /duo), `QrCode`, `duo.css` (préfixe `du-`), et `space/` : `DuoSpace` (états), `MoodCard`, `DailyQuestionCard`, `NudgesCard`, `ProgressCard`, `DatesCard`, `SettingsCard` (prénom, e-mail, partage des scores, sauvegarde, mot de passe, se délier, déconnexion, suppression du compte), `ShareList`, `RestoreBanner`, `DevPanel` (simulation).

## Données et vie privée

Détails dans `app/[locale]/politique-confidentialite/page.tsx` (section 3) et `docs/rgpd-registre-des-traitements.md` (traitement 7). En résumé : seules les données listées comme partagées quittent l'appareil, lisibles par les deux membres seulement (RLS) ; suppression complète en un clic ; hébergement UE.

## Mise en service (à faire par Laurène, une fois)

1. Créer le projet Supabase et exécuter `supabase/schema.sql` (voir `supabase/README.md`).
2. Désactiver « Confirm email » tant qu'il n'y a pas de serveur d'e-mail dédié ; renseigner Site URL et Redirect URLs.
3. Ajouter les deux variables dans Vercel et redéployer.

## Vérification sans compte réel

Sur un aperçu Vercel : `/programme/duo?duo_mock=1` active la simulation (jamais sur mylovelab.fr). Parcours : créer un compte fictif, générer un code, « Camille rejoint avec le code », puis météo, question, pensées depuis le panneau de simulation. `?duo_mock=0` désactive.

## Plus tard

- Jeux à distance (chacun sur son téléphone) : une table `game_sessions` + relecture toutes les 2 à 3 s suffit pour des jeux au tour par tour.
- Notifications (Web Push) quand l'autre répond ou envoie une pensée (les rappels quotidiens, la série et « partenaire a rejoint » existent depuis le 20 novembre 2026 : voir context.md et supabase/README.md section 6).
- Serveur d'e-mail dédié (Resend ou Brevo avec DPA) puis confirmation d'e-mail.
- Connexion Google / Apple (nécessite la création des identifiants OAuth par Laurène).
- Purge planifiée des pensées anciennes (`pg_cron`).
