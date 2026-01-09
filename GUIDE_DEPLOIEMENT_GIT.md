# 🚀 Guide Étape par Étape - Déploiement Frontend avec Git

## 📋 Informations du projet

- **Dépôt Git :** `https://gitlab.mt.glassworks.tech/bertino/myinvoice.git`
- **Branche :** `main`
- **VPS :** `groupe-10.glassworks-playground.fr`
- **URL Production :** `https://app.groupe10.glassworks-playground.fr`

---

## 📦 ÉTAPE 1 : Préparer et pousser le code sur Git

### 1.1 Vérifier les modifications

```powershell
# Dans PowerShell, depuis le dossier myinvoice
git status
```

### 1.2 Ajouter tous les fichiers (modifications + nouveaux fichiers)

```powershell
git add .
```

### 1.3 Créer un commit

```powershell
git commit -m "Configuration build et déploiement production"
```

### 1.4 Pousser sur GitLab

```powershell
git push origin main
```

✅ **Vérification :** Allez sur GitLab et vérifiez que tous les fichiers sont bien présents.

---

## 🔨 ÉTAPE 2 : Se connecter au VPS

### 2.1 Ouvrir un terminal SSH

```bash
ssh root@groupe-10.glassworks-playground.fr
```

Vous serez maintenant connecté au VPS.

---

## 📥 ÉTAPE 3 : Cloner le dépôt sur le VPS

### 3.1 Créer un répertoire temporaire

```bash
mkdir -p /tmp/myinvoice-deploy
cd /tmp/myinvoice-deploy
```

### 3.2 Cloner le dépôt Git

```bash
git clone https://gitlab.mt.glassworks.tech/bertino/myinvoice.git .
```

**Note :** Si GitLab demande une authentification, vous devrez peut-être :
- Utiliser un token d'accès personnel
- Ou configurer SSH keys sur le VPS

---

## 🔧 ÉTAPE 4 : Installer Node.js (si pas déjà installé)

### 4.1 Vérifier si Node.js est installé

```bash
node --version
npm --version
```

### 4.2 Si Node.js n'est pas installé, l'installer

```bash
# Installer Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Vérifier l'installation
node --version
npm --version
```

---

## 📦 ÉTAPE 5 : Installer les dépendances et builder

### 5.1 Installer les dépendances npm

```bash
# Vous devriez être dans /tmp/myinvoice-deploy
npm install
```

⏱️ **Durée :** 1-3 minutes

### 5.2 Builder l'application en production

```bash
npm run build
```

⏱️ **Durée :** 1-3 minutes

### 5.3 Vérifier que le build a réussi

```bash
ls -la dist/myinvoice/browser/
```

Vous devriez voir `index.html` et les fichiers JavaScript/CSS.

---

## 🚀 ÉTAPE 6 : Déployer les fichiers vers la production

### 6.1 Vider le répertoire de production (sauvegarde optionnelle)

```bash
# Optionnel : Sauvegarder l'ancienne version
sudo cp -r /var/www/myinvoice/myinvoice /var/www/myinvoice/myinvoice.backup.$(date +%Y%m%d_%H%M%S)

# Vider le répertoire de production
sudo rm -rf /var/www/myinvoice/myinvoice/*
```

### 6.2 Copier les nouveaux fichiers

```bash
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
```

### 6.3 Ajuster les permissions

```bash
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
```

---

## ⚙️ ÉTAPE 7 : Recharger Nginx

```bash
# Vérifier la configuration Nginx
sudo nginx -t

# Si OK, recharger
sudo systemctl reload nginx
```

---

## ✅ ÉTAPE 8 : Vérifier le déploiement

### 8.1 Vérifier les fichiers sur le VPS

```bash
ls -la /var/www/myinvoice/myinvoice/
```

Vous devriez voir :
- `index.html`
- `main-*.js`
- `styles-*.css`
- `favicon.ico`
- Et autres fichiers

### 8.2 Tester dans le navigateur

Ouvrez : **https://app.groupe10.glassworks-playground.fr**

✅ **Vérifications :**
- [ ] La page se charge
- [ ] Pas d'erreurs dans la console (F12)
- [ ] Le certificat SSL est valide (cadenas vert)

---

## 🔄 ÉTAPE 9 : Nettoyer (optionnel)

```bash
# Supprimer le répertoire temporaire
cd ~
rm -rf /tmp/myinvoice-deploy
```

---

## 🔄 Pour les mises à jour futures

Quand vous voulez mettre à jour l'application :

### Sur Windows (votre machine) :

```powershell
# 1. Faire vos modifications
# 2. Commit et push
git add .
git commit -m "Description des modifications"
git push origin main
```

### Sur le VPS :

```bash
# 1. Se connecter
ssh root@groupe-10.glassworks-playground.fr

# 2. Mettre à jour le code
cd /tmp/myinvoice-deploy
git pull origin main

# 3. Installer les nouvelles dépendances (si nécessaire)
npm install

# 4. Rebuilder
npm run build

# 5. Déployer
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

## 🐛 Dépannage

### Erreur "Permission denied" lors du git clone

```bash
# Vérifier que vous avez les droits sur le dépôt GitLab
# Ou utiliser un token d'accès personnel
```

### Erreur "node: command not found"

```bash
# Installer Node.js (voir ÉTAPE 4)
```

### Erreur "npm install" échoue

```bash
# Vérifier la connexion internet
# Ou essayer avec --legacy-peer-deps
npm install --legacy-peer-deps
```

### Les fichiers ne se chargent pas

```bash
# Vérifier les permissions
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice

# Vérifier les logs Nginx
sudo tail -f /var/log/nginx/error.log
```

---

## 📝 Checklist complète

- [ ] ✅ Code commité et poussé sur GitLab
- [ ] ✅ Connecté au VPS via SSH
- [ ] ✅ Dépôt cloné dans `/tmp/myinvoice-deploy`
- [ ] ✅ Node.js installé sur le VPS
- [ ] ✅ Dépendances installées (`npm install`)
- [ ] ✅ Build réussi (`npm run build`)
- [ ] ✅ Fichiers copiés vers `/var/www/myinvoice/myinvoice/`
- [ ] ✅ Permissions correctes
- [ ] ✅ Nginx rechargé
- [ ] ✅ Application accessible sur https://app.groupe10.glassworks-playground.fr

---

## 🎉 C'est terminé !

Votre application frontend est maintenant déployée en production ! 🚀
