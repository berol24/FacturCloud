# 🔐 Résolution du problème SSH - Permission denied

## ❌ Problème rencontré

```
Permission denied (publickey).
```

Cela signifie que votre clé SSH n'est pas configurée ou n'est pas ajoutée au serveur.

---

## ✅ Solutions possibles

### Option 1 : Utiliser l'authentification par mot de passe (si activée)

Si le serveur accepte les mots de passe, vous pouvez forcer l'utilisation du mot de passe :

```powershell
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@groupe-10.glassworks-playground.fr
```

**OU** simplement :

```powershell
ssh root@groupe-10.glassworks-playground.fr
# Et entrer le mot de passe quand demandé
```

---

### Option 2 : Générer une clé SSH (si vous n'en avez pas)

#### 2.1 Vérifier si vous avez déjà une clé SSH

```powershell
# Vérifier les clés existantes
ls $env:USERPROFILE\.ssh\
```

#### 2.2 Générer une nouvelle clé SSH

```powershell
# Générer une nouvelle clé SSH
ssh-keygen -t ed25519 -C "votre-email@example.com"
```

**Quand demandé :**
- **Fichier :** Appuyez sur Entrée (utilise le chemin par défaut)
- **Passphrase :** Vous pouvez laisser vide ou mettre un mot de passe

#### 2.3 Afficher votre clé publique

```powershell
# Afficher la clé publique à copier
cat $env:USERPROFILE\.ssh\id_ed25519.pub
```

#### 2.4 Ajouter la clé au serveur

**Méthode A - Si vous avez accès au serveur avec mot de passe :**

```powershell
# Copier la clé sur le serveur
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@groupe-10.glassworks-playground.fr "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

**Méthode B - Manuellement :**

1. Copiez le contenu de `id_ed25519.pub` (affiché à l'étape 2.3)
2. Connectez-vous au serveur avec un autre moyen (si possible)
3. Ajoutez la clé dans `/root/.ssh/authorized_keys` :

```bash
mkdir -p ~/.ssh
echo "VOTRE_CLE_PUBLIQUE_ICI" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

---

### Option 3 : Utiliser une clé SSH existante

Si vous avez déjà une clé SSH mais qu'elle n'est pas utilisée :

```powershell
# Spécifier explicitement la clé à utiliser
ssh -i $env:USERPROFILE\.ssh\id_rsa root@groupe-10.glassworks-playground.fr
```

---

### Option 4 : Demander à votre administrateur

Si vous n'avez pas les droits pour ajouter votre clé SSH, contactez votre administrateur système pour :
- Ajouter votre clé publique au serveur
- Ou vous donner un mot de passe temporaire

---

## 🎯 Solution rapide recommandée

### Si le serveur accepte les mots de passe :

Essayez simplement de vous connecter et entrez le mot de passe :

```powershell
ssh root@groupe-10.glassworks-playground.fr
```

Si ça ne fonctionne pas, le serveur est probablement configuré pour n'accepter que les clés SSH.

### Si le serveur n'accepte que les clés SSH :

1. **Générez une clé SSH** (Option 2.2)
2. **Demandez à votre administrateur** d'ajouter votre clé publique au serveur
3. **Ou utilisez WinSCP/FileZilla** pour transférer les fichiers (voir Option 5)

---

## ✅ Option 5 : Utiliser WinSCP (Interface graphique)

Si SSH ne fonctionne pas, vous pouvez utiliser WinSCP pour transférer les fichiers :

### 5.1 Télécharger WinSCP

https://winscp.net/eng/download.php

### 5.2 Se connecter

- **Hôte :** `groupe-10.glassworks-playground.fr`
- **Utilisateur :** `root`
- **Protocole :** SFTP
- **Mot de passe :** (si vous l'avez)

### 5.3 Transférer les fichiers

1. Build localement : `npm run build`
2. Dans WinSCP, naviguer vers `/var/www/myinvoice/myinvoice/`
3. Glisser-déposer les fichiers depuis `dist/myinvoice/browser/`

---

## 🔍 Vérification

Pour vérifier quelle méthode d'authentification est acceptée :

```powershell
# Tester avec mot de passe
ssh -o PreferredAuthentications=password root@groupe-10.glassworks-playground.fr

# Tester avec clé publique
ssh -o PreferredAuthentications=publickey root@groupe-10.glassworks-playground.fr
```

---

## 📝 Note importante

Si vous êtes dans un environnement scolaire/entreprise, il est probable que :
- Les clés SSH doivent être ajoutées par un administrateur
- Ou vous devez utiliser un mot de passe fourni par votre professeur/administrateur

**Contactez votre professeur ou administrateur système pour obtenir les bonnes informations d'authentification.**
