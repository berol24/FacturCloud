# ⚡ Guide Rapide - Build et Déploiement

## 🚀 Commandes Essentielles

### 1️⃣ Build de production
```bash
npm run build
```

### 2️⃣ Vérifier le build
```bash
ls -la dist/myinvoice/browser/
# Doit contenir index.html
```

### 3️⃣ Déployer (choisir UNE option)

**Option A - Script automatique :**
```bash
chmod +x deploy.sh
./deploy.sh
```

**Option B - rsync (recommandé) :**
```bash
rsync -avz --delete dist/myinvoice/browser/ root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

**Option C - SCP :**
```bash
cd dist/myinvoice/browser
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

### 4️⃣ Sur le VPS - Recharger Nginx
```bash
ssh root@groupe-10.glassworks-playground.fr
sudo systemctl reload nginx
```

### 5️⃣ Tester
Ouvrir : https://app.groupe10.glassworks-playground.fr

---

## 📋 Configuration Nginx (une seule fois)

Si pas déjà fait, sur le VPS :

```bash
ssh root@groupe-10.glassworks-playground.fr

# Créer la config
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

Coller :
```nginx
server {
    listen *:443 ssl http2;
    server_name app.groupe10.glassworks-playground.fr;

    ssl_certificate /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/privkey.pem;

    root /var/www/myinvoice/myinvoice;
 
    location / {
      index index.html;
      try_files $uri $uri/ /index.html;
    }
}
```

Puis :
```bash
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
sudo systemctl reload nginx
```

---

## ✅ Checklist Rapide

- [ ] `npm run build` ✅
- [ ] Fichiers dans `dist/myinvoice/browser/` ✅
- [ ] Déployer avec rsync/scp ✅
- [ ] Nginx rechargé ✅
- [ ] Site accessible ✅

---

**Pour plus de détails, voir `GUIDE_DEPLOIEMENT.md`**
