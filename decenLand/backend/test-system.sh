#!/bin/bash

echo "🧪 Testing Role-Based Signup System"
echo "===================================="
echo ""

# Test 1: Check Backend is running
echo "Test 1: Checking backend..."
BACKEND_STATUS=$(curl -s http://localhost:3001/api/health | grep -o "ok" || echo "failed")
if [ "$BACKEND_STATUS" = "ok" ]; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not running"
    exit 1
fi

# Test 2: Check contract deployment
echo ""
echo "Test 2: Checking contract deployment..."
if [ -f "../deployments/latest.json" ]; then
    CONTRACT_ADDRESS=$(cat ../deployments/latest.json | grep -o '"contractAddress":[^,]*' | cut -d'"' -f4)
    echo "✅ Contract deployed at: $CONTRACT_ADDRESS"
else
    echo "❌ Contract not deployed"
    exit 1
fi

# Test 3: Check if Hardhat node is running
echo ""
echo "Test 3: Checking Hardhat node..."
if pgrep -f "hardhat node" > /dev/null; then
    echo "✅ Hardhat node is running"
else
    echo "❌ Hardhat node is not running"
    echo "   Run: npm run node"
    exit 1
fi

echo ""
echo "🎉 All tests passed!"
echo ""
echo "📋 Next Steps:"
echo "1. Go to http://localhost:3000/register"
echo "2. Fill in your details"
echo "3. Select 'Registrar' role"
echo "4. Sign up"
echo "5. Login and you'll see the 'Register' tab to register land!"
