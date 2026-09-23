# Section Podcasts : cadre juridique et mails aux créateurs

Page : `/podcasts` (données dans `content/podcasts.ts`).

> **Décision du 23 sept. 2026** : la page ne garde que les émissions avec un lecteur officiel intégrable (8 fiches). Les mails ci-dessous sont **optionnels** : intégrer un lecteur fourni par Spotify ou Apple ne demande aucune autorisation. Ils restent utiles si un jour on veut des liens retour ou lever la petite zone grise des conditions Spotify (« pas d'usage commercial », publicité tolérée).

## Ce qu'on fait, et pourquoi c'est propre

- **On n'héberge aucun fichier audio.** Chaque émission est jouée par le **lecteur officiel** de sa plateforme (Spotify ou Apple Podcasts), chargé seulement quand le visiteur clique. Ces lecteurs existent précisément pour être intégrés sur d'autres sites, et les écoutes sont comptées pour le créateur.
- **Radio France** (La Clinique de l'amour, La Séparation) : ses conditions interdisent d'intégrer son lecteur sans accord écrit → **liens seulement**.
- **ARTE Radio** (Trouble dans le couple) : licence Creative Commons **non commerciale** → **lien seulement**.
- Nuance à connaître : les conditions du widget Spotify disent « pas d'usage commercial » tout en autorisant les sites avec publicité. C'est la pratique courante sur tous les sites média, mais la façon la plus propre de lever le doute est de **prévenir les créateurs**. C'est l'objet des mails ci-dessous.
- Si un créateur préfère ne pas être intégré : dans `content/podcasts.ts`, retirer la ligne `embed:` de sa fiche → elle bascule automatiquement en liens. S'il ne veut pas figurer du tout : supprimer sa fiche.

## Pourquoi écrire aux créateurs (au-delà du juridique)

Un mail court et sincère apporte souvent : un partage de la page sur leurs réseaux, parfois **un lien vers mylovelab.fr** depuis leur site ou leurs notes d'épisode (c'est le levier de référencement le plus fort qui nous manque), et parfois une invitation à parler du test dans un épisode.

## Mail type (à adapter en 2 lignes par destinataire)

**Objet :** Votre podcast recommandé sur MyLoveLab

Bonjour [Prénom],

Je m'appelle Laurène, je suis la fondatrice de MyLoveLab (mylovelab.fr), un test et un programme pour aider les couples à comprendre ce qui se passe entre eux et à progresser, dimension par dimension.

Nous venons d'ouvrir une page qui recommande les podcasts que nous trouvons les plus justes sur le couple, et [Nom du podcast] en fait partie : [1 phrase sincère sur ce qu'on aime, ex. « votre épisode sur ... est exactement ce qu'on essaie de transmettre »].

Concrètement, la fiche présente l'émission, dit pourquoi on la recommande, et intègre votre lecteur officiel [Spotify / Apple Podcasts] avec des liens vers vos plateformes. Nous n'hébergeons rien : toutes les écoutes sont chez vous. La page : mylovelab.fr/podcasts

Je voulais vous prévenir, et vous demander si cette présentation vous convient. Si vous préférez que nous mettions un simple lien sans lecteur, ou que nous retirions l'émission, un mot suffit et je le fais dans la journée.

Et si un jour le sujet vous intéresse, je serais ravie d'échanger sur ce que nous construisons.

Belle journée,
Laurène
MyLoveLab, mylovelab.fr

## Où envoyer

| Podcast | Canal trouvé |
|---|---|
| Au Cœur du Couple | site amourtoujours.co (formulaire) ou Instagram @amourtoujoursmedia |
| L'Espace du Couple | lespaceducouple.com (page contact) |
| Psychologie et Bien-être | psychologue.net (contact du site) |
| LOVECARE (Thérèse Hargot) | theresehargot.com (contact) |
| EX… (Agathe Lecaron) | page Acast shows.acast.com/ex ou Instagram |
| Chagrins d'amour | Instagram @chagrinsdamour ou chagrinsdamour.home.blog |
| Le Cœur sur la table | Binge Audio, binge.audio (contact) |
| AMOURS (Léa Bordier) | adresse publique sur son site : lea.bordier@gmail.com |
| Couples En Thérapie (Mathilde Defer) | page Spotify for Creators (creators.spotify.com/pod/profile/mathilde-defer) ou Instagram |
| Couple et amour (Gwenn Melscoët) | page Spotify / Apple de l'émission, ou son site de thérapeute |
| Les chemins du couple (Céline Domecq) | contact@celine-domecq.com (adresse publique) |
| Amour, Café & Thérapie (Laura Baldini) | mllelaurabaldini.com |
| Raviver le désir sexuel (François Renaud) | francois-renaud.mykajabi.com |
| Émotions (Louie Media) | louiemedia.com (contact) |
| Yes, I Do ! (Carole Rocha) | podcast.yesido@gmail.com (adresse publique) |

Les émissions en « liens seulement » (France Culture, ARTE Radio, Canal-U) n'ont pas besoin d'être prévenues : un lien vers une page publique ne demande aucune autorisation.

## Après les réponses

- Oui → rien à faire (éventuellement leur envoyer un « merci » avec un visuel).
- « Lien seulement » → retirer `embed:` de la fiche.
- Non → supprimer la fiche.
- Pas de réponse au bout de 3 semaines → on laisse en l'état (les lecteurs officiels sont faits pour ça), en gardant le mail comme preuve de bonne foi.
