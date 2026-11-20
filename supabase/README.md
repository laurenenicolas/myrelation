# Mode Duo : mise en place de Supabase

Le Mode Duo (deux comptes reliés) a besoin d'un petit serveur de données. On utilise Supabase (base Postgres + comptes + API), offre gratuite, hébergée dans l'Union européenne. Tout le code du site parle à Supabase par HTTPS, sans bibliothèque supplémentaire (`lib/duo/supabase.ts`).

Tant que les deux variables d'environnement ci-dessous ne sont pas posées dans Vercel, le site affiche « Le Mode Duo arrive » et tout le reste fonctionne normalement.

## 1. Créer le projet (5 minutes, une seule fois)

1. Va sur https://supabase.com et crée un compte (le plus simple : « Continue with GitHub », le même compte que celui de Vercel).
2. « New project » : nom `mylovelab`, un mot de passe de base de données (garde-le dans ton gestionnaire de mots de passe, on ne s'en sert pas au quotidien), région **West EU (Paris)** ou **Central EU (Frankfurt)**. Offre Free.
3. Attends une à deux minutes que le projet soit prêt.

## 2. Créer les tables et les règles

1. Menu de gauche → **SQL Editor** → « New query ».
2. Copie tout le contenu du fichier `supabase/schema.sql` de ce dépôt, colle-le, puis « Run ». Il doit se terminer sans erreur (« Success. No rows returned »). Le script peut être relancé sans risque.

## 3. Réglages des comptes (Authentication)

Menu **Authentication** → **Sign In / Providers** → **Email** :

- **Confirm email : désactivé** (OFF). Sans ça, Supabase envoie un e-mail de confirmation à chaque inscription avec son serveur de test, limité à 2 ou 3 e-mails par heure : les vrais utilisateurs seraient bloqués. On pourra le réactiver plus tard avec un vrai serveur d'envoi (Resend, Brevo…) configuré dans **Authentication → SMTP Settings**.
- Minimum password length : 8.

Menu **Authentication** → **URL Configuration** :

- **Site URL** : `https://www.mylovelab.fr`
- **Redirect URLs** (une par ligne) :
  - `https://www.mylovelab.fr/**`
  - `https://mylovelab.fr/**`
  - `https://*-laurenenicolas-projects.vercel.app/**` (aperçus Vercel)

Ces adresses servent au lien « mot de passe oublié » (la page `/compte` lit le lien reçu).

## 4. Donner les clés au site (Vercel)

Menu **Project Settings** → **API** (ou « Connect » en haut de l'écran d'accueil du projet) :

- **Project URL**, de la forme `https://xxxxxxxx.supabase.co`
- **anon public** key (clé publique : elle peut être vue par les visiteurs, c'est prévu ; la sécurité vient des règles RLS du schéma)

Dans Vercel → projet `myrelation` → **Settings** → **Environment Variables**, ajouter pour tous les environnements (Production, Preview, Development) :

| Nom | Valeur |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | la Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | la clé anon |

Puis **Deployments → … → Redeploy** sur le dernier déploiement pour que les variables soient prises en compte.

Ne jamais mettre la clé `service_role` dans Vercel ni dans le code : elle donne tous les droits.

Deux pièges vus le 18 octobre 2026 :

- Les deux variables existaient déjà dans Vercel mais pointaient vers un projet Supabase qui n'existe plus (`bhknczpjtkdnnlugisgz.supabase.co` ne répond plus) : il faut **remplacer** les valeurs par celles du nouveau projet.
- Les valeurs collées contenaient un caractère invisible au début (BOM, `U+FEFF`), sans doute parce qu'elles venaient d'un fichier enregistré par le Bloc-notes ou PowerShell. Le code les nettoie désormais, mais le plus simple reste de copier la valeur directement depuis le tableau de bord Supabase. Si une valeur commence par un caractère bizarre dans Vercel, supprime la variable et recrée-la.

Tant que le projet est injoignable, le site affiche « Le Mode Duo arrive » (vérification au chargement, mémorisée 10 minutes dans l'onglet).

## 5. Vérifier

1. Ouvre https://www.mylovelab.fr/compte, crée ton compte, puis dans le programme → onglet **Duo** → « Générer mon code ».
2. Sur un autre téléphone (ou un autre navigateur), ton ou ta partenaire crée son compte et entre le code sur https://www.mylovelab.fr/duo/rejoindre. Vous êtes reliés.
3. Dans Supabase → **Table Editor**, tu dois voir deux lignes dans `profiles`, une dans `couples`, deux dans `couple_members`.

## Ce qui est stocké, et où

| Table | Contenu | Qui peut lire |
|---|---|---|
| `auth.users` (gérée par Supabase) | e-mail, mot de passe haché | personne côté site |
| `profiles` | prénom affiché, langue | les deux membres du duo |
| `couples`, `couple_members`, `invites` | le lien entre les deux comptes, le code (7 jours) | les deux membres |
| `moods` | météo du jour (0 à 5) | les deux membres |
| `daily_answers` | réponse à la question du jour | la sienne toujours ; celle de l'autre une fois qu'on a répondu |
| `nudges` | pensées envoyées (type + petit mot) | les deux membres |
| `progress` | résumé : série, niveaux, scores du test si la personne l'accepte | les deux membres |
| `couple_dates` | dates importantes partagées | les deux membres |
| `backups` | copie du test et du programme de l'appareil | la personne seule |

Suppression : bouton « Supprimer mon compte » dans l'espace Duo (fonction `duo_delete_account`, qui efface le compte et tout ce qui y est rattaché). « Me délier » retire ses contributions du duo sans supprimer le compte.

## Entretien

- Les codes d'invitation expirent au bout de 7 jours ; les lignes expirées sont remplacées à la génération suivante.
- Pour purger les vieilles pensées (par exemple au-delà de 90 jours), on pourra ajouter une tâche planifiée (`pg_cron`) : `delete from public.nudges where created_at < now() - interval '90 days';`
- Offre Free : le projet est mis en pause après une semaine sans aucune requête. Il suffit de le réactiver depuis le tableau de bord Supabase (bouton « Restore »). Si le site a du trafic quotidien, cela n'arrive pas.
- Mode simulation pour tester l'interface sans compte : hors production, ajouter `?duo_mock=1` à une adresse du programme (voir `lib/duo/config.ts`).

## 6. Rappels par notification (ajouté le 20 novembre 2026)

Les rappels (session du jour, série, partenaire qui rejoint) utilisent deux tables supplémentaires, `push_subscriptions` et `push_prefs`, créées par le même fichier `supabase/schema.sql` : **relance simplement le script** dans le SQL Editor (il est idempotent, rien n'est perdu).

Côté Vercel, cinq variables en plus (Settings → Environment Variables, tous les environnements) :

| Nom | Valeur | Secret ? |
|---|---|---|
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | clé publique VAPID | non |
| `VAPID_PRIVATE_KEY` | clé privée VAPID | **oui** (cocher « Sensitive ») |
| `VAPID_SUBJECT` | `mailto:contact@mylovelab.fr` | non |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → clé `service_role` | **oui** |
| `CRON_SECRET` | une longue chaîne aléatoire (32 caractères ou plus) | **oui** |

Les clés VAPID se génèrent une fois, sur ton ordinateur, dans un terminal : `npx web-push generate-vapid-keys`. Le résultat affiche « Public Key » et « Private Key ».

Sur la clé `service_role` : elle donne tous les droits sur la base, c'est pourquoi elle ne doit **jamais** apparaître dans le code ni dans une variable `NEXT_PUBLIC_…`. Ici elle n'est lue que par le serveur (fichier `lib/push/server.ts`, routes `app/api/push/*`), pour lire les abonnements et envoyer les rappels. La note « ne jamais mettre service_role dans Vercel » de la section 4 reste vraie pour les variables publiques.

## 7. Le minuteur des rappels (une fois, 2 minutes)

Vercel en offre gratuite ne permet qu'une tâche planifiée par jour, alors qu'il faut vérifier toutes les heures qui doit recevoir son rappel (chacun choisit son heure). Le minuteur est donc chez Supabase :

1. Ouvre le fichier `supabase/push-scheduler.sql` de ce dépôt et copie tout son contenu.
2. Dedans, remplace `REMPLACE_PAR_TON_CRON_SECRET` (deux endroits) par la valeur exacte de `CRON_SECRET` que tu as mise dans Vercel.
3. Supabase → **SQL Editor** → « New query », colle, « Run ». La dernière ligne du résultat doit afficher la tâche `mylovelab-rappels`, `active = true`.

Tant que cette étape n'est pas faite, les rappels du jour et de série ne partent pas (la notification d'essai et « partenaire a rejoint » marchent quand même).

Pour tout arrêter un jour : `select cron.unschedule('mylovelab-rappels');` dans le SQL Editor.
