# Gate d'accès — supprimée le 9 septembre 2026

Le site est public. Le middleware qui redirigeait tout le monde vers `/access`
pendant la phase de test fermée a été **retiré du code** (avec la page
`/access`), pour supprimer le risque qu'une variable Vercel oubliée ou
modifiée referme le site par accident et fasse désindexer toutes les pages
par Google.

Les variables Vercel `ACCESS_GATE` et `ACCESS_CODE` ne servent plus à rien :
tu peux les supprimer dans Settings → Environment Variables.

## Ce qui reste : le code de `/programme/demo`

```
mylovelab2026
```

La page testeur `/programme/demo` (activation d'un profil de démo, mode
admin, réinitialisation) demande toujours ce code, vérifié par
`app/api/access/route.ts` (constante `FALLBACK_CODE`). Comparaison insensible
à la casse et aux espaces.

Pour le changer : édite `FALLBACK_CODE` dans `app/api/access/route.ts`,
commit, push. Vercel redéploie en ~1 min.

`/programme/demo` et `/api/` sont exclus de l'indexation (robots.txt +
balise noindex).

## Pour refermer le site un jour

Recréer un `middleware.ts` à la racine qui vérifie un cookie et redirige vers
une page de garde. L'ancienne implémentation est dans l'historique git
(commit précédant la suppression, `git log -- middleware.ts`).
