# 📋 Fonctionnalités Multi-Entreprises - Todo List

## 🎯 Objectif
Permettre à un administrateur de créer plusieurs entreprises et de basculer facilement entre elles.

---

## 🔧 Backend (NestJS)

### 1. Création d'entreprise supplémentaire
- [ ] **DTO** : Créer `CreateAdditionalClientDto` (sans email/password utilisateur)
- [ ] **Service** : Ajouter `createAdditionalCompany(userId, dto)` dans `ClientService`
  - Crée uniquement un nouveau `Client`
  - Crée une liaison `ClientUser` avec rôle `Admin`
- [ ] **Controller** : Route `POST /clients/additional` protégée par `JwtAuthGuard`

### 2. Gestion du clientId sélectionné
- [ ] **Modifier les contrôleurs** pour accepter :
  - Header HTTP `X-Current-Client-Id` OU
  - Paramètre query `?clientId=X`
- [ ] **Vérifier l'accès** : L'utilisateur doit avoir accès au `clientId` demandé
- [ ] **Fallback** : Si non fourni, utiliser `user.clients[0].clientId` (rétrocompatibilité)

---

## 🎨 Frontend (Angular)

### 3. Gestion de l'entreprise sélectionnée
- [ ] **AuthService** : Ajouter méthodes
  - `getAllClients()` : Récupère toutes les entreprises depuis le JWT
  - `setCurrentClientId(clientId)` : Sauvegarde dans `localStorage`
  - `getCurrentClientId()` : Lit depuis `localStorage` (au lieu de toujours prendre le premier)
  - `getClientId()` : Modifier pour utiliser `getCurrentClientId()`

### 4. Interface utilisateur
- [ ] **NavbarComponent** : Ajouter sélecteur d'entreprise (dropdown)
  - Affiche toutes les entreprises de l'utilisateur
  - Indique l'entreprise actuellement sélectionnée
  - Sauvegarde la sélection dans `localStorage` au changement
- [ ] **Menu utilisateur** : Bouton "Créer une nouvelle entreprise"
  - Formulaire de création (nom, SIRET, adresse, etc.)
  - Appel à `POST /clients/additional`
  - Recharger la liste des entreprises après création

### 5. Intercepteur HTTP
- [ ] **AuthInterceptor** : Ajouter automatiquement le header `X-Current-Client-Id` dans toutes les requêtes
- [ ] **Gestion du changement** : Recharger/mettre à jour l'interface après changement d'entreprise

---

## 📝 Notes importantes

- **Sécurité** : Toujours vérifier que l'utilisateur a accès au `clientId` demandé
- **Rétrocompatibilité** : Si aucun `clientId` n'est fourni, utiliser le premier client (comportement actuel)
- **Stockage** : Utiliser `localStorage` pour persister l'entreprise sélectionnée
- **JWT** : Le token contient déjà le tableau `clients` avec toutes les entreprises

---

## ✅ Priorités

1. **Phase 1** : Backend - Création d'entreprise supplémentaire (todos 1-3)
2. **Phase 2** : Frontend - Sélection d'entreprise (todos 4-5, 8)
3. **Phase 3** : Backend - Acceptation du clientId sélectionné (todo 7)
4. **Phase 4** : Frontend - Interface et intercepteur (todos 6, 9-10)

