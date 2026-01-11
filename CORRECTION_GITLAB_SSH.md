# 🔧 Correction de l'erreur GitLab CI/CD - SSH Key

## ❌ Erreur

```
Error loading key "(stdin)": error in libcrypto
```

Cela signifie que la clé SSH privée dans GitLab n'est pas correctement formatée.

---

## ✅ Solution

### Étape 1 : Récupérer votre clé privée complète

Sur votre machine Windows :

```powershell
# Afficher votre clé privée complète
Get-Content $env:USERPROFILE\.ssh\id_ed25519
```

**OU** si vous avez la clé du professeur :

```powershell
# Si la clé est dans un fichier spécifique
Get-Content CHEMIN_VERS/id_ed25519
```

### Étape 2 : Copier la clé COMPLÈTE

La clé doit inclure :
```
-----BEGIN OPENSSH PRIVATE KEY-----
... (tout le contenu) ...
-----END OPENSSH PRIVATE KEY-----
```

**Important :**
- ✅ Copier TOUT le contenu (de `-----BEGIN` à `-----END`)
- ✅ Inclure les lignes `-----BEGIN` et `-----END`
- ✅ Ne pas ajouter d'espaces supplémentaires
- ✅ Ne pas modifier le contenu

### Étape 3 : Mettre à jour la variable dans GitLab

1. **Allez sur GitLab** : https://gitlab.mt.glassworks.tech/bertino/myinvoice
2. **Settings > CI/CD > Variables**
3. **Trouvez `SSH_PRIVATE_KEY`** et cliquez sur **Edit** (icône crayon)
4. **Supprimez l'ancienne valeur**
5. **Collez la clé complète** (de `-----BEGIN` à `-----END`)
6. **Vérifiez que :**
   - ✅ **Protected** : coché
   - ✅ **Masked** : décoché (sinon GitLab peut avoir des problèmes avec les clés)
7. **Save changes**

### Étape 4 : Relancer le pipeline

1. Allez dans **CI/CD > Pipelines**
2. Cliquez sur **Retry** (icône recharger) sur le job qui a échoué
3. OU créez un nouveau commit pour déclencher un nouveau pipeline

---

## 🔍 Vérification de la clé

Votre clé privée doit ressembler à ceci :

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACA91YxmCq7Gu2xRVA8uTaGjoiptbcVJz+Uy6pMTwKYS5QAAAKB3GV+9dxlf
... (plusieurs lignes) ...
-----END OPENSSH PRIVATE KEY-----
```

**Ne doit PAS contenir :**
- ❌ Espaces en début/fin de ligne
- ❌ Retours à la ligne supplémentaires
- ❌ Caractères invisibles
- ❌ Commentaires

---

## 🐛 Autres problèmes possibles

### Problème : La clé est masquée (Masked)

Si `Masked` est coché, **décochez-le**. Les clés SSH privées ne doivent pas être masquées car elles contiennent des caractères spéciaux.

### Problème : Format de clé incorrect

Assurez-vous que c'est bien une clé **OpenSSH** (format moderne) et non une clé au format PEM ancien.

### Problème : Clé incomplète

Vérifiez que vous avez copié TOUTE la clé, de `-----BEGIN` à `-----END`.

---

## ✅ Alternative : Utiliser la clé du professeur

Si vous avez reçu une clé SSH du professeur (`id_ed25519`), utilisez celle-là dans GitLab au lieu de votre clé personnelle.

---

## 📝 Checklist

- [ ] ✅ Clé privée complète (de `-----BEGIN` à `-----END`)
- [ ] ✅ Variable `SSH_PRIVATE_KEY` mise à jour dans GitLab
- [ ] ✅ **Masked** : décoché
- [ ] ✅ **Protected** : coché
- [ ] ✅ Pipeline relancé

---

## 🎯 Après correction

Une fois la clé corrigée, le pipeline devrait :
1. ✅ Charger la clé SSH correctement
2. ✅ Se connecter au VPS
3. ✅ Copier les fichiers avec rsync
4. ✅ Recharger Nginx
