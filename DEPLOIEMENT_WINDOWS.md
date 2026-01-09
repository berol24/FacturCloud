# 🪟 Guide de Déploiement sur Windows

## 📍 Où exécuter la commande ?

Vous devez exécuter la commande **depuis le répertoire racine de votre projet** :
```
C:\Users\berol\OneDrive\Documents\COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB\TP-ensemble\sur-github\myinvoice
```

---

## ⚠️ Problème : rsync n'est pas disponible sur Windows par défaut

Sur Windows, `rsync` n'est pas installé par défaut. Voici vos options :

---

## ✅ Option 1 : Utiliser WSL (Windows Subsystem for Linux) - RECOMMANDÉ

### 1.1 Ouvrir WSL

Appuyez sur `Windows + R`, tapez `wsl` et appuyez sur Entrée.

### 1.2 Naviguer vers votre projet

```bash
cd /mnt/c/Users/berol/OneDrive/Documents/COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB/TP-ensemble/sur-github/myinvoice
```

### 1.3 Installer rsync (si nécessaire)

```bash
sudo apt update
sudo apt install rsync
```

### 1.4 Exécuter la commande

```bash
rsync -avz --delete dist/myinvoice/browser/ root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

---

## ✅ Option 2 : Utiliser Git Bash (si Git est installé)

### 2.1 Ouvrir Git Bash

- Clic droit dans l'explorateur Windows → "Git Bash Here"
- OU chercher "Git Bash" dans le menu Démarrer

### 2.2 Naviguer vers votre projet

```bash
cd "/c/Users/berol/OneDrive/Documents/COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB/TP-ensemble/sur-github/myinvoice"
```

### 2.3 Installer rsync dans Git Bash

```bash
# Télécharger rsync pour Git Bash
# Ou utiliser la version portable
```

**Note** : rsync peut ne pas être disponible dans Git Bash. Dans ce cas, utilisez l'Option 3.

---

## ✅ Option 3 : Utiliser SCP (disponible avec OpenSSH sur Windows 10/11)

### 3.1 Ouvrir PowerShell ou CMD

Appuyez sur `Windows + X` → "Windows PowerShell" ou "Invite de commandes"

### 3.2 Naviguer vers le dossier de build

```powershell
cd "C:\Users\berol\OneDrive\Documents\COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB\TP-ensemble\sur-github\myinvoice\dist\myinvoice\browser"
```

### 3.3 Copier les fichiers avec SCP

```powershell
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

**Note** : SCP copie tous les fichiers mais ne supprime pas les fichiers obsolètes comme rsync avec `--delete`.

---

## ✅ Option 4 : Utiliser le script deploy.sh (via WSL)

### 4.1 Ouvrir WSL

```bash
wsl
```

### 4.2 Naviguer vers le projet

```bash
cd /mnt/c/Users/berol/OneDrive/Documents/COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB/TP-ensemble/sur-github/myinvoice
```

### 4.3 Rendre le script exécutable et l'exécuter

```bash
chmod +x deploy.sh
./deploy.sh
```

Le script gère automatiquement rsync et le rechargement de Nginx.

---

## ✅ Option 5 : Utiliser WinSCP (Interface graphique)

### 5.1 Télécharger WinSCP

https://winscp.net/eng/download.php

### 5.2 Se connecter au VPS

- Hôte : `groupe-10.glassworks-playground.fr`
- Utilisateur : `root`
- Protocole : SFTP

### 5.3 Copier les fichiers

1. Ouvrir le dossier local : `dist\myinvoice\browser`
2. Ouvrir le dossier distant : `/var/www/myinvoice/myinvoice`
3. Sélectionner tous les fichiers locaux
4. Glisser-déposer vers le dossier distant
5. Remplacer les fichiers existants

---

## 🎯 Recommandation pour Windows

**Utilisez WSL (Option 1)** car :
- ✅ rsync est disponible
- ✅ Support complet des commandes Linux
- ✅ Le script `deploy.sh` fonctionne directement
- ✅ Plus efficace pour les mises à jour

---

## 📝 Commandes complètes (WSL)

```bash
# 1. Ouvrir WSL
wsl

# 2. Aller dans le projet
cd /mnt/c/Users/berol/OneDrive/Documents/COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB/TP-ensemble/sur-github/myinvoice

# 3. Vérifier que le build existe
ls -la dist/myinvoice/browser/

# 4. Déployer
rsync -avz --delete dist/myinvoice/browser/ root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/

# 5. Recharger Nginx (sur le VPS)
ssh root@groupe-10.glassworks-playground.fr "sudo systemctl reload nginx"
```

---

## 🔍 Vérification

Après le déploiement, vérifiez que ça fonctionne :

1. Ouvrir : https://app.groupe10.glassworks-playground.fr
2. Vérifier qu'il n'y a pas d'erreurs dans la console (F12)

---

## ❓ Problèmes courants

### "rsync: command not found"
→ Utilisez WSL ou l'Option 3 (SCP)

### "Permission denied"
→ Vérifiez que vous avez la clé SSH configurée ou entrez le mot de passe

### "Connection refused"
→ Vérifiez que le VPS est accessible : `ping groupe-10.glassworks-playground.fr`
