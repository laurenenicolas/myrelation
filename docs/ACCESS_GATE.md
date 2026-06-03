# Gate d'accès — phase de test fermée

Page de garde par mot de passe à l'entrée du site, pour la phase de test
fermée avant le lancement public.

## Comment changer le mot de passe

**1. En local (pour le dev) :** modifier la valeur `ACCESS_CODE` dans
`.env.local` (à la racine du projet) puis relancer `npm run dev`.

**2. En production (sur le vrai site mylovelab.fr) :** le `.env.local`
n'est pas déployé (il est dans `.gitignore`). Pour la prod, il faut :

1. Aller sur https://vercel.com/dashboard
2. Sélectionner le projet `myrelation`
3. **Settings** > **Environment Variables**
4. Modifier la variable `ACCESS_CODE` (ou la créer si elle n'existe pas)
   avec la nouvelle valeur
5. Cocher **Production** (et **Preview** + **Development** si tu veux que
   ce soit le même partout)
6. **Save**
7. Sur le dashboard du projet, onglet **Deployments**, cliquer sur les
   trois points du dernier déploiement et **Redeploy** (sans cache si
   besoin)

> ⚠️ Sans le re-deploy, la nouvelle valeur n'est PAS appliquée — Vercel
> ne propage les variables d'env qu'au build.

## Comment désactiver complètement la gate (passer en site public)

Sur Vercel, ajouter une variable d'environnement :

- Name : `ACCESS_GATE`
- Value : `off`

Puis redéployer. Le middleware laisse passer tout le monde dès qu'il voit
`ACCESS_GATE=off`. Pour réactiver : supprimer la variable (ou la mettre à
n'importe quelle autre valeur) et redéployer.

## Fichiers concernés

- `middleware.ts` (racine) — intercepte toutes les requêtes et redirige
  vers `/access` si pas de cookie valide
- `app/access/page.tsx` — page de garde (server component, vérifie le
  cookie pour rediriger si déjà loggé)
- `app/access/AccessForm.tsx` — formulaire client de saisie du code
- `app/access/layout.tsx` — charge Instrument Serif + Inter pour la page
- `app/api/access/route.ts` — API qui compare le code à `ACCESS_CODE`
  côté serveur et set le cookie `mll-access` (HttpOnly, 7 jours)
- `.env.local` — variable `ACCESS_CODE` pour le dev local (ignoré par git)
- `.env.example` — modèle commitable, pas de vraie valeur

## Sécurité — ce que cette gate fait et ne fait PAS

✅ **Empêche le grand public de tomber sur le site** pendant la phase de
test fermée. C'est le but principal.

✅ Le mot de passe **n'est jamais envoyé au navigateur** : la vérification
se fait côté serveur (API route), et la réponse ne dit que "ok" ou
"invalid".

✅ Le cookie est **HttpOnly** : pas accessible au JavaScript côté client.

❌ **Ce n'est pas un système d'authentification.** Quelqu'un de technique
qui veut entrer pourrait :
- Forger manuellement le cookie `mll-access=ok` dans son navigateur (rien
  ne le signe / le HMAC)
- Inspecter la console réseau et brute-forcer le mot de passe via
  l'API (pas de rate-limiting)

Pour un test entre testeurs c'est largement suffisant. Pour de la vraie
protection (données sensibles, RGPD strict), il faudrait :
- Signer le cookie avec un secret HMAC
- Ajouter un rate-limit sur `/api/access`
- Passer à un vrai système d'auth (NextAuth, Clerk, etc.)

## Mot de passe initial

Au moment de la mise en place, le mot de passe initial est :

```
Kfn7Lp3a
```

(8 caractères, mix casse + chiffres, pas d'ambiguïté 0/O/1/l).

Il est dans `.env.local` (dev). Pour la prod, à toi de le configurer
dans Vercel comme décrit plus haut.
