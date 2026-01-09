# 🚀 Méthode de Déploiement avec Git (Recommandée)

Cette méthode consiste à **builder directement sur le VPS** en utilisant Git. Plus besoin de copier des fichiers depuis Windows !

---

## 📋 Étapes

### 1️⃣ Sur votre machine Windows

Assurez-vous que votre code est bien commité et poussé sur Git :

```powershell
# Vérifier que tout est commité
git status

# Si nécessaire, commit et push
git add .
git commit -m "Mise à jour pour déploiement"
git push
```

### 2️⃣ Se connecter au VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
```

### 3️⃣ Sur le VPS - Créer un répertoire temporaire

```bash
# Créer un répertoire temporaire
mkdir -p /tmp/myinvoice-deploy
cd /tmp/myinvoice-deploy
```

### 4️⃣ Cloner ou mettre à jour le dépôt Git

**Si c'est la première fois :**
```bash
git clone <VOTRE_REPO_URL> .
```

**Si vous avez déjà cloné (mise à jour) :**
```bash
# Si le dossier existe déjà, supprimez-le d'abord
cd /tmp
rm -rf myinvoice-deploy
mkdir myinvoice-deploy
cd myinvoice-deploy

# Cloner le dépôt
git clone <VOTRE_REPO_URL> .
```

**OU si vous voulez juste mettre à jour :**
```bash
# Si vous avez déjà le repo quelque part
cd /tmp/myinvoice-deploy
git pull origin main  # ou master selon votre branche
```

### 5️⃣ Installer les dépendances et builder

```bash
# Installer Node.js si pas déjà installé (une seule fois)
# curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
# sudo apt-get install -y nodejs

# Installer les dépendances npm
npm install

# Builder l'application en production
npm run build
```

### 6️⃣ Copier les fichiers buildés vers le répertoire de production

```bash
# Vider le répertoire actuel (sauvegarder d'abord si nécessaire)
sudo rm -rf /var/www/myinvoice/myinvoice/*

# Copier les nouveaux fichiers buildés
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/

# Ajuster les permissions
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
```

### 7️⃣ Recharger Nginx

```bash
sudo systemctl reload nginx
```

### 8️⃣ Nettoyer (optionnel)

```bash
# Supprimer le répertoire temporaire
cd ~
rm -rf /tmp/myinvoice-deploy
```

---

## ✅ Vérification

```bash
# Vérifier que les fichiers sont présents
ls -la /var/www/myinvoice/myinvoice/

# Vous devriez voir index.html, main-*.js, etc.
```

Puis ouvrez votre navigateur : `https://app.groupe10.glassworks-playground.fr`

---

## 🔄 Pour les mises à jour futures

Une fois que vous avez fait ça une fois, pour les prochaines mises à jour :

```bash
# 1. Sur Windows : commit et push
git add .
git commit -m "Nouvelle fonctionnalité"
git push

# 2. Sur le VPS
ssh root@groupe-10.glassworks-playground.fr
cd /tmp/myinvoice-deploy
git pull origin main  # ou master
npm install  # Si nouvelles dépendances
npm run build
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

## 🎯 Avantages de cette méthode

✅ Pas besoin de rsync ou SCP depuis Windows  
✅ Pas besoin de WSL  
✅ Build directement sur le VPS (plus rapide)  
✅ Utilise Git (versioning)  
✅ Facile à automatiser  

---

## 📝 Script complet (à copier-coller sur le VPS)

```bash
#!/bin/bash
# Script de déploiement sur le VPS

REPO_URL="<VOTRE_REPO_URL>"
TEMP_DIR="/tmp/myinvoice-deploy"
PROD_DIR="/var/www/myinvoice/myinvoice"

# Créer le répertoire temporaire
mkdir -p $TEMP_DIR
cd $TEMP_DIR

# Cloner ou mettre à jour
if [ -d ".git" ]; then
    echo "Mise à jour du dépôt..."
    git pull origin main
else
    echo "Clonage du dépôt..."
    git clone $REPO_URL .
fi

# Installer et builder
echo "Installation des dépendances..."
npm install

echo "Build de production..."
npm run build

# Copier vers la production
echo "Copie vers la production..."
sudo rm -rf $PROD_DIR/*
sudo cp -r dist/myinvoice/browser/* $PROD_DIR/
sudo chown -R myinvoice:myinvoice $PROD_DIR
sudo chmod -R 755 $PROD_DIR

# Recharger Nginx
echo "Rechargement de Nginx..."
sudo systemctl reload nginx

echo "✅ Déploiement terminé !"
```

---

**Remplacez `<VOTRE_REPO_URL>` par l'URL de votre dépôt Git (GitHub, GitLab, etc.)**
