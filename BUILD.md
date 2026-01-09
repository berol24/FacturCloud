# Guide de Build et Déploiement - MyInvoice Frontend

## 📋 Prérequis

- Node.js 20+ et npm installés
- Accès SSH au VPS (pour le déploiement)
- Clé SSH configurée pour l'accès au VPS

## 🔨 Build de l'application

### Build de production

```bash
npm run build
```

Cette commande :
- Compile l'application Angular en mode production
- Optimise le code (minification, tree-shaking)
- Utilise `environment.prod.ts` (avec l'URL de production de l'API)
- Génère les fichiers statiques dans `dist/myinvoice/browser/`

### Build de développement

```bash
npm run build:dev
```

### Vérification du build

Après le build, vérifiez que les fichiers sont présents :

```bash
ls -la dist/myinvoice/browser/
```

Vous devriez voir :
- `index.html`
- `main-*.js` (fichiers JavaScript)
- `styles-*.css` (fichiers CSS)
- `favicon.ico`
- Autres assets statiques

## 🚀 Déploiement

### Option 1 : Script de déploiement automatique

```bash
# Rendre le script exécutable (Linux/Mac)
chmod +x deploy.sh

# Déployer avec les paramètres par défaut
./deploy.sh

# Ou avec des paramètres personnalisés
./deploy.sh groupe-10.glassworks-playground.fr root /var/www/myinvoice/myinvoice
```

### Option 2 : Déploiement manuel avec SCP

```bash
# Depuis le répertoire du projet
cd dist/myinvoice/browser
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

### Option 3 : Déploiement avec rsync (recommandé)

```bash
rsync -avz --delete \
  dist/myinvoice/browser/ \
  root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

### Option 4 : CI/CD avec GitLab

Le fichier `.gitlab-ci.yml` est configuré pour :
1. **Build** : Compile l'application automatiquement sur chaque push
2. **Deploy** : Déploie manuellement (bouton dans GitLab) sur production

#### Configuration requise dans GitLab :

1. Allez dans **Settings > CI/CD > Variables**
2. Ajoutez la variable `SSH_PRIVATE_KEY` avec votre clé SSH privée
3. Le pipeline se déclenchera automatiquement sur les branches `main` ou `master`

## ⚙️ Configuration des environnements

### Développement (`environment.ts`)

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000' // Utilise le proxy
};
```

### Production (`environment.prod.ts`)

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://groupe10.glassworks-playground.fr'
};
```

**Important** : Le fichier `environment.prod.ts` est automatiquement utilisé lors du build de production grâce à la configuration `fileReplacements` dans `angular.json`.

## 🌐 Configuration Nginx

Assurez-vous que votre configuration Nginx est correcte :

```nginx
server {
    listen *:443;
    server_name app.groupe10.glassworks-playground.fr;

    root /var/www/myinvoice/myinvoice;
 
    location / {
      index index.html;
      try_files $uri $uri/ /index.html;
    }
}
```

### Après le déploiement

```bash
# Vérifier la configuration Nginx
sudo nginx -t

# Recharger Nginx
sudo systemctl reload nginx
```

## ✅ Checklist de déploiement

- [ ] Build réussi : `npm run build`
- [ ] Fichiers présents dans `dist/myinvoice/browser/`
- [ ] Variables d'environnement correctes (`environment.prod.ts`)
- [ ] Fichiers copiés sur le VPS
- [ ] Permissions correctes sur le VPS (`chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice`)
- [ ] Nginx rechargé
- [ ] Application accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] API accessible et fonctionnelle

## 🔍 Dépannage

### Le build échoue

```bash
# Nettoyer et réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Les fichiers ne se chargent pas

- Vérifiez les permissions : `ls -la /var/www/myinvoice/myinvoice/`
- Vérifiez les logs Nginx : `sudo tail -f /var/log/nginx/error.log`
- Vérifiez que `index.html` est présent

### L'API ne répond pas

- Vérifiez que l'URL dans `environment.prod.ts` est correcte
- Vérifiez que l'API est accessible : `curl https://groupe10.glassworks-playground.fr/health`
- Vérifiez les CORS côté API

## 📝 Notes importantes

- Le build de production est optimisé (minification, compression)
- Les fichiers sont hashés pour le cache-busting (`outputHashing: "all"`)
- L'application utilise le routing Angular, donc Nginx doit rediriger toutes les routes vers `index.html`
- En développement, le proxy est utilisé pour éviter les problèmes CORS
- En production, l'application appelle directement l'API
