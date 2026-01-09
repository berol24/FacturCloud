# 🚀 Déploiement sans accès SSH direct

## ❌ Problème

Votre clé SSH n'est pas autorisée sur le serveur. Voici des alternatives.

---

## ✅ Option 1 : GitLab CI/CD (RECOMMANDÉ - Automatique)

Cette méthode utilise le pipeline GitLab que nous avons déjà configuré. C'est la plus simple !

### 1.1 Préparer le code

```powershell
# Ajouter tous les fichiers
git add .

# Commit
git commit -m "Préparation déploiement CI/CD"

# Push sur GitLab
git push origin main
```

### 1.2 Configurer GitLab CI/CD

1. **Allez sur GitLab** : https://gitlab.mt.glassworks.tech/bertino/myinvoice
2. **Settings > CI/CD > Variables**
3. **Ajouter une variable** :
   - **Key :** `SSH_PRIVATE_KEY`
   - **Value :** Votre clé privée SSH (le contenu de `id_ed25519`)
   - **Type :** Variable
   - **Protected :** ✅ (cocher)
   - **Masked :** ✅ (cocher si possible)

### 1.3 Récupérer votre clé privée

```powershell
# Afficher votre clé privée (à copier)
Get-Content $env:USERPROFILE\.ssh\id_ed25519
```

⚠️ **ATTENTION :** Ne partagez JAMAIS votre clé privée publiquement. Utilisez-la uniquement dans GitLab Variables.

### 1.4 Déclencher le déploiement

1. Allez dans **CI/CD > Pipelines** sur GitLab
2. Le pipeline se déclenche automatiquement après le push
3. Attendez que le stage **build** se termine
4. Cliquez sur **"Deploy"** (bouton play) pour déployer

✅ **Avantages :**
- Automatique
- Pas besoin d'accès SSH direct
- Historique des déploiements
- Sécurisé (clé stockée dans GitLab)

---

## ✅ Option 2 : WinSCP (Interface graphique)

Si vous préférez une méthode manuelle avec interface graphique.

### 2.1 Télécharger WinSCP

https://winscp.net/eng/download.php

### 2.2 Builder localement

```powershell
npm run build
```

### 2.3 Se connecter avec WinSCP

1. Ouvrir WinSCP
2. **Nouvelle session** :
   - **Protocole :** SFTP
   - **Hôte :** `groupe-10.glassworks-playground.fr`
   - **Utilisateur :** `root`
   - **Mot de passe :** (si vous l'avez)
   - **OU** Utiliser votre clé SSH : Paramètres > SSH > Clé privée

### 2.4 Transférer les fichiers

1. **Côté gauche (local) :** Naviguer vers `dist\myinvoice\browser`
2. **Côté droit (serveur) :** Naviguer vers `/var/www/myinvoice/myinvoice`
3. **Sélectionner tous les fichiers** à gauche
4. **Glisser-déposer** vers la droite
5. **Remplacer** les fichiers existants

### 2.5 Sur le serveur (via WinSCP terminal)

Dans WinSCP, ouvrir un terminal et exécuter :

```bash
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

## ✅ Option 3 : Demander à votre professeur/administrateur

### 3.1 Lui envoyer votre clé publique

Votre clé publique à envoyer :

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAID3VjGYKrsa7bFFUDy5NoaOiKm1txUnP5TLqkxPAphLl berolbertindjomo@gmail.com
```

### 3.2 Lui demander d'exécuter sur le serveur

```bash
mkdir -p ~/.ssh
echo "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAID3VjGYKrsa7bFFUDy5NoaOiKm1txUnP5TLqkxPAphLl berolbertindjomo@gmail.com" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

Ensuite, vous pourrez vous connecter normalement avec SSH.

---

## 🎯 Recommandation

**Utilisez l'Option 1 (GitLab CI/CD)** car :
- ✅ Automatique
- ✅ Pas besoin d'accès SSH direct
- ✅ Professionnel
- ✅ Historique des déploiements

---

## 📝 Étapes pour GitLab CI/CD

1. **Récupérer votre clé privée** :
```powershell
Get-Content $env:USERPROFILE\.ssh\id_ed25519
```

2. **Dans GitLab** : Settings > CI/CD > Variables > Add variable
   - Key: `SSH_PRIVATE_KEY`
   - Value: (collez votre clé privée)
   - Protected: ✅
   - Masked: ✅

3. **Push votre code** :
```powershell
git add .
git commit -m "Déploiement CI/CD"
git push origin main
```

4. **Dans GitLab** : CI/CD > Pipelines > Cliquer sur "Deploy"

C'est tout ! 🎉
