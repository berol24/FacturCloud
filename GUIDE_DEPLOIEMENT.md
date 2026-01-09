# 📋 Guide Étape par Étape - Build et Déploiement

## 🎯 Objectif
Construire l'application Angular en production et la déployer sur le VPS pour qu'elle soit accessible via `https://app.groupe10.glassworks-playground.fr`

---

## 📦 ÉTAPE 1 : Vérifier la configuration

### 1.1 Vérifier les fichiers d'environnement

Vérifiez que `src/environments/environment.prod.ts` contient bien :

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://groupe10.glassworks-playground.fr'
};
```

✅ **Action** : Ouvrez le fichier et vérifiez que l'URL de l'API est correcte.

---

## 🔨 ÉTAPE 2 : Installer les dépendances (si nécessaire)

### 2.1 Installer les dépendances npm

```bash
npm install
```

✅ **Action** : Exécutez cette commande si vous venez de cloner le projet ou si vous avez ajouté de nouvelles dépendances.

---

## 🏗️ ÉTAPE 3 : Build de production

### 3.1 Lancer le build

```bash
npm run build
```

Cette commande va :
- Compiler l'application en mode production
- Optimiser le code (minification, compression)
- Utiliser `environment.prod.ts` automatiquement
- Générer les fichiers dans `dist/myinvoice/browser/`

⏱️ **Durée** : 1-3 minutes selon votre machine

### 3.2 Vérifier que le build a réussi

```bash
# Vérifier que le dossier existe
ls -la dist/myinvoice/browser/

# Vous devriez voir :
# - index.html
# - main-*.js
# - styles-*.css
# - favicon.ico
# - Et d'autres fichiers
```

✅ **Action** : Vérifiez que `index.html` est présent dans `dist/myinvoice/browser/`

---

## 🚀 ÉTAPE 4 : Déployer sur le VPS

### Option A : Déploiement avec le script automatique (Recommandé)

#### 4.1 Rendre le script exécutable (Linux/Mac/WSL)

```bash
chmod +x deploy.sh
```

#### 4.2 Lancer le déploiement

```bash
./deploy.sh
```

Le script va :
- Copier les fichiers vers le VPS
- Recharger Nginx automatiquement

---

### Option B : Déploiement manuel avec SCP

#### 4.1 Se placer dans le dossier de build

```bash
cd dist/myinvoice/browser
```

#### 4.2 Copier les fichiers vers le VPS

```bash
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

**Note** : Vous devrez entrer le mot de passe SSH.

---

### Option C : Déploiement avec rsync (Plus efficace)

#### 4.1 Depuis le répertoire racine du projet

```bash
rsync -avz --delete \
  dist/myinvoice/browser/ \
  root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

**Avantages** :
- Ne copie que les fichiers modifiés
- Supprime les fichiers obsolètes (`--delete`)
- Plus rapide pour les mises à jour

---

## ⚙️ ÉTAPE 5 : Configurer Nginx (si pas déjà fait)

### 5.1 Se connecter au VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
```

### 5.2 Créer/modifier la configuration Nginx

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

### 5.3 Ajouter cette configuration

```nginx
server {
    listen *:443 ssl http2;
    server_name app.groupe10.glassworks-playground.fr;

    # Certificats SSL (seront générés par certbot)
    ssl_certificate /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/privkey.pem;

    root /var/www/myinvoice/myinvoice;
 
    location / {
      index index.html;
      try_files $uri $uri/ /index.html;
    }

    # Cache pour les assets statiques
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 5.4 Créer le lien symbolique (si nécessaire)

```bash
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
```

### 5.5 Vérifier la configuration

```bash
sudo nginx -t
```

Vous devriez voir : `nginx: configuration file /etc/nginx/nginx.conf test is successful`

### 5.6 Recharger Nginx

```bash
sudo systemctl reload nginx
```

---

## 🔒 ÉTAPE 6 : Configurer SSL avec Certbot

### 6.1 Installer Certbot (si pas déjà installé)

```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx
```

### 6.2 Générer les certificats SSL

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

Certbot va :
- Générer les certificats SSL
- Modifier automatiquement la configuration Nginx
- Configurer le renouvellement automatique

### 6.3 Vérifier le renouvellement automatique

```bash
sudo certbot renew --dry-run
```

---

## ✅ ÉTAPE 7 : Vérifier le déploiement

### 7.1 Vérifier les fichiers sur le VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
ls -la /var/www/myinvoice/myinvoice/
```

Vous devriez voir tous les fichiers de build.

### 7.2 Vérifier les permissions

```bash
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
```

### 7.3 Tester l'application

Ouvrez votre navigateur et allez sur :
```
https://app.groupe10.glassworks-playground.fr
```

✅ **Vérifications** :
- [ ] La page se charge
- [ ] Pas d'erreurs dans la console du navigateur (F12)
- [ ] L'API répond correctement
- [ ] Le certificat SSL est valide (cadenas vert)

---

## 🔄 ÉTAPE 8 : Mises à jour futures

Pour mettre à jour l'application après des modifications :

### 8.1 Localement

```bash
# 1. Faire vos modifications dans le code
# 2. Build de production
npm run build

# 3. Déployer (choisir une option)
./deploy.sh
# OU
rsync -avz --delete dist/myinvoice/browser/ root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

### 8.2 Sur le VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
sudo systemctl reload nginx
```

---

## 🐛 Dépannage

### Le build échoue

```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json dist
npm install
npm run build
```

### Les fichiers ne se chargent pas

```bash
# Vérifier les permissions
ssh root@groupe-10.glassworks-playground.fr
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice

# Vérifier les logs Nginx
sudo tail -f /var/log/nginx/error.log
```

### Erreur 404 sur les routes Angular

Vérifiez que votre configuration Nginx contient bien :
```nginx
location / {
  index index.html;
  try_files $uri $uri/ /index.html;
}
```

### L'API ne répond pas

1. Vérifiez que l'URL dans `environment.prod.ts` est correcte
2. Testez l'API directement : `curl https://groupe10.glassworks-playground.fr/health`
3. Vérifiez les CORS côté API

---

## 📝 Checklist complète

- [ ] ✅ Fichiers d'environnement configurés (`environment.prod.ts`)
- [ ] ✅ Dépendances installées (`npm install`)
- [ ] ✅ Build de production réussi (`npm run build`)
- [ ] ✅ Fichiers présents dans `dist/myinvoice/browser/`
- [ ] ✅ Fichiers copiés sur le VPS
- [ ] ✅ Configuration Nginx créée
- [ ] ✅ Certificats SSL générés (certbot)
- [ ] ✅ Nginx rechargé
- [ ] ✅ Permissions correctes sur les fichiers
- [ ] ✅ Application accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] ✅ Pas d'erreurs dans la console du navigateur
- [ ] ✅ API fonctionnelle

---

## 🎉 C'est terminé !

Votre application est maintenant déployée et accessible en production ! 🚀
