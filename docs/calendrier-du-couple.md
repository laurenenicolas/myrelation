# Calendrier du couple (programme)

Page `/programme/calendrier` (et `/en/programme/calendrier`), ajoutée le 7 octobre 2026. Accessible depuis l'onglet « Calendrier » du programme, la carte « Nos dates importantes » du profil, la carte « À venir » et le module « Notre calendrier » de l'accueil.

## Ce que ça fait

- **Dates importantes** : anniversaire du couple, anniversaires, dates perso (titre, date, type, répétition annuelle, rappels, emoji, note). Pré-remplies une fois à partir du test (début du couple Q0, dates de naissance Q1 et Q1B) ; modifiables et supprimables.
- **Fêtes** : catalogue de 15 fêtes dans `app/[locale]/programme/lib/dates.ts` (`HOLIDAYS`), chacune activable. Dates fixes (Saint-Valentin, Noël, Halloween, journée des droits des femmes…) et dates mobiles calculées chaque année (Pâques par l'algorithme de Meeus, fête des mères française avec la règle de la Pentecôte, fête des pères le troisième dimanche de juin). Par défaut : Nouvel An, Saint-Valentin, journée des droits des femmes, Pâques, fêtes des mères et des pères, Halloween, Noël, Saint-Sylvestre.
- **Grille mensuelle** (lundi en premier), points colorés par type. Un clic sur un jour le sélectionne et montre son détail ; un deuxième clic sur le même jour, un clic droit ou un appui long (téléphone) ouvre directement l'ajout d'une date à cette date (demande de Laurène du 7 oct.).
- **Colonne de droite** dans cet ordre (demande de Laurène) : les fêtes à afficher, puis « Ton agenda » (export), puis « Importer un calendrier ».
- **À venir** sur 12 mois avec compte à rebours (« dans 12 jours ») et nième anniversaire (« 3 ans ensemble », « 27 ans »).
- **Rappels** : une semaine avant, la veille, le jour même. Ils sont **portés par l'agenda de la personne** (fichier .ics avec VALARM à 9 h), car le site n'a pas de serveur ni de notifications push. Dans le site : pastille rose sur l'onglet « Calendrier » quand une date tombe dans les 7 jours, et carte « À venir » sur l'accueil.
- **Ajout d'une date** : bouton « + Ajouter une date » (en haut, dans « À venir », sur un jour sélectionné, et depuis le profil via `?ajouter=1`) qui ouvre une fenêtre (feuille en bas sur mobile) : titre, date, type, répétition, rappels, emoji, note. Échap ou le fond pour fermer.
- **Import** : bouton « Importer un fichier (.ics) » dans la colonne de droite. `parseIcs` lit les VEVENT (SUMMARY, DTSTART, RRULE, DESCRIPTION, UID), `prepareImport` ignore nos propres fêtes ré-importées, les doublons (titre + jour-mois), les dates uniques déjà passées et les répétitions non annuelles ; « anniversaire/birthday » dans le titre donne le type anniversaire ; maximum 200 dates par import.
- **Export** : bouton « Télécharger le calendrier (.ics) » (tout : dates annuelles avec RRULE, fêtes fixes annuelles, fêtes mobiles écrites pour 5 ans) ; par ligne, un bouton Google Agenda (lien `calendar.google.com/calendar/render`) et un .ics unitaire. iPhone : ouvrir le fichier → « Ajouter tout ». Google Agenda : Paramètres → Importer et exporter.

## Données

Tout est dans le store du programme (`myrelation_programme_state_v1`, localStorage) : `dates`, `holidaysOn`, `datesSeeded`. Rien n'est envoyé à un serveur. « Supprimer toutes mes données » efface aussi le calendrier. La politique de confidentialité (FR et EN) mentionne ces données. `/programme/calendrier` est exclu de l'indexation (robots + noindex).

## Limites connues

- Pas de notification push ni d'e-mail : les rappels vivent dans l'agenda après export.
- Pas d'abonnement webcal (il faudrait un serveur) : si on ajoute une date après l'export, il faut réexporter ou ajouter la date seule via son bouton.
- Fêtes françaises uniquement pour les dates mobiles (fête des mères/pères) ; les libellés existent en anglais.
