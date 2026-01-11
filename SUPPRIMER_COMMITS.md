# 🗑️ Supprimer les 3 derniers commits

## ⚠️ Attention

Supprimer des commits est une opération **destructive**. Assurez-vous de vouloir vraiment supprimer :
- "message vide" (fc9bf04e)
- "message vide" (b4a613ae)
- "UI: mobile profile link, SVG icons, and UX cleanup" (85b74e48)

---

## ✅ Méthode 1 : Reset (Recommandé si pas encore pushé)

Si vous n'avez **pas encore pushé** ces commits sur GitLab :

```powershell
# Revenir 3 commits en arrière (supprime les 3 derniers commits)
git reset --hard HEAD~3
```

**Cela va :**
- ✅ Supprimer les 3 derniers commits
- ✅ Supprimer les modifications de ces commits
- ⚠️ **ATTENTION :** Perte définitive des modifications

---

## ✅ Méthode 2 : Reset + Force Push (Si déjà pushé)

Si vous avez **déjà pushé** ces commits sur GitLab :

### Étape 1 : Reset local

```powershell
# Revenir 3 commits en arrière
git reset --hard HEAD~3
```

### Étape 2 : Force push (⚠️ DANGEREUX)

```powershell
# Forcer le push pour écraser l'historique sur GitLab
git push --force origin main
```

**⚠️ ATTENTION :**
- Cela va **écraser l'historique** sur GitLab
- Si d'autres personnes travaillent sur le projet, cela peut causer des problèmes
- Les commits seront **définitivement supprimés**

---

## ✅ Méthode 3 : Revert (Plus sûr - Garde l'historique)

Si vous voulez **annuler les changements** mais **garder l'historique** :

```powershell
# Annuler les 3 derniers commits (dans l'ordre inverse)
git revert HEAD
git revert HEAD~1
git revert HEAD~2

# Puis push
git push origin main
```

**Avantages :**
- ✅ Garde l'historique
- ✅ Plus sûr pour les projets collaboratifs
- ✅ Peut être annulé plus tard

**Inconvénients :**
- ❌ Les commits restent dans l'historique (mais annulés)

---

## 🎯 Recommandation

**Si vous travaillez seul** et que les commits ne sont pas importants :
→ Utilisez **Méthode 1** ou **Méthode 2**

**Si vous travaillez en équipe** :
→ Utilisez **Méthode 3** (revert)

---

## 📝 Commandes rapides

### Supprimer les 3 derniers commits (local uniquement)

```powershell
git reset --hard HEAD~3
```

### Supprimer et forcer le push sur GitLab

```powershell
git reset --hard HEAD~3
git push --force origin main
```

---

## ⚠️ Avant de supprimer

Si vous voulez **sauvegarder** les modifications avant de supprimer :

```powershell
# Créer une branche de sauvegarde
git branch backup-avant-suppression

# Puis supprimer les commits
git reset --hard HEAD~3
```

---

## 🔍 Vérifier avant de supprimer

Pour voir les 3 derniers commits avant de les supprimer :

```powershell
git log --oneline -3
```

Vous devriez voir :
- fc9bf04e message vide
- b4a613ae message vide
- 85b74e48 UI: mobile profile link, SVG icons, and UX cleanup
