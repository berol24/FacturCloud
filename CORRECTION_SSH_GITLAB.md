# 🔧 Correction de l'erreur GitLab CI/CD - SSH Key

## ❌ Erreur

```
Error loading key "(stdin)": error in libcrypto
```

**Cause :** La clé SSH dans la variable GitLab `SSH_PRIVATE_KEY` n'est pas correctement formatée.

---

## ✅ Solution : Corriger la variable SSH dans GitLab

### ÉTAPE 1 : Récupérer votre clé privée complète

Sur votre machine Windows, ouvrez PowerShell :

```powershell
# Si vous avez la clé du professeur (id_ed25519)
Get-Content CHEMIN_VERS/id_ed25519

# OU votre clé personnelle
Get-Content $env:USERPROFILE\.ssh\id_ed25519
```

**Copiez TOUT le contenu**, de :
```
-----BEGIN OPENSSH PRIVATE KEY-----
```
à :
```
-----END OPENSSH PRIVATE KEY-----
```

**Important :**
- ✅ Inclure les lignes `-----BEGIN` et `-----END`
- ✅ Copier toutes les lignes entre les deux
- ✅ Pas d'espaces supplémentaires
- ✅ Pas de retours à la ligne supplémentaires

---

### ÉTAPE 2 : Mettre à jour la variable dans GitLab

1. **Allez sur GitLab** : https://gitlab.mt.glassworks.tech/bertino/myinvoice

2. **Settings > CI/CD > Variables** (menu de gauche)

3. **Trouvez `SSH_PRIVATE_KEY`** :
   - Si elle existe : Cliquez sur **Edit** (icône crayon ✏️)
   - Si elle n'existe pas : Cliquez sur **Add variable** (bouton en haut à droite)

4. **Remplissez les champs** :
   - **Key :** `SSH_PRIVATE_KEY`
   - **Value :** Collez TOUTE la clé privée (de `-----BEGIN` à `-----END`)
   - **Type :** Variable
   - **Protected :** ✅ (cocher)
   - **Masked :** ❌ (DÉCOCHER - très important !)
   - **Environment scope :** All (par défaut)

5. **Save changes** (ou **Add variable**)

---

### ÉTAPE 3 : Vérifier le format de la clé

Votre clé doit ressembler exactement à ceci :

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5QAAAKB3GV+9dxlf
vQAAAAtzc2gtZWQyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5Q
AAAEDfUyjeAscfSz6mL+GNaM4UlGWNnp6m5440FsZ92E/R+j3VjGYKrsa7bFFUDy5NoaOi
Km1txUnP5TLqkxPAphLlAAAAGmJlcm9sYmVydGluZGpvbW9AZ21haWwuY29tAQID
-----END OPENSSH PRIVATE KEY-----
```

**Ne doit PAS contenir :**
- ❌ Espaces en début/fin de ligne
- ❌ Retours à la ligne supplémentaires
- ❌ Caractères invisibles
- ❌ Commentaires

---

### ÉTAPE 4 : Commit et push les modifications

Si vous avez modifié `.gitlab-ci.yml`, poussez les changements :

```powershell
git add .gitlab-ci.yml
git commit -m "Fix GitLab CI/CD SSH configuration"
git push origin main
```

---

### ÉTAPE 5 : Relancer le pipeline

1. **Dans GitLab** : Allez dans **CI/CD > Pipelines**

2. **Trouvez le pipeline** qui a échoué

3. **Cliquez sur Retry** (icône recharger 🔄) sur le job "deploy"

**OU** créez un nouveau commit pour déclencher un nouveau pipeline :

```powershell
git commit --allow-empty -m "Retry CI/CD deployment"
git push origin main
```

---

## 🐛 Si ça ne fonctionne toujours pas

### Vérification 1 : La clé est complète

Assurez-vous que la clé commence par `-----BEGIN OPENSSH PRIVATE KEY-----` et se termine par `-----END OPENSSH PRIVATE KEY-----`

### Vérification 2 : Masked est décoché

**Très important :** Si `Masked` est coché, GitLab peut avoir des problèmes avec les clés SSH. **Décochez-le**.

### Vérification 3 : Supprimer et recréer la variable

1. **Supprimez** la variable `SSH_PRIVATE_KEY`
2. **Recréez-la** avec la clé complète
3. **Vérifiez** que `Masked` est décoché

### Vérification 4 : Tester la clé localement

Sur votre machine, testez que la clé fonctionne :

```powershell
ssh -i CHEMIN/id_ed25519 root@163.172.177.85
```

Si ça fonctionne localement mais pas dans GitLab, le problème est dans le format de la variable GitLab.

---

## ✅ Après correction

Le pipeline devrait maintenant :
1. ✅ Charger la clé SSH correctement
2. ✅ Se connecter au VPS (163.172.177.85)
3. ✅ Copier les fichiers vers `/var/www/myinvoice/`
4. ✅ Recharger Nginx automatiquement

---

## 📝 Checklist

- [ ] ✅ Clé privée complète récupérée (de `-----BEGIN` à `-----END`)
- [ ] ✅ Variable `SSH_PRIVATE_KEY` mise à jour dans GitLab
- [ ] ✅ **Masked : DÉCOCHÉ** (très important !)
- [ ] ✅ **Protected : COCHÉ**
- [ ] ✅ Pipeline relancé

---

## 🎯 Action immédiate

1. **Récupérez votre clé** : `Get-Content CHEMIN/id_ed25519`
2. **Allez sur GitLab** : Settings > CI/CD > Variables
3. **Mettez à jour `SSH_PRIVATE_KEY`** avec la clé complète
4. **Décochez Masked**
5. **Relancez le pipeline**
