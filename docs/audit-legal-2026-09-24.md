# Audit juridique du site mylovelab.fr (droit français, RGPD)

Date : 24 septembre 2026. Périmètre : tout le site public (landing, test, programme, pages dimension, blog, podcasts, contact, pages légales), les outils tiers (Vercel, Microsoft Clarity, Google Analytics 4, FormSubmit, Google Forms, Spotify/Apple), le code qui les charge.

Ce document n'est pas un avis d'avocat. Il applique les textes et la doctrine publique (LCEN, RGPD, loi Informatique et Libertés, lignes directrices CNIL sur les cookies, Code de la consommation) à ce que fait réellement le site.

## Résumé

| Gravité | Constat | État |
|---|---|---|
| Critique | Clarity et Google Analytics chargés pour tous, sans bandeau (interrupteur `CONSENT_REQUIRED = false` resté en mode « MVP » à l'ouverture publique du 9 sept.) | **Corrigé** : bandeau actif, refus aussi simple qu'accepter, choix mémorisé 6 mois, rien chargé avant le choix |
| Critique | Politique de confidentialité fausse (disait « traceurs pour tous, bandeau plus tard » et « réponses gardées le temps de la session ») et incomplète (pas de responsable, de bases légales, de durées, de sous-traitants, de transferts, de droit de réclamation CNIL) | **Corrigée** : réécrite entièrement |
| Élevé | Mentions légales : éditeur déclaré « à titre non professionnel » (anonymat réservé aux particuliers non professionnels ; un service à vocation commerciale doit s'identifier), pas de directeur de la publication | **À compléter par Laurène** (identité, statut, adresse, téléphone) puis mise à jour de la page |
| Élevé | Aucune règle d'âge alors que le contenu aborde l'intimité ; données sensibles (art. 9 RGPD) | **Politique + CGU : service réservé aux majeurs. Contrôle dans le test : décision de Laurène (18 ans recommandé)** |
| Élevé | Enregistrements de session Clarity pouvant capturer les réponses du test et du programme | **Corrigé** : masquage `data-clarity-mask` sur /test et tout le programme ; recommandation : régler aussi le masquage en mode « Strict » dans le tableau de bord Clarity |
| Moyen | Formulaire de contact acheminé par FormSubmit (États-Unis), non mentionné, sans DPA | **Mentionné** dans la politique (avec l'alternative mailto) ; recommandation : remplacer par une route serveur + prestataire européen |
| Moyen | Pas de CGU (nature du service, pas un avis médical, âge, responsabilité, PI, droit applicable) | **Corrigé** : page /cgu créée, liée dans le pied de page et le sitemap |
| Moyen | Aucun moyen simple d'effacer ses données locales dans le programme | **Corrigé** : bouton « Supprimer toutes mes données de cet appareil » sur /programme/profil |
| Moyen | Registre des traitements (art. 30 RGPD) inexistant | **Corrigé** : `docs/rgpd-registre-des-traitements.md` (interne) |
| Faible | Dates « mai 2026 » sur les pages légales | Mises à jour |
| Faible | Bandeau : pas de nom des outils | Choix de Laurène (24 sept.) : bandeau court et générique (finalité, accepter/refuser, lien) ; les outils sont nommés au second niveau, dans la politique de confidentialité, ce que la CNIL admet |

## Ce qui était déjà conforme

- Site en HTTPS, aucune base de données, aucun compte : les réponses restent dans le navigateur (excellent choix vu la sensibilité des données).
- Polices chargées par `next/font` (auto-hébergées, aucun appel à Google Fonts au chargement).
- Pas de photos ou visuels tiers : seulement le logo et l'image de partage.
- Hébergeur (Vercel) et registrar (OVH) mentionnés avec adresse.
- Mentions de propriété intellectuelle présentes.
- Pages personnelles et démo hors indexation (`robots.txt`, noindex).
- Discours commercial prudent : « pas une étude scientifique », « score non validé statistiquement », « ne remplace pas une thérapie » (utile contre le grief de pratique commerciale trompeuse, art. L121-2 C. conso).
- Numéros d'aide (3919, 17, 114, 3114) présents.
- Lecteurs de podcasts chargés seulement au clic (pas de cookie tiers avant), note de droits sur la page.
- Aucune newsletter collectée sur le site (le lien « bêta » renvoie vers un Google Form ; voir registre).

## Ce qui reste à faire par Laurène

1. **Mentions légales** : fournir le statut (micro-entreprise, société, association, ou aucun pour l'instant), le nom et prénom ou la dénomination, l'adresse (ou une adresse de domiciliation), un numéro de téléphone, le numéro SIREN/RCS s'il existe, le nom du directeur ou de la directrice de la publication. Sans statut déclaré, un site à vocation commerciale doit tout de même identifier la personne physique qui l'édite.
2. **Âge minimum dans le test** : valider le blocage sous 18 ans à la question « date de naissance » (message doux, sans jugement), ou choisir 15 ans (âge du consentement numérique en France) avec, dans ce cas, une mention spécifique.
3. **Clarity** : dans le tableau de bord, Settings → Masking → « Strict » (ceinture et bretelles avec le masquage déjà posé dans le code).
4. **Google Analytics 4** : Admin → Paramètres des données → Conservation : 14 mois (ou 2 mois), et « Signaux Google » désactivés.
5. **Formulaire Google de la bêta** : ajouter une phrase d'information en tête du formulaire (qui collecte, pourquoi, contact, droits). Ne jamais envoyer d'e-mail commercial sans un consentement explicite.
6. **Formulaire de contact** : à terme, remplacer FormSubmit par un envoi maîtrisé (route serveur + Brevo, ou Resend avec DPA). En attendant, l'adresse mailto reste proposée.
7. **Le jour d'une offre payante** : conditions générales de vente, information précontractuelle, droit de rétractation (14 jours, avec exception pour les contenus numériques si renonciation expresse), médiateur de la consommation, facturation, TVA. À prévoir avant d'ouvrir le paiement.
8. **Registre** : le relire une fois, le dater, et le mettre à jour à chaque nouveauté (compte, paiement, newsletter, nouveau traceur).

## Points de vigilance à garder en tête

- **Données sensibles** : tant que rien n'est stocké côté serveur, l'exposition est minimale. Le jour où un compte ou une synchronisation existent, il faudra : consentement explicite, chiffrement, analyse d'impact (AIPD), et probablement un DPO.
- **Mineurs** : sans contrôle d'âge, un mineur peut passer le test. Le blocage à la date de naissance est la mesure la plus simple et la plus lisible.
- **Vercel Analytics / Speed Insights** : non activés dans le code. S'ils sont activés depuis le tableau de bord Vercel, vérifier leur statut cookies.
- **Marque** : « MyLoveLab » n'a pas été vérifiée auprès de l'INPI dans cet audit ; un dépôt de marque protège le nom.
- **Accessibilité (RGAA)** : non obligatoire pour une structure de cette taille, mais bonne pratique.
