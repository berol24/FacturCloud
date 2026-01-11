# 🔍 Diagnostic des Erreurs HTTP

## ❌ Problème identifié

Les erreurs montrent que l'application essaie d'appeler l'API sur le **mauvais domaine** :

### Erreurs observées :

1. **Erreur de parsing (status 200)** :
   - `https://app.groupe10.glassworks-playground.fr/clients/my-companies`
   - `https://app.groupe10.glassworks-playground.fr/auth/profile`
   
   **Problème :** Ces appels vont vers le **frontend** (`app.groupe10...`) au lieu du **backend** (`groupe10...`). Nginx sert `index.html` au lieu de JSON, d'où l'erreur de parsing.

2. **Erreur 405 (Method Not Allowed)** :
   - `https://app.groupe10.glassworks-playground.fr/clients/additional`
   
   **Problème :** Même chose, l'appel va vers le frontend au lieu du backend.

---

## 🔍 Cause racine

Certains composants utilisent des **chemins relatifs** (`/clients/my-companies`) au lieu d'utiliser `environment.apiUrl`.

Quand on utilise un chemin relatif qui commence par `/`, Angular utilise l'URL de base du navigateur, qui est `https://app.groupe10.glassworks-playground.fr` (le frontend).

**Exemples problématiques :**
- `navbar.component.ts` : `this.http.get('/clients/my-companies')`
- `profile.ts` : `this.http.get('/auth/profile')`
- `create-company.ts` : `this.http.post('/clients/additional', ...)`

---

## ✅ Solution

Il faut remplacer les chemins relatifs par des URLs complètes utilisant `environment.apiUrl`.

**Avant (incorrect) :**
```typescript
this.http.get('/clients/my-companies')
```

**Après (correct) :**
```typescript
this.http.get(`${environment.apiUrl}/clients/my-companies`)
```

---

## 📋 Fichiers à corriger

1. `src/app/components/navbar/navbar.component.ts` (ligne 105)
2. `src/app/pages/profile/profile.ts` (lignes 161, 312, 354, 401)
3. `src/app/pages/create-company/create-company.ts` (ligne 58)

---

## 🎯 Résumé

**Problème :** Chemins relatifs → appels vers le frontend au lieu du backend  
**Solution :** Utiliser `environment.apiUrl` pour construire les URLs complètes
