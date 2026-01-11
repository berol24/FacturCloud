# 🔧 Instructions Finales - Corriger SSH dans GitLab

## ❌ Problème actuel

```
Error loading key "(stdin)": error in libcrypto
```

Le problème vient de la variable `SSH_PRIVATE_KEY` dans GitLab qui n'est pas correctement formatée.

---

## ✅ Solution en 2 étapes

### ÉTAPE 1 : Corriger la variable SSH dans GitLab

1. **Allez sur GitLab** : https://gitlab.mt.glassworks.tech/bertino/myinvoice

2. **Settings > CI/CD > Variables**

3. **Trouvez `SSH_PRIVATE_KEY`** et cliquez sur **Edit** (ou créez-la si elle n'existe pas)

4. **Récupérez votre clé complète** :

Sur votre machine Windows :
```powershell
# Si vous avez la clé du professeur
Get-Content CHEMIN_VERS/id_ed25519

# OU votre clé personnelle
Get-Content $env:USERPROFILE\.ssh\id_ed25519
```

5. **Collez TOUTE la clé** dans la valeur (de `-----BEGIN` à `-----END`)

6. **Configuration importante :**
   - **Key :** `SSH_PRIVATE_KEY`
   - **Value :** Clé complète (de `-----BEGIN OPENSSH PRIVATE KEY-----` à `-----END OPENSSH PRIVATE KEY-----`)
   - **Type :** Variable
   - **Protected :** ✅ (cocher)
   - **Masked :** ❌ (DÉCOCHER - très important !)
   - **Environment scope :** All

7. **Save changes**

---

### ÉTAPE 2 : Commit et push les modifications

J'ai corrigé le `.gitlab-ci.yml` pour mieux gérer la clé SSH. Poussez les modifications :

```powershell
git add .gitlab-ci.yml
git commit -m "Fix GitLab CI/CD SSH key handling"
git push origin main
```

---

## 🔍 Vérification de la clé

Votre clé doit ressembler à ceci (exemple) :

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
- ✅ Toutes les lignes entre les deux
- ✅ Pas d'espaces supplémentaires
- ✅ **Masked : DÉCOCHÉ**

---

## ✅ Après correction

1. **Relancez le pipeline** dans GitLab : CI/CD > Pipelines > Retry sur "deploy"

2. **Le pipeline devrait maintenant :**
   - ✅ Charger la clé SSH correctement
   - ✅ Se connecter au VPS (163.172.177.85)
   - ✅ Copier les fichiers vers `/var/www/myinvoice/`
   - ✅ Recharger Nginx automatiquement

---

## 📝 Checklist

- [ ] ✅ Clé privée complète récupérée
- [ ] ✅ Variable `SSH_PRIVATE_KEY` mise à jour dans GitLab
- [ ] ✅ **Masked : DÉCOCHÉ**
- [ ] ✅ **Protected : COCHÉ**
- [ ] ✅ `.gitlab-ci.yml` commité et pushé
- [ ] ✅ Pipeline relancé

---

## 🎯 Action immédiate

1. **Récupérez votre clé** : `Get-Content CHEMIN/id_ed25519`
2. **Allez sur GitLab** : Settings > CI/CD > Variables
3. **Mettez à jour `SSH_PRIVATE_KEY`** avec la clé complète
4. **Décochez Masked**
5. **Commit et push** : `git add .gitlab-ci.yml && git commit -m "Fix SSH" && git push origin main`
6. **Relancez le pipeline**
