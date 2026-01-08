# Configuration de l'API

## 📍 URL de l'API

Votre API est configurée sur : **`https://groupe10.glassworks-playground.fr`**

## 🔧 Configuration des Environnements

### Développement (`src/environments/environment.ts`)

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://groupe10.glassworks-playground.fr', // URL de l'API de production
};
```

**Utilisation** : En développement, vous utilisez directement l'API de production. Les requêtes iront vers `https://groupe10.glassworks-playground.fr`.

**Note** : Si vous préférez utiliser une API locale en développement, vous pouvez :
- Mettre `apiUrl: ''` (vide) et utiliser le proxy configuré dans `proxy.conf.json`
- Ou mettre `apiUrl: 'http://localhost:3000'` si votre API tourne en local

### Production (`src/environments/environment.prod.ts`)

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://groupe10.glassworks-playground.fr', // URL complète de votre API
};
```

**Utilisation** : En production, tous les services construiront automatiquement les URLs complètes :
- `/auth/login` → `https://groupe10.glassworks-playground.fr/auth/login`
- `/clients/users` → `https://groupe10.glassworks-playground.fr/clients/users`
- etc.

## 🔄 Comment ça fonctionne

Tous les services utilisent maintenant `environment.apiUrl` pour construire les URLs :

1. **AuthService** : `getApiUrl()` retourne `${environment.apiUrl}/auth` ou `/auth`
2. **UserManagementService** : `getApiUrl()` retourne `${environment.apiUrl}/clients` ou `/clients`
3. **DashboardService** : Utilise `${environment.apiUrl}/dashboard` ou `/dashboard`
4. **Autres services** : Même logique pour `/comptes`, `/articles`, etc.

## 🌐 Configuration Nginx (Optionnel)

Si votre frontend et votre API sont sur le même domaine, vous pouvez configurer nginx pour faire le proxy et utiliser des chemins relatifs :

1. Dans `environment.prod.ts`, mettez `apiUrl: ''` (vide)
2. Configurez nginx pour rediriger les requêtes API vers le backend
3. Les chemins relatifs fonctionneront automatiquement

Voir `nginx.conf.example` pour un exemple de configuration.

## ✅ Vérification

Pour vérifier que la configuration fonctionne :

1. **En développement** :
   ```bash
   npm start
   # Ouvrez http://localhost:4200
   # Les requêtes API iront vers localhost:3000 via le proxy
   ```

2. **En production** :
   ```bash
   npm run build
   # Déployez sur le VPS
   # Les requêtes API iront vers https://groupe10.glassworks-playground.fr
   ```

## 🔍 Dépannage

### Les appels API ne fonctionnent pas en production

1. Vérifiez que `environment.prod.ts` contient la bonne URL
2. Vérifiez que l'API est accessible : `curl https://groupe10.glassworks-playground.fr/health`
3. Vérifiez les CORS dans le backend si nécessaire
4. Ouvrez la console du navigateur pour voir les erreurs

### Erreurs CORS

Si vous avez des erreurs CORS, assurez-vous que le backend autorise les requêtes depuis votre domaine frontend :
- Frontend : `https://app.groupe10.glassworks-playground.fr`
- API : `https://groupe10.glassworks-playground.fr`

