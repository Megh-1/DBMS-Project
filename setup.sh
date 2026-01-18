#!/bin/bash

# PS Portal Setup Script

echo "🚀 Setting up PS Portal..."

# Backend setup
echo "📦 Setting up backend..."
cd server
cp .env.example .env 2>/dev/null || true
[ ! -f .env ] && cp .env.example .env
echo "⚠️  Please edit server/.env with your MySQL credentials"

npm install
npx prisma migrate dev --name init
npx prisma db seed

echo "✅ Backend ready!"

# Frontend setup
echo "📦 Setting up frontend..."
cd ../client
npm install

echo "✅ Frontend ready!"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To run the application:"
echo "  Terminal 1: cd server && npm run dev"
echo "  Terminal 2: cd client && npm run dev"
echo ""
echo "Test credentials:"
echo "  Admin: admin@college.edu / admin123"
echo "  Faculty: faculty@college.edu / faculty123"
echo "  Student: student@college.edu / student123"
