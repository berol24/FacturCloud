# Dashboard de Facturation - MyInvoice

## 📊 Aperçu

Le dashboard est le point central de l'application MyInvoice. Il affiche en temps réel les statistiques clés de la gestion de facturation.

## 🎯 Fonctionnalités Implémentées

### 1. **Stats Cards** 📈
- **Factures Brouillon** : Nombre de factures en cours de rédaction
- **Factures Publiées** : Nombre de factures publiées auprès des clients
- **CA du Mois** : Montant total facturable du mois courant
- **Nombre de Clients** : Total de clients enregistrés
- **Factures Impayées** : Nombre de factures non payées

### 2. **Graphiques** 📉
- **Chiffre d'Affaires par Mois** : Visualisation des revenus mensuels en diagramme en barres
- **Répartition par État** : Pie chart montrant la distribution des factures par état (brouillon, finalisée, publiée, annulée)

### 3. **Table des Factures Récentes** 📋
Affiche les 5 dernières factures avec :
- Numéro de facture
- Date d'émission
- État de la facture
- Statut de paiement
- Montants HT et TTC
- Actions rapides (Voir, Éditer, Télécharger PDF)

### 4. **Actions Rapides** ⚡
- **Nouvelle Facture** : Accès rapide à la création d'une nouvelle facture
- **Nouveau Client** : Accès rapide à la création d'un nouveau compte client

## 📁 Structure des Fichiers

```
src/app/
├── components/
│   └── dashboard/
│       ├── dashboard.component.ts
│       ├── dashboard.component.html
│       ├── dashboard.component.css
│       └── components/
│           ├── stats-card/
│           │   └── stats-card.component.ts
│           ├── revenue-chart/
│           │   └── revenue-chart.component.ts
│           ├── state-chart/
│           │   └── state-chart.component.ts
│           ├── recent-invoices/
│           │   └── recent-invoices.component.ts
│           └── quick-actions/
│               └── quick-actions.component.ts
├── models/
│   └── dashboard.models.ts
├── services/
│   └── dashboard.service.ts
└── app.routes.ts
```

## 🔄 Flux de Données

```
Dashboard Component (Orchestrateur)
    ↓
Dashboard Service (Logique métier + Mock data)
    ↓
Sous-composants:
    - Stats Cards
    - Revenue Chart
    - State Chart
    - Recent Invoices
    - Quick Actions
```

## 📝 Models TypeScript

### DashboardStats
```typescript
{
  draftInvoices: number;        // Factures brouillon
  publishedInvoices: number;    // Factures publiées
  totalClientsCount: number;    // Nombre total de clients
  unpaidInvoices: number;       // Factures impayées
  monthlyTotal: number;         // Total du mois
}
```

### Invoice
```typescript
{
  id: number;
  numeroFacture: string;
  etat: 'brouillon' | 'finalise' | 'publie' | 'annule';
  paidStatus: 'non_paye' | 'partiellement_paye' | 'paye';
  dateEmission: Date;
  totalTTC: number;
  totalHT: number;
  totalTVA: number;
  devise: string;
}
```

## 🚀 Utilisation

### Route
Le dashboard est accessible à l'URL `/dashboard` et défini comme page par défaut (route `/`).

### Démarrage
```bash
npm start
```

L'application se lance à `http://localhost:4200` et affiche automatiquement le dashboard.

## 🔌 Intégration Backend

### Remplacer les Mock Data

Le service `DashboardService` utilise actuellement des données mock. Pour intégrer le backend réel :

#### 1. Modifier `dashboard.service.ts`

```typescript
import { HttpClient } from '@angular/common/http';

constructor(private http: HttpClient) {}

getDashboardStats(): Observable<DashboardStats> {
  return this.http.get<DashboardStats>('/api/dashboard/stats');
}

getRecentInvoices(limit: number = 5): Observable<Invoice[]> {
  return this.http.get<Invoice[]>(`/api/invoices/recent?limit=${limit}`);
}
```

#### 2. Endpoints API Attendus

Le backend doit fournir les endpoints suivants :

```
GET /api/dashboard/stats
Response:
{
  "draftInvoices": 5,
  "publishedInvoices": 12,
  "totalClientsCount": 8,
  "unpaidInvoices": 3,
  "monthlyTotal": 15000
}

GET /api/invoices/recent?limit=5
Response: Invoice[]

GET /api/invoices/monthly-revenue
Response: { month: string, revenue: number }[]

GET /api/invoices/state-breakdown
Response: { state: string, count: number, percentage: number }[]
```

## 🎨 Personnalisation

### Couleurs et Thèmes
Les couleurs sont définies via des variables CSS aux niveaux des composants individuels. Vous pouvez les modifier dans les sections `styles` de chaque composant.

### Responsive Design
Le dashboard est entièrement responsive :
- ✅ Desktop (>1024px)
- ✅ Tablet (768px - 1024px)
- ✅ Mobile (<768px)

## 📌 Points d'Extension Future

1. **Filtres temporels** : Ajouter des filtres par date/période
2. **Export de données** : Exporter les stats en PDF/Excel
3. **Notifications** : Alertes pour les factures impayées
4. **Recherche rapide** : Barre de recherche de factures
5. **Personnalisation** : Widgets customisables par l'utilisateur

## ✅ Checklist d'Intégration

- [ ] Intégrer HttpClient dans le module principal
- [ ] Configurer les endpoints API avec le backend
- [ ] Remplacer les données mock par les vraies données
- [ ] Ajouter l'authentification/autorisation
- [ ] Ajouter la gestion des erreurs
- [ ] Implémenter le chargement asynchrone (loading states)
- [ ] Ajouter les tests unitaires
- [ ] Tester sur tous les appareils (mobile, tablet, desktop)

## 🐛 Débogage

Pour voir les données mock en développement :
```typescript
// Dans dashboard.component.ts
ngOnInit(): void {
  this.loadDashboardData();
  console.log('Stats:', this.stats);
  console.log('Invoices:', this.recentInvoices);
}
```

## 📧 Support

Pour toute question sur le dashboard, consulte la documentation du projet principal ou contacte l'équipe de développement.
