# ✅ Vérification de votre clé SSH

## 🔍 Analyse de votre clé

Votre clé SSH semble **correctement formatée** ! ✅

### Points vérifiés :

- ✅ **Commence par :** `-----BEGIN OPENSSH PRIVATE KEY-----`
- ✅ **Se termine par :** `-----END OPENSSH PRIVATE KEY-----`
- ✅ **Contient du contenu** encodé en base64 entre les deux
- ✅ **Format OpenSSH** (moderne, compatible)
- ✅ **Pas d'espaces supplémentaires** visibles
- ✅ **Structure complète**

---

## ✅ Votre clé est prête pour GitLab

Vous pouvez utiliser cette clé dans GitLab CI/CD.

---

## 📝 Instructions pour GitLab

### 1. Allez sur GitLab

https://gitlab.mt.glassworks.tech/bertino/myinvoice

### 2. Settings > CI/CD > Variables

### 3. Trouvez ou créez `SSH_PRIVATE_KEY`

### 4. Collez EXACTEMENT cette clé (tout le contenu) :

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5QAAAKB3GV+9dxlf
vQAAAAtzc2gtZWQyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5Q
AAAEDfUyjeAscfSz6mL+GNaM4UlGWNnp6m5440FsZ92E/R+j3VjGYKrsa7bFFUDy5NoaOi
Km1txUnP5TLqkxPAphLlAAAAGmJlcm9sYmVydGluZGpvbW9AZ21haWwuY29tAQID
-----END OPENSSH PRIVATE KEY-----
```

### 5. Configuration importante :

- **Key :** `SSH_PRIVATE_KEY`
- **Value :** La clé complète ci-dessus
- **Type :** Variable
- **Protected :** ✅ (cocher)
- **Masked :** ❌ (DÉCOCHER - très important !)
- **Environment scope :** All

### 6. Save changes

---

## ⚠️ Points d'attention

1. **Copier TOUT** : de `-----BEGIN` à `-----END` inclus
2. **Pas d'espaces** en début/fin de ligne
3. **Masked : DÉCOCHÉ** (sinon GitLab peut avoir des problèmes)
4. **Une seule ligne vide** entre les sections (si GitLab l'ajoute automatiquement, c'est OK)

---

## ✅ Après avoir ajouté la clé

1. **Commit et push** les modifications du `.gitlab-ci.yml` :
```powershell
git add .gitlab-ci.yml
git commit -m "Fix GitLab CI/CD SSH key handling"
git push origin main
```

2. **Relancez le pipeline** dans GitLab : CI/CD > Pipelines > Retry sur "deploy"

---

## 🎯 Votre clé est correcte !

Le format est bon. Il suffit de l'ajouter correctement dans GitLab avec **Masked décoché**.
