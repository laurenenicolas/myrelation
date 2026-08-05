# Gate d'accès — phase de test fermée

Page de garde par mot de passe à l'entrée du site, pour la phase de test
fermée avant le lancement public.

## 🔑 Mot de passe actuel

```
mylovelab2026
```

Défini dans `app/api/access/route.ts`, constante `FALLBACK_CODE`.
Comparaison insensible à la casse et aux espaces (donc `MyLoveLab2026`
marche aussi). Sert pour la gate du site ET pour la page `/programme/demo`.

> ⚠️ Note (août 2026) : une variable d'env `ACCESS_CODE` avait été posée sur
> Vercel avec une valeur oubliée, ce qui écrasait le mot de passe du code et
> le rendait imprévisible. Le code ignore désormais cette variable et se base
> uniquement sur `FALLBACK_CODE`. Tu peux supprimer `ACCESS_CODE` dans les
> Environment Variables de Vercel (elle ne sert plus à rien). Pour revenir un
> jour au pilotage par variable d'env, voir le commentaire dans `route.ts`.

## Comment changer le mot de passe (option simple ✅)

**La méthode rapide, qui ne demande PAS de toucher à Vercel :**

1. Ouvre `app/api/access/route.ts`
2. Trouve la ligne `const FALLBACK_CODE = 'Kfn7Lp3a';`
3. Remplace `'Kfn7Lp3a'` par le nouveau mot de passe
4. Sauvegarde, commit, push (ou demande à Claude de le faire)
5. Vercel redéploie automatiquement en ~1 min
6. Le nouveau mot de passe est actif

**Avantage** : zéro étape sur Vercel, ça marche directement.
**Inconvénient** : le mot de passe est visible dans le code GitHub. Pas
un problème pour une phase de test fermée (qui n'est pas une vraie
protection de toute façon, cf. section Sécurité plus bas).

## Comment changer le mot de passe (option propre, si tu as le temps)

Pour cacher le mot de passe du code GitHub, tu peux le mettre en
variable d'environnement Vercel. Si cette variable existe, elle
**override** la valeur du code.

1. Va sur https://vercel.com/dashboard
2. Sélectionne le projet `myrelation`
3. **Settings** (en haut) → **Environment Variables** (à gauche)
4. **Add New** :
   - Key : `ACCESS_CODE`
   - Value : ton mot de passe
   - Coche **Production** + **Preview** + **Development**
5. **Save**
6. Onglet **Deployments** → 3 points sur le dernier → **Redeploy**

> Note : c'est disponible sur le plan **Hobby** (gratuit) de Vercel, pas
> besoin de Pro. Si l'UI te perd, reste sur l'option simple ci-dessus.

## Comment désactiver complètement la gate (passer en site public)

Quand tu seras prête à lancer, deux options :

**Option A (simple, via code)** : ouvre `middleware.ts` à la racine et
remplace tout le contenu de la fonction `middleware` par :
```ts
export function middleware() {
  return NextResponse.next();
}
```
Push, déploiement, la gate ne bloque plus personne.

**Option B (via Vercel)** : Settings → Environment Variables → ajoute
`ACCESS_GATE` = `off` → Save → Redeploy.

## Fichiers concernés

- `middleware.ts` (racine) — intercepte toutes les requêtes et redirige
  vers `/access` si pas de cookie valide
- `app/access/page.tsx` — page de garde (server component)
- `app/access/AccessForm.tsx` — formulaire client de saisie du code
- `app/access/layout.tsx` — charge Instrument Serif + Inter
- `app/api/access/route.ts` — **ici qu'on change le mot de passe**
- `.env.local` (local uniquement, ignoré par git) — surcharge pour le dev
- `.env.example` — modèle pour la doc

## Sécurité — ce que cette gate fait et ne fait PAS

✅ **Empêche le grand public de tomber sur le site** pendant la phase de
test fermée. C'est le but principal.

✅ Cookie HttpOnly (pas accessible au JS client).

✅ Comparaison côté serveur uniquement (la requête ne renvoie que
"ok" / "invalid", jamais le mot de passe).

❌ **Ce n'est pas un système d'authentification.** Quelqu'un de
technique pourrait :
- Lire le `FALLBACK_CODE` dans le repo GitHub si tu n'as pas configuré
  la variable d'env Vercel
- Forger manuellement le cookie `mll-access=ok` dans son navigateur
- Brute-forcer l'API (pas de rate-limiting)

Pour de la vraie protection (données sensibles, RGPD strict), il
faudrait un vrai système d'auth (NextAuth, Clerk, etc.) et un cookie
signé HMAC.

Pour une phase de test fermée entre testeurs prévenus, c'est largement
suffisant.
