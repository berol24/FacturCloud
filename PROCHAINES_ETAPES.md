# ✅ Prochaines Étapes - Finalisation du Déploiement

## 📋 État actuel

- ✅ Build réussi (`npm run build`)
- ✅ Fichiers copiés sur le VPS (`/var/www/myinvoice/`)
- ✅ Configuration GitLab CI/CD prête
- ⏳ **À faire :** Configuration Nginx et SSL

---

## ⚙️ ÉTAPE 1 : Se connecter au VPS

```bash
ssh root@163.172.177.85
```

(Si vous avez besoin de la clé : `ssh -i CHEMIN/id_ed25519 root@163.172.177.85`)

---

## ⚙️ ÉTAPE 2 : Vérifier les fichiers et permissions

```bash
# Vérifier que les fichiers sont là
ls -la /var/www/myinvoice/

# Ajuster les permissions si nécessaire
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/
sudo chmod -R 755 /var/www/myinvoice/
```

---

## ⚙️ ÉTAPE 3 : Configurer Nginx

### 3.1 Créer la configuration

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

### 3.2 Coller cette configuration

```nginx
server {
    listen *:443;
    server_name app.groupe10.glassworks-playground.fr;

    root /var/www/myinvoice;
 
    location / {
      index index.html;
      try_files $uri $uri/ /index.html;
    }
}
```

**Sauvegarder :** `Ctrl + O`, `Entrée`, `Ctrl + X`

### 3.3 Activer le site

```bash
# Créer le lien symbolique
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/

# Vérifier la configuration
sudo nginx -t
```

Vous devriez voir : `nginx: configuration file /etc/nginx/nginx.conf test is successful`

### 3.4 Recharger Nginx

```bash
sudo systemctl reload nginx
```

---

## 🔒 ÉTAPE 4 : Configurer SSL avec Certbot

### 4.1 Installer Certbot (si pas déjà installé)

```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx
```

### 4.2 Générer les certificats SSL

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

**Certbot va vous demander :**
- **Email :** Entrez votre email
- **Terms of Service :** Tapez `A` pour accepter
- **Share email :** Tapez `Y` ou `N` selon votre préférence
- **Redirect HTTP to HTTPS :** Tapez `2` pour rediriger

Certbot va automatiquement modifier la configuration Nginx pour inclure SSL.

### 4.3 Vérifier le renouvellement automatique

```bash
sudo certbot renew --dry-run
```

---

## ✅ ÉTAPE 5 : Tester l'application

### 5.1 Ouvrir dans le navigateur

**https://app.groupe10.glassworks-playground.fr**

### 5.2 Vérifications

- [ ] ✅ La page se charge
- [ ] ✅ Pas d'erreurs dans la console (F12 > Console)
- [ ] ✅ Le certificat SSL est valide (cadenas vert 🔒)
- [ ] ✅ L'API fonctionne (essayer de se connecter)
- [ ] ✅ La navigation Angular fonctionne (changer de page)

---

## 🔄 ÉTAPE 6 : Tester GitLab CI/CD (Optionnel)

Une fois que tout fonctionne manuellement :

1. **Commit et push** vos modifications :
```powershell
git add .
git commit -m "Configuration déploiement"
git push origin main
```

2. **Dans GitLab** :
   - Allez dans **CI/CD > Pipelines**
   - Attendez que le stage **build** se termine
   - Cliquez sur **Deploy** (bouton play ▶️)

3. **Vérifiez** que les fichiers sont bien déployés automatiquement.

---

## 🐛 Dépannage

### Les fichiers ne se chargent pas

```bash
# Vérifier les permissions
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/
sudo chmod -R 755 /var/www/myinvoice/

# Vérifier les logs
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

### Certificat SSL invalide

```bash
# Régénérer les certificats
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr --force-renewal
```

### L'API ne répond pas

1. Vérifiez l'URL dans `environment.prod.ts` : `https://groupe10.glassworks-playground.fr`
2. Testez l'API directement : `curl https://groupe10.glassworks-playground.fr/health`
3. Vérifiez les CORS côté backend

---

## 📝 Checklist finale

- [ ] ✅ Fichiers copiés sur le VPS (`/var/www/myinvoice/`)
- [ ] ✅ Permissions correctes (`myinvoice:myinvoice`)
- [ ] ✅ Configuration Nginx créée et activée
- [ ] ✅ Certificats SSL générés (certbot)
- [ ] ✅ Nginx rechargé
- [ ] ✅ Application accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] ✅ Pas d'erreurs dans la console
- [ ] ✅ API fonctionnelle
- [ ] ✅ Navigation Angular OK
- [ ] ✅ GitLab CI/CD testé (optionnel)

---

## 🎉 C'est terminé !

Votre application est maintenant déployée en production ! 🚀

---

## 📚 Commandes rapides (à copier-coller)

```bash
# Sur le VPS
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/
sudo chmod -R 755 /var/www/myinvoice/
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
# (coller la config Nginx)

sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```
