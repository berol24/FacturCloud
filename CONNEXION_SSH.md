# 🔐 Guide de Connexion SSH

## Votre clé publique SSH

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAID3VjGYKrsa7bFFUDy5NoaOiKm1txUnP5TLqkxPAphLl berolbertindjomo@gmail.com
```

---

## ✅ Commandes à essayer

### 1. Essayer avec votre clé explicitement

```powershell
ssh -i $env:USERPROFILE\.ssh\id_ed25519 root@groupe-10.glassworks-playground.fr
```

### 2. Essayer avec mot de passe (si activé)

```powershell
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@groupe-10.glassworks-playground.fr
```

### 3. Essayer la connexion simple

```powershell
ssh root@groupe-10.glassworks-playground.fr
```

---

## 📋 Si vous devez ajouter votre clé au serveur

**Sur le serveur, exécutez :**

```bash
mkdir -p ~/.ssh
echo "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAID3VjGYKrsa7bFFUDy5NoaOiKm1txUnP5TLqkxPAphLl berolbertindjomo@gmail.com" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

---

## 🆘 Si rien ne fonctionne

Contactez votre professeur/administrateur pour :
- Ajouter votre clé SSH au serveur
- Ou obtenir les identifiants d'accès
