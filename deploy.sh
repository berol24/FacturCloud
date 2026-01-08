#!/bin/bash

# Script de déploiement pour le frontend Angular
# Usage: ./deploy.sh

set -e  # Arrêter en cas d'erreur

# Configuration
VPS_USER="myinvoice"
VPS_IP="groupe10.glassworks-playground.fr"
DEPLOY_PATH="/var/www/myinvoice"

echo "🚀 Déploiement du frontend Angular"
echo "=================================="
echo ""

# Étape 1: Build
echo "🔨 Étape 1/4: Construction de l'application..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors du build !"
    exit 1
fi

echo "✅ Build réussi !"
echo ""

# Étape 2: Vérification des fichiers
echo "📦 Étape 2/4: Vérification des fichiers..."
if [ ! -d "dist" ]; then
    echo "❌ Le dossier dist/ n'existe pas !"
    exit 1
fi

if [ ! -f "dist/index.html" ]; then
    echo "❌ Le fichier dist/index.html n'existe pas !"
    exit 1
fi

echo "✅ Fichiers vérifiés !"
echo ""

# Étape 3: Copie sur le VPS
echo "📤 Étape 3/4: Copie des fichiers sur le VPS..."
echo "📍 Destination: $VPS_USER@$VPS_IP:$DEPLOY_PATH"

rsync -avz --delete \
    --exclude='.git' \
    --exclude='node_modules' \
    dist/ $VPS_USER@$VPS_IP:$DEPLOY_PATH/

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors de la copie des fichiers !"
    exit 1
fi

echo "✅ Fichiers copiés !"
echo ""

# Étape 4: Rechargement de nginx
echo "🔄 Étape 4/4: Rechargement de nginx..."
ssh $VPS_USER@$VPS_IP "sudo systemctl reload nginx || sudo systemctl restart nginx"

if [ $? -ne 0 ]; then
    echo "⚠️  Attention: Impossible de recharger nginx automatiquement"
    echo "   Veuillez le faire manuellement: sudo systemctl reload nginx"
else
    echo "✅ Nginx rechargé !"
fi

echo ""
echo "🎉 Déploiement terminé avec succès !"
echo "🌐 Votre application est disponible sur: https://app.groupe10.glassworks-playground.fr"

