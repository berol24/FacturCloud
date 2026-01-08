# Guide de Déploiement - Frontend Angular

Ce guide vous explique comment déployer le frontend Angular en production sur votre VPS.

## 📋 Prérequis

- Un VPS avec nginx installé
- Un accès SSH au VPS
- Un domaine configuré : `app.groupe10.glassworks-playground.fr`
- Certbot installé pour SSL
- Node.js et npm installés localement (pour le build)

## 🚀 Étapes de Déploiement

### 1. Configuration des Variables d'Environnement

Les fichiers d'environnement sont déjà créés :
- `src/environments/environment.ts` (développement)
- `src/environments/environment.prod.ts` (production)

**Configuration actuelle** : Votre API est configurée sur `https://groupe10.glassworks-playground.fr`

**En développement** (`environment.ts`) :
- `apiUrl: 'https://groupe10.glassworks-playground.fr'` = vous utilisez l'API de production même en développement
- Tous les appels API iront directement vers `https://groupe10.glassworks-playground.fr`

**En production** (`environment.prod.ts`) :
- `apiUrl: 'https://groupe10.glassworks-playground.fr'` = URL complète de votre API
- Tous les services utiliseront automatiquement cette URL pour construire les endpoints

**Note** : Si vous préférez utiliser une API locale en développement, vous pouvez mettre `apiUrl: ''` (vide) dans `environment.ts` pour utiliser le proxy local configuré dans `proxy.conf.json`.

### 2. Build de l'Application

En local, exécutez :

```bash
npm install
npm run build
```

Cela créera un dossier `dist/` contenant les fichiers statiques à déployer.

### 3. Préparation du VPS

#### 3.1 Créer le répertoire de déploiement

```bash
ssh myinvoice@groupe10.glassworks-playground.fr
sudo mkdir -p /var/www/myinvoice
sudo chown -R myinvoice:myinvoice /var/www/myinvoice
```

#### 3.2 Configuration Nginx

Créez ou modifiez le fichier de configuration nginx :

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

Ajoutez cette configuration :

```nginx
server {
    listen 80;
    server_name app.groupe10.glassworks-playground.fr;

    # Redirection vers HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen *:443 ssl http2;
    server_name app.groupe10.glassworks-playground.fr;

    # Certificats SSL (seront générés par certbot)
    ssl_certificate /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/privkey.pem;

    root /var/www/myinvoice;
    index index.html;

    # Logs
    access_log /var/log/nginx/app.groupe10.access.log;
    error_log /var/log/nginx/app.groupe10.error.log;

    # Configuration pour Angular (SPA)
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # Cache pour les assets statiques
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Proxy pour l'API backend (si sur le même domaine)
    location /api/ {
        proxy_pass http://localhost:3000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Proxy pour les routes de l'API (si vous utilisez des chemins directs)
    location ~ ^/(auth|clients|factures|invoices|comptes|articles|dashboard)/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Activez la configuration :

```bash
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t  # Vérifier la configuration
sudo systemctl reload nginx
```

#### 3.3 Configuration SSL avec Certbot

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

Certbot configurera automatiquement SSL et mettra à jour la configuration nginx.

### 4. Copie des Fichiers

#### Option A : Copie Manuelle (Premier Déploiement)

Depuis votre machine locale :

```bash
# Depuis le répertoire du projet
scp -r dist/* myinvoice@groupe10.glassworks-playground.fr:/var/www/myinvoice/
```

#### Option B : Utilisation de rsync (Recommandé)

```bash
rsync -avz --delete dist/ myinvoice@groupe10.glassworks-playground.fr:/var/www/myinvoice/
```

L'option `--delete` supprime les fichiers qui n'existent plus dans la nouvelle version.

### 5. Vérification

1. Vérifiez que les fichiers sont bien copiés :
   ```bash
   ssh myinvoice@groupe10.glassworks-playground.fr
   ls -la /var/www/myinvoice/
   ```

2. Testez l'application :
   - Ouvrez `https://app.groupe10.glassworks-playground.fr` dans votre navigateur
   - Vérifiez que l'application se charge correctement
   - Testez la connexion et les fonctionnalités

## 🔄 Automatisation avec CI/CD (GitLab)

Un fichier `.gitlab-ci.yml` est déjà configuré pour automatiser le déploiement.

### Configuration des Variables GitLab CI/CD

Dans GitLab, allez dans **Settings > CI/CD > Variables** et ajoutez :

- `SSH_PRIVATE_KEY` : Votre clé privée SSH pour accéder au VPS (type: Variable, protected: true, masked: false)

### Utilisation

1. **Push sur master/main** : Le build se lance automatiquement
2. **Déploiement manuel** : Dans GitLab CI/CD > Pipelines, cliquez sur "Play" sur le job `deploy-frontend`

Le pipeline :
- ✅ Build l'application
- ✅ Copie les fichiers sur le VPS
- ✅ Recharge nginx automatiquement

## 🛠️ Scripts Utiles

### Script de Build et Déploiement Local

Créez un fichier `deploy.sh` :

```bash
#!/bin/bash
echo "🔨 Building application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "📦 Deploying to VPS..."
    rsync -avz --delete dist/ myinvoice@groupe10.glassworks-playground.fr:/var/www/myinvoice/
    echo "✅ Deployment complete!"
    echo "🔄 Reloading nginx..."
    ssh myinvoice@groupe10.glassworks-playground.fr "sudo systemctl reload nginx"
    echo "✅ Done!"
else
    echo "❌ Build failed!"
    exit 1
fi
```

Rendez-le exécutable :
```bash
chmod +x deploy.sh
./deploy.sh
```

## 🔍 Dépannage

### L'application ne se charge pas

1. Vérifiez les logs nginx :
   ```bash
   sudo tail -f /var/log/nginx/app.groupe10.error.log
   ```

2. Vérifiez que nginx est actif :
   ```bash
   sudo systemctl status nginx
   ```

3. Vérifiez les permissions :
   ```bash
   ls -la /var/www/myinvoice/
   ```

### Les appels API ne fonctionnent pas

1. Vérifiez que le backend est accessible :
   ```bash
   curl http://localhost:3000/health
   ```

2. Vérifiez la configuration du proxy dans nginx

3. Vérifiez les CORS dans le backend si l'API est sur un autre domaine

### Erreurs 404 sur les routes Angular

Assurez-vous que la configuration nginx inclut :
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## 📝 Notes Importantes

- ⚠️ **Sécurité** : Ne commitez jamais vos clés SSH ou secrets dans le dépôt
- 🔄 **Cache** : Après chaque déploiement, videz le cache du navigateur (Ctrl+Shift+R)
- 📦 **Artifacts** : Les artifacts GitLab expirent après 1 heure, ajustez si nécessaire
- 🔐 **SSL** : Certbot renouvelle automatiquement les certificats, mais vérifiez régulièrement

## 🎯 Prochaines Étapes

Une fois le déploiement fonctionnel :
1. Configurez un monitoring (ex: UptimeRobot)
2. Configurez des backups réguliers
3. Mettez en place un système de logs centralisé
4. Configurez un CDN si nécessaire pour améliorer les performances

