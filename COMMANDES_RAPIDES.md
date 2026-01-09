# ⚡ Commandes Rapides - Déploiement Git

## 🪟 Sur Windows (PowerShell)

### 1. Préparer et pousser le code
```powershell
git add .
git commit -m "Déploiement production"
git push origin main
```

---

## 🐧 Sur le VPS (SSH)

### 1. Se connecter
```bash
ssh root@groupe-10.glassworks-playground.fr
```

### 2. Cloner et builder (première fois)
```bash
mkdir -p /tmp/myinvoice-deploy
cd /tmp/myinvoice-deploy
git clone https://gitlab.mt.glassworks.tech/bertino/myinvoice.git .
npm install
npm run build
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

### 3. Mise à jour (prochaines fois)
```bash
cd /tmp/myinvoice-deploy
git pull origin main
npm install
npm run build
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

## 📋 URL du dépôt

```
https://gitlab.mt.glassworks.tech/bertino/myinvoice.git
```
