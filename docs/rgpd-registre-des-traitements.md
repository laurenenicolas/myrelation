# Registre des activités de traitement (RGPD, art. 30)

Document interne, à ne pas publier. À tenir à jour à chaque nouveau traitement (compte utilisateur, paiement, newsletter, etc.).

- **Responsable du traitement** : l'éditeur de mylovelab.fr (voir mentions légales), contact@mylovelab.fr.
- **Délégué à la protection des données (DPO)** : non désigné (non obligatoire à ce stade : pas de suivi à grande échelle, aucune donnée sensible traitée côté serveur).
- **Dernière mise à jour** : 24 septembre 2026.

## Vue d'ensemble

Le site n'a ni compte utilisateur, ni base de données, ni serveur applicatif stockant des données personnelles. Le test et le programme s'exécutent dans le navigateur ; leurs données restent dans le stockage local de l'appareil de la personne (voir « Traitement 4 », qui n'est pas un traitement de MyLoveLab au sens strict mais est documenté par transparence).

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
| Données sensibles | Oui (vie affective, intime et sexuelle, art. 9 RGPD), ce qui justifie le choix de ne rien collecter côté serveur. Si un jour ces données étaient synchronisées sur un serveur (comptes), il faudrait : consentement explicite, chiffrement, analyse d'impact (AIPD), et probablement un DPO. |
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

## Procédures

- **Demandes de droits** (accès, rectification, effacement, opposition, portabilité, limitation) : reçues à contact@mylovelab.fr, réponse sous 1 mois, vérification raisonnable de l'identité, journal des demandes à tenir (date, nature, réponse).
- **Violation de données** : évaluation dans les 24 h, notification CNIL sous 72 h si risque pour les personnes (art. 33), information des personnes si risque élevé (art. 34). Périmètre réel aujourd'hui : boîte mail et comptes des outils (Clarity, GA4, Vercel, Google Forms).
- **Revue** : à chaque évolution du site (compte, paiement, newsletter, nouveau traceur), mettre à jour ce registre et la politique de confidentialité, et vérifier le bandeau.
