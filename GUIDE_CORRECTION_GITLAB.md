# 🔧 Guide de Correction GitLab CI/CD

## ❌ Erreur actuelle

```
Error loading key "(stdin)": error in libcrypto
```

---

## ✅ Solution en 3 étapes

### ÉTAPE 1 : Récupérer votre clé privée

Sur votre machine Windows :

```powershell
# Si vous utilisez votre clé personnelle
Get-Content $env:USERPROFILE\.ssh\id_ed25519

# OU si vous avez la clé du professeur
Get-Content CHEMIN_VERS/id_ed25519
```

**Copiez TOUT le contenu**, de :
```
-----BEGIN OPENSSH PRIVATE KEY-----
```
à :
```
-----END OPENSSH PRIVATE KEY-----
```

---

### ÉTAPE 2 : Mettre à jour la variable dans GitLab

1. **Allez sur GitLab** : https://gitlab.mt.glassworks.tech/bertino/myinvoice

2. **Settings > CI/CD > Variables**

3. **Trouvez `SSH_PRIVATE_KEY`** :
   - Si elle existe : Cliquez sur **Edit** (icône crayon ✏️)
   - Si elle n'existe pas : Cliquez sur **Add variable**

4. **Collez la clé complète** :
   - **Key :** `SSH_PRIVATE_KEY`
   - **Value :** Collez TOUTE la clé (de `-----BEGIN` à `-----END`)
   - **Type :** Variable
   - **Protected :** ✅ (cocher)
   - **Masked :** ❌ (DÉCOCHER - important !)
   - **Environment scope :** All

5. **Save changes**

---

### ÉTAPE 3 : Relancer le pipeline

1. Allez dans **CI/CD > Pipelines**
2. Trouvez le pipeline qui a échoué
3. Cliquez sur **Retry** (icône recharger 🔄) sur le job "deploy"

**OU** créez un nouveau commit pour déclencher un nouveau pipeline :

```powershell
git commit --allow-empty -m "Retry CI/CD"
git push origin main
```

---

## 🔍 Vérification

Votre clé privée doit ressembler à ceci :

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5QAAAKB3GV+9dxlf
vQAAAAtzc2gtZWQyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5Q
AAAEDfUyjeAscfSz6mL+GNaM4UlGWNnp6m5440FsZ92E/R+j3VjGYKrsa7bFFUDy5NoaOi
Km1txUnP5TLqkxPAphLlAAAAGmJlcm9sYmVydGluZGpvbW9AZ21haWwuY29tAQID
-----END OPENSSH PRIVATE KEY-----
```

**Important :**
- ✅ Inclure les lignes `-----BEGIN` et `-----END`
- ✅ Pas d'espaces supplémentaires
- ✅ Pas de retours à la ligne supplémentaires
- ✅ **Masked : DÉCOCHÉ** dans GitLab

---

## 📝 Modifications apportées au .gitlab-ci.yml

J'ai mis à jour le fichier pour :
- ✅ Utiliser l'IP `163.172.177.85` au lieu du hostname
- ✅ Améliorer la gestion de la clé SSH (écrire dans un fichier au lieu de stdin)

---

## ✅ Après correction

Le pipeline devrait maintenant :
1. ✅ Charger la clé SSH correctement
2. ✅ Se connecter au VPS (163.172.177.85)
3. ✅ Copier les fichiers vers `/var/www/myinvoice/`
4. ✅ Recharger Nginx automatiquement

---

## 🐛 Si ça ne fonctionne toujours pas

1. **Vérifiez que la clé est complète** (de `-----BEGIN` à `-----END`)
2. **Vérifiez que Masked est DÉCOCHÉ**
3. **Essayez de supprimer et recréer la variable** dans GitLab
4. **Vérifiez les logs du pipeline** pour voir l'erreur exacte
