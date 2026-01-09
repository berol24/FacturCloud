# ✅ Guide Post-Déploiement

## 🎯 Après avoir déployé les fichiers, voici ce qu'il faut faire

---

## 📋 ÉTAPE 1 : Vérifier que les fichiers sont bien déployés

### 1.1 Se connecter au VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
```

(Si vous n'avez pas accès SSH, utilisez WinSCP ou demandez à votre administrateur)

### 1.2 Vérifier les fichiers

```bash
ls -la /var/www/myinvoice/myinvoice/
```

**Vous devriez voir :**
- ✅ `index.html`
- ✅ `main-*.js` (fichiers JavaScript)
- ✅ `styles-*.css` (fichiers CSS)
- ✅ `favicon.ico`
- ✅ Autres fichiers statiques

### 1.3 Vérifier les permissions

```bash
# Ajuster les permissions si nécessaire
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
```

---

## ⚙️ ÉTAPE 2 : Configurer Nginx (si pas déjà fait)

### 2.1 Vérifier si la configuration existe

```bash
ls -la /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

### 2.2 Si la configuration n'existe pas, la créer

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

### 2.3 Coller cette configuration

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

**Sauvegarder :** `Ctrl + O`, puis `Entrée`, puis `Ctrl + X`

### 2.4 Activer le site

```bash
# Créer le lien symbolique
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/

# Vérifier la configuration
sudo nginx -t
```

Vous devriez voir : `nginx: configuration file /etc/nginx/nginx.conf test is successful`

### 2.5 Recharger Nginx

```bash
sudo systemctl reload nginx
```

---

## 🔒 ÉTAPE 3 : Configurer SSL avec Certbot

### 3.1 Installer Certbot (si pas déjà installé)

```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx
```

### 3.2 Générer les certificats SSL

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

**Certbot va vous demander :**
- Email : Entrez votre email
- Terms of Service : Tapez `A` pour accepter
- Share email : Tapez `Y` ou `N` selon votre préférence
- Redirect HTTP to HTTPS : Tapez `2` pour rediriger

### 3.3 Vérifier le renouvellement automatique

```bash
sudo certbot renew --dry-run
```

---

## ✅ ÉTAPE 4 : Tester l'application

### 4.1 Tester dans le navigateur

Ouvrez : **https://app.groupe10.glassworks-playground.fr**

### 4.2 Vérifications à faire

- [ ] ✅ La page se charge
- [ ] ✅ Pas d'erreurs dans la console (F12 > Console)
- [ ] ✅ Le certificat SSL est valide (cadenas vert 🔒)
- [ ] ✅ L'API répond (essayer de se connecter)
- [ ] ✅ Les routes Angular fonctionnent (navigation)

### 4.3 Vérifier les logs si problème

```bash
# Logs Nginx
sudo tail -f /var/log/nginx/error.log

# Logs d'accès
sudo tail -f /var/log/nginx/access.log
```

---

## 🔍 ÉTAPE 5 : Vérifier la communication avec l'API

### 5.1 Tester l'API directement

```bash
# Depuis votre machine ou le VPS
curl https://groupe10.glassworks-playground.fr/health
```

### 5.2 Vérifier les CORS

Si l'API ne répond pas, vérifiez que les CORS sont configurés côté backend pour accepter les requêtes depuis `https://app.groupe10.glassworks-playground.fr`

---

## 🐛 ÉTAPE 6 : Dépannage si problème

### Problème : Page blanche

```bash
# Vérifier les permissions
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice

# Vérifier les logs
sudo tail -f /var/log/nginx/error.log
```

### Problème : Erreur 404 sur les routes

Vérifiez que votre configuration Nginx contient bien :
```nginx
location / {
  index index.html;
  try_files $uri $uri/ /index.html;
}
```

### Problème : Certificat SSL invalide

```bash
# Régénérer les certificats
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr --force-renewal
```

### Problème : L'API ne répond pas

1. Vérifiez l'URL dans `environment.prod.ts` : `https://groupe10.glassworks-playground.fr`
2. Testez l'API : `curl https://groupe10.glassworks-playground.fr/health`
3. Vérifiez les CORS côté backend

---

## 📝 ÉTAPE 7 : Configuration finale

### 7.1 Vérifier que tout fonctionne

- ✅ Site accessible : https://app.groupe10.glassworks-playground.fr
- ✅ SSL valide
- ✅ API fonctionnelle
- ✅ Navigation Angular OK

### 7.2 Documenter

Notez les informations importantes :
- URL de production : `https://app.groupe10.glassworks-playground.fr`
- URL de l'API : `https://groupe10.glassworks-playground.fr`
- Chemin des fichiers : `/var/www/myinvoice/myinvoice/`

---

## 🔄 Pour les mises à jour futures

### Méthode 1 : Via GitLab CI/CD

1. Modifier le code
2. `git push origin main`
3. Dans GitLab : CI/CD > Pipelines > Cliquer sur "Deploy"

### Méthode 2 : Via Git sur le VPS

```bash
cd /tmp/myinvoice-deploy
git pull origin main
npm install
npm run build
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo systemctl reload nginx
```

### Méthode 3 : Via WinSCP

1. Builder localement : `npm run build`
2. Transférer les fichiers via WinSCP
3. Recharger Nginx : `sudo systemctl reload nginx`

---

## ✅ Checklist finale

- [ ] ✅ Fichiers déployés dans `/var/www/myinvoice/myinvoice/`
- [ ] ✅ Permissions correctes
- [ ] ✅ Configuration Nginx créée et activée
- [ ] ✅ Certificats SSL générés
- [ ] ✅ Nginx rechargé
- [ ] ✅ Site accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] ✅ Pas d'erreurs dans la console
- [ ] ✅ API fonctionnelle
- [ ] ✅ Navigation Angular OK

---

## 🎉 C'est terminé !

Votre application est maintenant en production et accessible ! 🚀
