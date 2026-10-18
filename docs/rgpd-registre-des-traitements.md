# Registre des activités de traitement (RGPD, art. 30)

Document interne, à ne pas publier. À tenir à jour à chaque nouveau traitement (compte utilisateur, paiement, newsletter, etc.).

- **Responsable du traitement** : l'éditeur de mylovelab.fr (voir mentions légales), contact@mylovelab.fr.
- **Délégué à la protection des données (DPO)** : non désigné (non obligatoire à ce stade : pas de suivi à grande échelle, aucune donnée sensible traitée côté serveur).
- **Dernière mise à jour** : 18 octobre 2026 (ajout du traitement 7, Mode Duo).

## Vue d'ensemble

Le test, le programme et les jeux s'exécutent dans le navigateur ; leurs données restent dans le stockage local de l'appareil de la personne (voir « Traitement 4 », qui n'est pas un traitement de MyLoveLab au sens strict mais est documenté par transparence). Depuis octobre 2026, un **compte facultatif** (Mode Duo) permet de relier deux programmes : c'est le seul cas où des données personnelles sont stockées côté serveur (voir « Traitement 7 »).

## Traitement 1 : mesure d'audience

| Rubrique | Contenu |
|---|---|
| Finalité | Comprendre l'usage du site (pages vues, parcours, points de friction) pour l'améliorer. |
| Base légale | Consentement (art. 6.1.a RGPD ; art. 82 loi Informatique et Libertés pour les cookies). Recueilli par le bandeau, mémorisé 6 mois, révocable sur /politique-confidentialite. |
| Personnes concernées | Visiteurs du site ayant accepté. |
| Données | Pages consultées, clics, déplacements, type d'appareil et de navigateur, pays approximatif, adresse IP tronquée, identifiants de cookies ; enregistrements de session anonymisés (Clarity) avec masquage des zones du test et du programme (`data-clarity-mask`). |
| Sous-traitants | Microsoft Ireland Operations Ltd (Clarity, projet wu92rr32yp) ; Google Ireland Ltd (Google Analytics 4, propriété G-CE0CDHM7KM). |
| Transferts hors UE | Possibles vers les États-Unis ; Microsoft et Google sont certifiés au Data Privacy Framework UE-États-Unis, avec clauses contractuelles types en secours. |
| Durées | Consentement : 6 mois. Cookies : `_ga`, `_ga_*` jusqu'à 13 mois ; `_clck`, `CLID`, `MUID` jusqu'à 12 mois ; `_clsk` 1 jour ; `ANONCHK` 10 minutes. Données agrégées dans les outils : selon leurs réglages (GA4 : rétention réglée à 14 mois recommandée ; Clarity : 30 jours pour les enregistrements). |
| Sécurité | Chargement des scripts uniquement après consentement ; masquage Clarity sur /test et /programme ; `anonymize_ip` activé sur GA4. |

## Traitement 2 : formulaire de contact

| Rubrique | Contenu |
|---|---|
| Finalité | Répondre aux demandes envoyées via /contact. |
| Base légale | Intérêt légitime (répondre à une demande volontaire) ; le formulaire indique le traitement et renvoie à la politique de confidentialité. |
| Personnes concernées | Personnes qui écrivent. |
| Données | Nom ou prénom, e-mail, téléphone (facultatif), objet, message, pièces jointes éventuelles. |
| Sous-traitants | FormSubmit (formsubmit.co, prestataire d'acheminement de formulaires, États-Unis) qui transmet le message par e-mail ; fournisseur de la messagerie contact@mylovelab.fr. |
| Transferts hors UE | Oui, via FormSubmit (États-Unis). Point d'attention : prestataire sans accord de traitement (DPA) formalisé. Alternative recommandée à terme : route serveur du site + envoi par un prestataire européen (Brevo) ou avec DPA (Resend), ou simple lien mailto. |
| Durées | Le temps du traitement de la demande, puis 12 mois maximum, puis suppression de la boîte mail. |
| Sécurité | HTTPS ; champ anti-robot (honeypot) ; accès à la messagerie protégé par mot de passe et double authentification (à vérifier). |

## Traitement 3 : journaux techniques d'hébergement

| Rubrique | Contenu |
|---|---|
| Finalité | Fonctionnement, sécurité et diagnostic du site. |
| Base légale | Intérêt légitime (sécurité du service). |
| Personnes concernées | Tous les visiteurs. |
| Données | Adresse IP, navigateur, page demandée, horodatage, codes de réponse. |
| Sous-traitant | Vercel Inc. (hébergeur, États-Unis, certifié Data Privacy Framework ; DPA de Vercel applicable). Nom de domaine : OVH SAS (France). |
| Durées | Courte durée fixée par l'hébergeur (journaux de requêtes de quelques jours sur le plan actuel). |
| Sécurité | HTTPS obligatoire, pare-feu Vercel. |

## Traitement 4 : test et programme (stockage local, hors de portée de MyLoveLab)

| Rubrique | Contenu |
|---|---|
| Description | Les réponses au test, les scores, les prénoms, dates de naissance, réponses aux exercices, la progression et la photo de profil facultative (réduite à 256 px, encodée dans le navigateur) sont enregistrés dans le stockage local du navigateur (`localStorage`, clés `myrelation_quiz_state_v9_2b` et `myrelation_programme_state_v1`). Rien n'est envoyé aux serveurs de MyLoveLab, qui n'y a pas accès. |
| Données sensibles | Oui (vie affective, intime et sexuelle, art. 9 RGPD), ce qui justifie le choix de ne rien collecter côté serveur par défaut. Le Mode Duo (traitement 7) synchronise une partie de ces données sur un serveur, sur consentement explicite : voir les garde-fous décrits là-bas. |
| Maîtrise par la personne | Bouton « Supprimer toutes mes données » (/programme/profil), « Refaire le test » (résultats), effacement des données de site dans le navigateur. |

## Traitement 5 : inscription à la bêta

| Rubrique | Contenu |
|---|---|
| Description | Lien vers un formulaire Google (Google Forms) hébergé par Google ; les données saisies (e-mail, avis) sont traitées dans le compte Google de l'éditeur. |
| Base légale | Consentement (inscription volontaire). |
| Durées | Jusqu'au lancement de la version complète, puis suppression ou transfert vers l'outil d'e-mailing choisi (avec opt-in vérifié). |
| Point d'attention | Le formulaire Google doit porter une mention d'information (finalité, droits, contact). Aucun e-mail commercial ne peut être envoyé sans consentement explicite (art. L34-5 CPCE). |

## Traitement 6 : lecteurs de podcasts

| Rubrique | Contenu |
|---|---|
| Description | Lecteurs Spotify / Apple Podcasts intégrés sur /podcasts, chargés uniquement au clic ; à partir du clic, ces services déposent leurs propres cookies sous leur responsabilité. |
| Base légale | Action volontaire de la personne (clic) ; information dans la politique de confidentialité. |

## Traitement 7 : Mode Duo (compte facultatif, deux programmes reliés)

| Rubrique | Contenu |
|---|---|
| Finalité | Permettre à deux personnes en couple de relier leurs comptes pour partager entre elles : la météo relationnelle du jour, une question du jour (réponses révélées quand les deux ont répondu), des « pensées » (cœur, petit mot), un résumé de progression (série, niveaux, scores du test par dimension si la personne l'accepte), les dates importantes partagées ; et sauvegarder ses propres données locales pour les retrouver sur un autre appareil. |
| Base légale | Consentement explicite (art. 6.1.a et 9.2.a RGPD) recueilli à la création du compte (case à cocher renvoyant à la politique de confidentialité et aux CGU), retirable par suppression du compte ; exécution du service demandé (art. 6.1.b) pour le lien entre les deux comptes. Option distincte « Partager mes scores du test » (activée par défaut, désactivable). |
| Personnes concernées | Personnes qui créent un compte Duo (15 ans et plus, règle du site). |
| Données | Compte : e-mail, mot de passe haché (bcrypt, géré par Supabase Auth), prénom affiché, langue, dates de création. Duo : identifiant du couple, code d'invitation (7 jours), appartenance. Partagé : météo du jour (0 à 5), réponses libres à la question du jour (≤ 400 caractères), pensées (type + mot ≤ 140 caractères), résumé de progression (JSON : série, niveaux par dimension, nombre de sessions, dernière session, scores du test 0-100 et style d'attachement si option activée), dates importantes (titre, jour, type, répétition, emoji, note). Personnel : sauvegarde JSON des deux clés de stockage local (test et programme, y compris la photo de profil réduite). |
| Données sensibles | Oui (vie affective ; scores du test et météo). Garde-fous : partage limité aux deux membres du duo par des politiques RLS côté base (aucun compte tiers, pas d'accès anonyme) ; option de retrait des scores ; révélation de la question du jour conditionnée à sa propre réponse ; suppression complète en un clic ; pas de profilage ni d'usage marketing ; mesure d'audience sur l'espace Duo masquée (`data-clarity-mask`). |
| Sous-traitant | Supabase Inc. (États-Unis), projet hébergé en région Union européenne (Francfort ou Paris) ; DPA Supabase applicable ; transferts éventuels (support) encadrés par le Data Privacy Framework. Vercel (hébergeur du site) ne stocke pas ces données. |
| Durées | Tant que le compte existe. Codes d'invitation : 7 jours. Suppression immédiate à la demande (`duo_delete_account`, cascade sur toutes les tables). « Me délier » retire les contributions partagées sans supprimer le compte. Recommandé : purge des pensées de plus de 90 jours (tâche `pg_cron`, voir supabase/README.md). |
| Sécurité | HTTPS ; sécurité par ligne (RLS) sur toutes les tables ; fonctions RPC `security definer` vérifiant `auth.uid()` ; clé `service_role` jamais exposée ; limite de 60 pensées par personne et par jour ; mots de passe de 8 caractères minimum ; jetons de session courte durée rafraîchis automatiquement. |
| Droits | Accès et rectification : réglages de l'espace Duo (prénom), export possible sur demande ; effacement : bouton « Supprimer mon compte » ; limitation / opposition : « Me délier », désactivation du partage des scores ; portabilité : sur demande à contact@mylovelab.fr (export JSON). |
| À faire | Si le nombre de comptes devient significatif : formaliser une analyse d'impact (AIPD) compte tenu des données sensibles ; vérifier la signature du DPA Supabase dans le tableau de bord ; configurer un serveur d'envoi d'e-mails avec DPA (Resend, Brevo) avant de réactiver la confirmation d'e-mail. |

## Procédures

- **Demandes de droits** (accès, rectification, effacement, opposition, portabilité, limitation) : reçues à contact@mylovelab.fr, réponse sous 1 mois, vérification raisonnable de l'identité, journal des demandes à tenir (date, nature, réponse).
- **Violation de données** : évaluation dans les 24 h, notification CNIL sous 72 h si risque pour les personnes (art. 33), information des personnes si risque élevé (art. 34). Périmètre réel aujourd'hui : boîte mail, comptes des outils (Clarity, GA4, Vercel, Google Forms) et le projet Supabase du Mode Duo (données de comptes et données partagées).
- **Revue** : à chaque évolution du site (compte, paiement, newsletter, nouveau traceur), mettre à jour ce registre et la politique de confidentialité, et vérifier le bandeau.
