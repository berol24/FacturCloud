#!/bin/bash

# Script de déploiement pour MyInvoice Frontend
# Usage: ./deploy.sh [VPS_HOST] [VPS_USER] [DEPLOY_PATH]

set -e  # Arrêter en cas d'erreur

# Configuration par défaut
VPS_HOST="${1:-groupe-10.glassworks-playground.fr}"
VPS_USER="${2:-root}"
DEPLOY_PATH="${3:-/var/www/myinvoice/myinvoice}"
BUILD_DIR="dist/myinvoice/browser"

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Déploiement de MyInvoice Frontend${NC}"
echo "=================================="
echo "VPS Host: $VPS_HOST"
echo "VPS User: $VPS_USER"
echo "Deploy Path: $DEPLOY_PATH"
echo "Build Dir: $BUILD_DIR"
echo ""

# Vérifier que le build existe
if [ ! -d "$BUILD_DIR" ]; then
    echo -e "${RED}❌ Erreur: Le répertoire de build '$BUILD_DIR' n'existe pas.${NC}"
    echo "Exécutez d'abord: npm run build"
    exit 1
fi

# Vérifier que index.html existe
if [ ! -f "$BUILD_DIR/index.html" ]; then
    echo -e "${RED}❌ Erreur: index.html introuvable dans '$BUILD_DIR'${NC}"
    exit 1
fi

echo -e "${YELLOW}📦 Copie des fichiers vers le VPS...${NC}"

# Copier les fichiers avec rsync (plus efficace que scp)
rsync -avz --delete \
    --exclude='.git' \
    --exclude='node_modules' \
    "$BUILD_DIR/" \
    "$VPS_USER@$VPS_HOST:$DEPLOY_PATH/"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Fichiers copiés avec succès!${NC}"
    
    # Optionnel: Recharger nginx (nécessite des permissions sudo)
    echo -e "${YELLOW}🔄 Rechargement de Nginx...${NC}"
    ssh "$VPS_USER@$VPS_HOST" "sudo systemctl reload nginx" || {
        echo -e "${YELLOW}⚠️  Impossible de recharger Nginx automatiquement.${NC}"
        echo "   Connectez-vous au VPS et exécutez: sudo systemctl reload nginx"
    }
    
    echo ""
    echo -e "${GREEN}✅ Déploiement terminé avec succès!${NC}"
    echo -e "🌐 Application disponible sur: https://app.groupe10.glassworks-playground.fr"
else
    echo -e "${RED}❌ Erreur lors de la copie des fichiers${NC}"
    exit 1
fi
