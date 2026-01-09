# 🔐 Accès à votre VPS

## 📋 Informations de connexion

- **IP/Host :** `163.172.177.85`
- **Utilisateur :** `root`
- **Clé SSH :** `id_ed25519`

---

## 🔑 Connexion SSH

### Avec la clé fournie par le professeur

Si vous avez un fichier `id_ed25519` dans un dossier spécifique :

```powershell
ssh -i ./id_ed25519 root@163.172.177.85
```

### Avec votre clé personnelle (dans .ssh)

```powershell
ssh -i $env:USERPROFILE\.ssh\id_ed25519 root@163.172.177.85
```

---

## 📤 Copier les fichiers avec SCP

### 1. Se placer dans le dossier de build

```powershell
cd C:\Users\berol\OneDrive\Documents\COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB\TP-ensemble\sur-github\myinvoice\dist\myinvoice\browser
```

### 2. Copier avec SCP (avec la clé du professeur)

Si `id_ed25519` est dans le dossier courant :

```powershell
scp -i ./id_ed25519 -r * root@163.172.177.85:/var/www/myinvoice/
```

### 3. OU avec votre clé personnelle

```powershell
scp -i $env:USERPROFILE\.ssh\id_ed25519 -r * root@163.172.177.85:/var/www/myinvoice/
```

---

## ⚙️ Configuration Nginx (sur le VPS)

Une fois connecté au VPS :

```bash
# Créer la config Nginx
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

Coller :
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

```bash
# Activer et recharger
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# SSL
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

---

## 🎯 Commandes rapides

```powershell
# Connexion SSH
ssh -i ./id_ed25519 root@163.172.177.85

# SCP (depuis dist\myinvoice\browser)
scp -i ./id_ed25519 -r * root@163.172.177.85:/var/www/myinvoice/
```
