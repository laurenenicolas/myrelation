# MyRelation · Handoff pour une nouvelle session Claude Code

Copie-colle ce prompt dans une nouvelle session Claude Code (depuis le dossier
`T:\Données\Laurène\Desktop\SAAS\myrelation\` ou son parent) :

---

```
Je continue le travail sur MyRelation, mon SaaS de test de couple.

État actuel :
- L'app est déployée en prod sur https://myrelation.vercel.app
- Le code est en local à T:\Données\Laurène\Desktop\SAAS\myrelation\
- Stack : Next.js 16 + TypeScript + Tailwind v3 + Zustand
- Polices : Roboto partout (bold 700 pour les titres)
- Couleurs : brand #E63E5C, fond #FFF8F0

3 surfaces qui marchent :
1. Landing (public/landing.html) — prototype HTML statique
2. Quiz adaptatif v9.2 (/test) — 47 questions, prénoms collectés (Q1A user, Q1C partner),
   résultats avec top 3 portraits cliquables, CTA "Commencer à m'améliorer"
   qui fait le bridge vers le programme
3. Programme (/programme) — verrouillé tant que le quiz n'est pas fait (gate
   QuizGateScreen). Une fois le quiz fait, profil + 7 dimensions + portraits
   sont calculés depuis les vraies données du quiz via le bridge dans
   app/test/lib/bridge-to-programme.ts.

Tout le détail (architecture, fichiers, stores localStorage, contenu pédagogique
à intégrer, à-faire ensuite) est dans ta mémoire auto sous project_myrelation.md.
Lis-la avant de commencer.

Commandes :
- Dev : npm.cmd run dev (PowerShell, donc le .cmd est important)
- Build : npm.cmd run build
- Redéploiement prod : vercel.cmd deploy --prod --yes
- Node est installé via winget à C:\Program Files\nodejs\

À noter :
- Le dossier myrelation/ a déjà été vidé une fois entre deux sessions Claude
  Code. Si tu trouves le dossier presque vide en arrivant, dis-le-moi tout
  de suite et on tirera depuis Git ou on reconstruira.
- Aucune monétisation visible (paiement et abonnement retirés pour le MVP)
- Aucun témoignage / faux avis (retirés pour le MVP)

Voici ce que je veux faire maintenant : [DÉCRIS ICI CE QUE TU VEUX FAIRE]
```

---

## Mémoire auto

Tu as 4 fichiers de mémoire dans
`C:\Users\Laurène\.claude\projects\T--Donn-es-Laur-ne-Desktop-SAAS\memory\` :

- `MEMORY.md` — l'index
- `user_profile.md` — qui tu es
- `project_myrelation.md` — l'état complet du projet (le plus important)
- `feedback_french.md` — toujours répondre en français avec tutoiement

Cette mémoire est chargée automatiquement dans chaque nouvelle session Claude
Code que tu lances depuis ton ordi. Tu n'as rien à faire pour qu'elle persiste.
