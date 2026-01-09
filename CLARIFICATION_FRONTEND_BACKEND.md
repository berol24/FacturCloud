# 📂 Clarification : Frontend vs Backend

## 🎯 Vous êtes actuellement dans le dossier **FRONTEND**

Le dossier où vous êtes maintenant (`myinvoice`) est le **FRONTEND Angular**.

**Preuves :**
- ✅ Présence de `angular.json` (configuration Angular)
- ✅ Présence de `src/app/` avec des composants Angular
- ✅ Présence de `package.json` avec `@angular/core`
- ✅ Script `ng serve` pour le développement

---

## 🔄 Architecture du projet

```
📁 Projet MyInvoice
│
├── 📁 myinvoice/          ← VOUS ÊTES ICI (FRONTEND Angular)
│   ├── src/
│   ├── angular.json
│   ├── package.json
│   └── dist/              ← Fichiers buildés à déployer
│
└── 📁 backend/            ← BACKEND (probablement dans un autre dossier)
    ├── server.js
    ├── routes/
    └── Dockerfile         ← Déjà déployé séparément
```

---

## 🚀 Déploiement

### Frontend (ce que nous configurons maintenant)

**Dossier actuel :** `myinvoice/` (FRONTEND)

**Ce qu'on déploie :**
- Les fichiers statiques dans `dist/myinvoice/browser/`
- Vers `/var/www/myinvoice/myinvoice/` sur le VPS
- Accessible via `https://app.groupe10.glassworks-playground.fr`

**Commandes :**
```bash
npm run build                    # Build le frontend
# Puis déployer dist/myinvoice/browser/ vers le VPS
```

---

### Backend (déjà déployé séparément)

**Dossier :** Probablement dans un autre répertoire (ex: `../backend/` ou `../myinvoice-backend/`)

**Ce qu'on déploie :**
- L'API Node.js/Express
- Probablement via Docker
- Accessible via `https://groupe10.glassworks-playground.fr`

**Déjà configuré :** Le backend est probablement déjà déployé et fonctionne.

---

## ✅ Résumé

| Aspect | Frontend (ici) | Backend (ailleurs) |
|--------|----------------|-------------------|
| **Dossier** | `myinvoice/` | `backend/` ou similaire |
| **Technologie** | Angular | Node.js/Express |
| **Build** | `npm run build` | Docker ou `npm start` |
| **Déploiement** | Fichiers statiques → Nginx | Docker/PM2 → Port 3000 |
| **URL** | `app.groupe10.glassworks-playground.fr` | `groupe10.glassworks-playground.fr` |
| **Ce qu'on fait** | ✅ Configuration en cours | ❌ Déjà fait |

---

## 🎯 Donc pour répondre à votre question :

**Le déploiement qu'on configure maintenant est pour le FRONTEND uniquement.**

Le backend est probablement déjà déployé et fonctionne sur `https://groupe10.glassworks-playground.fr`.

---

## 📝 Vérification

Pour vérifier où est votre backend :

```powershell
# Remonter d'un niveau
cd ..

# Chercher un dossier backend
dir
# ou
ls
```

Vous devriez voir quelque chose comme :
- `myinvoice/` (frontend - vous êtes ici)
- `myinvoice-backend/` ou `backend/` (backend - ailleurs)

---

## 🔗 Communication Frontend ↔ Backend

Le frontend (Angular) communique avec le backend via :

**En développement :**
- Frontend : `http://localhost:4200`
- Backend : `http://localhost:3000` (via proxy)

**En production :**
- Frontend : `https://app.groupe10.glassworks-playground.fr`
- Backend : `https://groupe10.glassworks-playground.fr` (déjà déployé)

C'est pour ça que dans `environment.prod.ts` on a :
```typescript
apiUrl: 'https://groupe10.glassworks-playground.fr'
```

---

## ✅ Action à faire

**Continuez avec le déploiement du FRONTEND** (dossier actuel).

Le backend est géré séparément et est probablement déjà déployé.
