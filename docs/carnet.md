# Carnet (programme)

Titre de page et carte d'accueil : « Carnet » tout court (Laurène, 8 oct. : « pas "notre", c'est un truc perso »). Le carnet est personnel, pas partagé avec l'autre.

Page `/programme/carnet` (et `/en/programme/carnet`), créée le 8 octobre 2026 sous le nom « Pense-bête » puis renommée « Carnet » le même jour à la demande de Laurène (terme jugé trop familier). Demande d'origine : « des notes qu'on puisse se mettre : idées de cadeaux, "cette date-là faut que je fasse ça", idées d'activité… ». Accessible depuis l'onglet « Carnet » du programme, la carte « Notre carnet » de l'accueil et le calendrier (« Ajouter une note pour cette date »).

## Ce que ça fait

- **Nouvelle note** : un gros bouton « + Nouvelle note » ouvre une fenêtre (feuille en bas sur mobile) avec un titre, un texte libre (jusqu'à 2 000 caractères), une catégorie, une date à rattacher (facultatif) et « Épingler en haut ». Cliquer sur une note l'ouvre en modification.
- **Six catégories** (`NOTE_CATEGORIES` dans `app/[locale]/programme/lib/notes.ts`) : 🎁 Idée cadeau, 🍽️ Sortie / resto, 🎒 Activité à deux, ✈️ Voyage / envie, 💬 À lui dire, 📝 Note (par défaut). Filtres par catégorie avec compteurs.
- **Rattachement à une date** : une note peut être liée à une date du calendrier (id de `ImportantDate`) ou à une fête affichée (`holiday:<clé>`). Elle affiche « pour 🎄 Noël · dans 78 jours », apparaît dans le calendrier (pastille 💡 sur la ligne, liste des notes du jour sélectionné) et **part dans le rappel exporté** (.ics, description de l'événement). Le lien `?pour=<ref>` depuis le calendrier ouvre la fenêtre avec la date déjà rattachée.
- **Fait / épinglé / modifier / supprimer** : une note cochée passe en bas, grisée, masquée par défaut (« Afficher les faites ») ; une note épinglée remonte en tête. Les textes longs sont coupés avec « Lire la suite ».
- **État vide** : carte « Comment ça marche » en trois points + cinq idées de départ cliquables qui ouvrent la fenêtre pré-remplie.
- **Accueil** : carte « Notre carnet » avec les 3 notes les plus récentes en cours et leur nombre.

## Données

Store du programme (`myrelation_programme_state_v1`, localStorage) : `notes` (`text` = titre, `details` = texte, `category`, `linkedDate`, `done`, `pinned`) + actions `addNote`, `updateNote`, `removeNote`, `toggleNoteDone`, `toggleNotePinned`. Rien n'est envoyé ; « Supprimer toutes mes données » efface aussi le carnet. Politique de confidentialité FR/EN mise à jour ; page exclue de l'indexation.

## Noms envisagés

Carnet (retenu), Nos idées, Mémo, Nos notes, Boîte à idées, Idées & envies.
