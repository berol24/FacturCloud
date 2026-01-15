# MyInvoice - Frontend Angular

Application web Angular pour la gestion de factures électroniques avec interface utilisateur moderne et intuitive.

## Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Démarrage](#démarrage)
- [Structure du projet](#structure-du-projet)
- [Build et déploiement](#build-et-déploiement)
- [Auteurs](#auteurs)

## Fonctionnalités

- **Authentification** : Connexion sécurisée avec JWT
- **Tableau de bord** : Vue d'ensemble des factures et statistiques
- **Création de factures** : Assistant en plusieurs étapes
  - Informations client (avec préremplissage SIRET)
  - Sélection d'articles
  - Aperçu et validation
- **Gestion des clients** : CRUD complet avec coordonnées bancaires (IBAN/BIC)
- **Gestion des entreprises** : Multi-entreprises avec affiliations
- **Liste des factures** : Affichage, filtrage, recherche
- **Gestion des paiements** : Suivi des paiements avec calcul automatique du montant restant
  - Enregistrement de paiements (chèque, virement, carte, autre)
  - Calcul en temps réel du montant restant à payer
  - Statut de paiement automatique (non payé, partiellement payé, payé)
  - Historique des paiements avec possibilité de suppression
- **Profil utilisateur** : Gestion du compte et des entreprises affiliées
- **Téléchargement PDF** : Factures au format Factur-X
- **Interface moderne** : Design responsive et professionnel

## Technologies

- **Framework** : Angular 21.x
- **Langage** : TypeScript 5.9
- **Routing** : Angular Router
- **Forms** : Reactive Forms & Template-driven Forms
- **HTTP** : HttpClient avec interceptors
- **State Management** : Services Angular avec RxJS
- **Styling** : CSS3 avec design moderne

## Prérequis

- Node.js >= 18.x
- npm >= 9.x
- Backend API NestJS (voir le README du backend)

## Installation

### 1. Cloner le projet

```bash
git clone <repository-url>
cd myinvoice
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration

Le fichier `src/environments/environment.ts` contient la configuration par défaut :

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000'
};
```

Pour la production, modifier `src/environments/environment.prod.ts` :

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.groupe10.glassworks-playground.fr'
};
```

### 4. Configuration du proxy (développement)

Le fichier `proxy.conf.json` est configuré pour rediriger les requêtes API vers le backend :

```json
{
  "/api/*": {
    "target": "http://localhost:3000",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

## Démarrage

### Mode développement

```bash
npm start
```

L'application sera accessible sur `http://localhost:4200`

Le serveur de développement redémarre automatiquement lors des modifications.

### Build de production

```bash
npm run build
```

Les fichiers compilés seront dans le dossier `dist/myinvoice/`

## Structure du projet

```
src/
├── app/
│   ├── auth/                    # Module d'authentification
│   │   ├── login.component.ts
│   │   └── login.component.css
│   ├── components/              # Composants réutilisables
│   │   ├── navbar/             # Barre de navigation
│   │   ├── dashboard/           # Tableau de bord
│   │   ├── comptes/            # Gestion des comptes
│   │   └── chatbot/            # Chatbot d'aide
│   ├── invoice/                # Module factures
│   │   ├── invoice-wizard.component.ts
│   │   ├── customer-step.component.ts
│   │   ├── products-step.component.ts
│   │   ├── review-step.component.ts
│   │   ├── invoice-list.component.ts
│   │   ├── invoice-detail.component.ts
│   │   └── invoice.service.ts
│   ├── pages/                  # Pages principales
│   │   ├── profile/            # Profil utilisateur
│   │   ├── create-client/      # Création client
│   │   ├── create-company/      # Création entreprise
│   │   └── ...
│   ├── services/               # Services Angular
│   │   ├── auth.service.ts
│   │   ├── client.service.ts
│   │   ├── invoice.service.ts
│   │   ├── payment.service.ts  # Service de gestion des paiements
│   │   └── ...
│   ├── guards/                 # Guards de route
│   │   └── auth.guard.ts
│   ├── interceptors/          # HTTP Interceptors
│   │   ├── auth.interceptor.ts
│   │   └── error.interceptor.ts
│   ├── models/                 # Modèles TypeScript
│   └── utils/                  # Utilitaires
├── assets/                     # Ressources statiques
├── environments/               # Configuration par environnement
└── styles.css                  # Styles globaux
```

## Composants principaux

### Assistant de création de facture

L'assistant en plusieurs étapes guide l'utilisateur :

1. **Étape Client** : Informations du client avec recherche SIRET
2. **Étape Articles** : Sélection et configuration des articles
3. **Étape Aperçu** : Vérification avant publication

### Gestion des clients

- Création avec formulaire multi-étapes
- Modification des informations
- Préremplissage automatique via API SIRET
- Gestion des coordonnées bancaires (IBAN/BIC)

### Tableau de bord

- Vue d'ensemble des factures
- Statistiques (total HT, TTC, nombre de factures)
- Accès rapide aux fonctionnalités principales

## Scripts disponibles

- `npm start` - Démarrer le serveur de développement
- `npm run build` - Build de production
- `npm run build:dev` - Build de développement
- `npm run watch` - Build en mode watch
- `npm test` - Exécuter les tests

## Authentification

L'application utilise JWT pour l'authentification :

- **Login** : Connexion avec email/mot de passe
- **Token refresh** : Renouvellement automatique du token
- **Logout** : Déconnexion et nettoyage du localStorage
- **Guards** : Protection des routes nécessitant une authentification

## Communication avec l'API

### Services HTTP

Les services Angular utilisent `HttpClient` pour communiquer avec l'API :

```typescript
// Exemple : InvoiceService
getInvoices(): Observable<Invoice[]> {
  return this.http.get<Invoice[]>(`${this.apiUrl}/invoices`);
}
```

### Interceptors

- **AuthInterceptor** : Ajoute automatiquement le token JWT aux requêtes
- **ErrorInterceptor** : Gère les erreurs HTTP et affiche des messages appropriés

## Fonctionnalités avancées

### Recherche SIRET

Intégration avec l'API gouvernementale pour préremplir automatiquement les informations d'une entreprise à partir de son SIRET.

### Gestion multi-entreprises

Les utilisateurs peuvent être affiliés à plusieurs entreprises et basculer entre elles.

### Gestion des paiements

Pour les factures publiées, le système permet de :

- **Enregistrer des paiements** : Ajouter des paiements avec date, montant, moyen de paiement et référence
- **Suivi automatique** : Calcul automatique du montant restant à payer
- **Statut de paiement** : Mise à jour automatique du statut (non payé, partiellement payé, payé)
- **Validation** : Empêche les paiements supérieurs au montant restant
- **Historique** : Liste de tous les paiements avec possibilité de suppression
- **Calcul en temps réel** : Le montant restant se met à jour automatiquement

Les moyens de paiement supportés :
- Chèque
- Virement bancaire
- Carte bancaire
- Autre

### Téléchargement PDF

Les factures sont téléchargées au format PDF avec intégration Factur-X (XML en pièce jointe).

## Build et déploiement

### Build de production

```bash
npm run build
```

### Déploiement

Les fichiers dans `dist/myinvoice/browser/` peuvent être déployés sur n'importe quel serveur web statique :

- Nginx
- Apache
- Vercel
- Netlify
- GitHub Pages

### Configuration serveur (Nginx)

```nginx
server {
    listen 80;
    server_name app.groupe10.glassworks-playground.fr;
    root /var/www/myinvoice/dist/myinvoice/browser;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Dépannage

### Erreur de connexion à l'API

Vérifier que :
- Le backend est démarré sur `http://localhost:3000`
- Le fichier `proxy.conf.json` est correctement configuré
- Les CORS sont activés sur le backend

### Erreur d'authentification

Vérifier que :
- Le token JWT est valide
- Le localStorage contient les tokens
- Les interceptors sont correctement configurés

## Notes de développement

- Utiliser les Reactive Forms pour les formulaires complexes
- Les services sont injectables et partagés entre composants
- Le routing utilise des guards pour protéger les routes
- Les observables RxJS sont utilisés pour la gestion asynchrone

## Auteurs

- KUICHEU BEROL
- NDEGUE JUAN
- KENNE HONORE

## Licence

Ce projet est privé et propriétaire.
