# ✅ Étapes Finales - Configuration Nginx et SSL

## 🎉 Fichiers copiés avec succès !

Les fichiers sont maintenant sur le VPS dans `/var/www/myinvoice/`

---

## ⚙️ ÉTAPE 1 : Se connecter au VPS

```powershell
ssh root@163.172.177.85
```

(Si vous avez besoin de la clé, utilisez : `ssh -i CHEMIN/id_ed25519 root@163.172.177.85`)

---

## ⚙️ ÉTAPE 2 : Vérifier que les fichiers sont bien là

```bash
ls -la /var/www/myinvoice/
```

Vous devriez voir :
- `index.html`
- `main-JSJGUJXX.js`
- `styles-K337UGYO.css`
- `favicon.ico`
- `Connectez-vous.png`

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
- Email : Entrez votre email
- Terms of Service : Tapez `A` pour accepter
- Share email : Tapez `Y` ou `N` selon votre préférence
- Redirect HTTP to HTTPS : Tapez `2` pour rediriger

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

---

## 🐛 Dépannage

### Les fichiers ne se chargent pas

```bash
# Vérifier les permissions
sudo chown -R www-data:www-data /var/www/myinvoice
sudo chmod -R 755 /var/www/myinvoice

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

---

## 📝 Checklist finale

- [ ] ✅ Fichiers copiés sur le VPS
- [ ] ✅ Configuration Nginx créée et activée
- [ ] ✅ Certificats SSL générés (certbot)
- [ ] ✅ Nginx rechargé
- [ ] ✅ Application accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] ✅ Pas d'erreurs dans la console
- [ ] ✅ API fonctionnelle

---

## 🎉 C'est terminé !

Votre application est maintenant déployée en production ! 🚀
