# Pense-bête du couple (programme)

Page `/programme/pense-bete` (et `/en/programme/pense-bete`), ajoutée le 8 octobre 2026 à la demande de Laurène : « des notes qu'on puisse se mettre : idées de cadeaux, cette date-là faut que je fasse ça, idées d'activité… ». Accessible depuis l'onglet « Pense-bête » du programme, la carte « Pense-bête » de l'accueil, et depuis le calendrier (« Ajouter une idée pour cette date »).

## Ce que ça fait

- **Saisie rapide** en haut de page : un champ, Entrée pour enregistrer, une catégorie en un clic, une date du calendrier à rattacher (facultatif), des détails (facultatif : où, combien, un lien).
- **Six catégories** (`NOTE_CATEGORIES` dans `app/[locale]/programme/lib/notes.ts`) : 🎁 Idée cadeau, 🍽️ Sortie / resto, 🎒 Activité à deux, ✈️ Voyage / envie, 💬 À lui dire, 📝 Autre. Filtres par catégorie avec compteurs.
- **Rattachement à une date** : une note peut être liée à une date du calendrier (id de `ImportantDate`) ou à une fête affichée (`holiday:<clé>`). Elle affiche alors « pour 🎄 Noël · dans 78 jours », apparaît dans le calendrier (pastille 💡 sur la ligne, liste des idées quand on sélectionne le jour) et **part dans le rappel exporté** (.ics, description de l'événement : « Idées : • … »). Le lien `?pour=<ref>` depuis le calendrier pré-rattache la date dans le formulaire.
- **Fait / épinglé / modifier / supprimer** : une idée cochée « Fait » passe en bas, grisée (masquée par défaut, bouton « Afficher les faites ») ; une idée épinglée remonte en tête.
- **État vide** : cinq idées de départ cliquables (un cadeau mentionné en passant, le resto dont vous parlez depuis des mois, une activité jamais testée…).
- **Accueil** : carte « Pense-bête » avec les 3 idées les plus récentes non faites et le nombre d'idées en attente.

## Données

Store du programme (`myrelation_programme_state_v1`, localStorage) : `notes` + actions `addNote`, `updateNote`, `removeNote`, `toggleNoteDone`, `toggleNotePinned`. Rien n'est envoyé à un serveur ; « Supprimer toutes mes données » efface aussi les notes. Politique de confidentialité FR/EN mise à jour ; page exclue de l'indexation (robots + noindex).

## Idées pour plus tard

- Partage d'une liste d'idées avec l'autre (nécessiterait un serveur ou un export texte).
- Suggestions d'idées tirées du programme (actions du jour non faites).
