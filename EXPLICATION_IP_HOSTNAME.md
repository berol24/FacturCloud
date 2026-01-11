# 🔍 Explication : IP vs Hostname dans GitLab CI/CD

## ❓ Pourquoi j'ai changé ?

J'ai modifié `groupe-10.glassworks-playground.fr` en `163.172.177.85` parce que :

1. **Vous m'avez donné cette IP** dans votre commande SSH : `ssh -i ./id_ed25519 root@163.172.177.85`
2. **Il y avait eu un problème DNS** plus tôt ("Hôte inconnu" avec `groupe-10.glassworks-playground.fr`)
3. **L'IP est plus fiable** pour CI/CD (pas de dépendance au DNS)

---

## 🤔 Quelle est la meilleure option ?

### Option 1 : Utiliser l'IP (actuel) ✅

**Avantages :**
- ✅ Plus rapide (pas de résolution DNS)
- ✅ Plus fiable (pas de problème DNS)
- ✅ Fonctionne toujours même si le DNS change

**Inconvénients :**
- ❌ Si l'IP change, il faut modifier le fichier
- ❌ Moins lisible

### Option 2 : Utiliser le hostname

**Avantages :**
- ✅ Plus lisible et maintenable
- ✅ Si l'IP change, le DNS est mis à jour automatiquement
- ✅ Plus professionnel

**Inconvénients :**
- ❌ Dépend du DNS
- ❌ Peut être plus lent (résolution DNS)

---

## ✅ Recommandation

**Utiliser le hostname** est généralement préférable car :
- C'est plus maintenable
- Le DNS devrait être fiable
- C'est la pratique standard

**MAIS** si vous avez des problèmes DNS récurrents, gardez l'IP.

---

## 🔄 Voulez-vous revenir au hostname ?

Si oui, je peux remettre `groupe-10.glassworks-playground.fr` dans le `.gitlab-ci.yml`.

**OU** utiliser `groupe10.glassworks-playground.fr` (sans tiret) qui résout vers `163.172.177.85`.

Quelle option préférez-vous ?
