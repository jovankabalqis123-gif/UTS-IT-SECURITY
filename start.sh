#!/bin/bash

echo "╔════════════════════════════════════════════════════════════╗"
echo "║          TTD-7C Digital Signature System - Start           ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js tidak ditemukan!"
    echo "   Download dari: https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js detected:"
node --version
echo ""

# Check if keys exist
if [ ! -f "private_key.pem" ]; then
    echo "⚠️  Private keys belum di-generate!"
    echo ""
    echo "Pilih opsi:"
    echo "1. Generate keys dengan Setup Wizard"
    echo "2. Exit"
    echo ""
    read -p "Pilihan (1/2): " choice
    
    if [ "$choice" = "1" ]; then
        node setup-wizard.js
    else
        echo "Setup dibatalkan."
        exit 1
    fi
fi

echo ""
echo "🚀 Starting TTD-7C Server..."
echo ""
echo "Main UI: http://localhost:3000"
echo "Position Tool: http://localhost:3000/position-tool"
echo ""
echo "Press Ctrl+C to stop server"
echo ""

node server.js
