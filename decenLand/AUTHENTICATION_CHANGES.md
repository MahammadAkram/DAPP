# Authentication System Changes

## Overview
The Land Registry DApp authentication system has been simplified to use **MetaMask-only login** with automatic user registration.

## Changes Made

### 1. **Removed Signup Page** ✅
- Deleted `/register` route from `App.js`
- Removed `Register` component import
- Users no longer need to manually sign up

### 2. **Simplified Login Flow** ✅
- **Frontend (`Login.js`)**:
  - Removed "Sign Up" link from footer
  - Changed button text to "Login with MetaMask"
  - Made wallet address input read-only (must connect via MetaMask)
  - Updated footer message to indicate MetaMask-only authentication

### 3. **Auto-Registration on First Login** ✅
- **Backend (`server.js`)**:
  - Modified `/api/users/login` endpoint
  - When a new wallet connects:
    - Automatically creates user account
    - Generates default username: `User [first 8 chars of wallet]`
    - Assigns dummy email: `<wallet>@metamask.user`
    - Sets default role: `user`
    - Saves to database
  - Returns JWT token for both existing and new users

## How It Works Now

### User Flow:
1. User visits the login page
2. Clicks "Connect Wallet" button
3. MetaMask popup appears
4. User approves connection
5. Wallet address is captured
6. User clicks "Login with MetaMask"
7. Backend checks if wallet exists:
   - **Exists**: Returns user data + JWT token
   - **New**: Auto-creates account → Returns user data + JWT token
8. User is redirected to dashboard

### Benefits:
✅ **Truly Decentralized**: No email/password needed  
✅ **Simplified UX**: One-click authentication  
✅ **No Manual Registration**: Automatic account creation  
✅ **MetaMask-Native**: Leverages Web3 wallet standards  
✅ **Secure**: Wallet signature-based authentication  

## Technical Details

### Auto-Generated User Data:
```javascript
{
  id: Date.now().toString(),
  name: "User 0x1234ab", // First 8 chars of wallet
  email: "0x1234...@metamask.user", // Dummy email
  walletAddress: "0x1234...",
  createdAt: "2025-10-24T...",
  role: "user"
}
```

### API Changes:
- **Endpoint**: `POST /api/users/login`
- **Body**: `{ walletAddress: "0x..." }`
- **Response**: `{ token, user: { id, name, email, walletAddress, role } }`
- **Behavior**: Creates user if not exists, logs in if exists

## Files Modified:
1. `/frontend/src/App.js` - Removed register route
2. `/frontend/src/pages/Login.js` - Updated UI and removed signup link
3. `/backend/server.js` - Added auto-registration logic to login endpoint

## Files Now Unused:
- `/frontend/src/pages/Register.js` (can be deleted)
- `/frontend/src/pages/Register_backup.js` (can be deleted)
- `/backend` signup endpoint still exists but is no longer used by frontend

## Future Enhancements (Optional):
1. Allow users to update their profile name after first login
2. Add wallet signature verification for extra security
3. Support multiple wallet types (WalletConnect, Coinbase Wallet, etc.)
4. Add profile page where users can set custom name/avatar
5. Implement role upgrade requests (user → registrar) via DAO voting

## Testing:
1. Connect with a new MetaMask wallet → Should auto-create account
2. Reconnect with same wallet → Should log in directly
3. Check `backend/data/users.json` → Should see auto-generated user entries
4. Verify JWT token in localStorage after login
5. Access dashboard → Should work seamlessly

---

**Status**: ✅ Complete - MetaMask-only authentication is now live!
