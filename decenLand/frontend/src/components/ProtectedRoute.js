import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  console.log('🛡️ ProtectedRoute: Checking authentication...');
  console.log('   Token exists:', !!token);
  console.log('   User exists:', !!user);

  // If no token or user, redirect to login
  if (!token || !user) {
    console.log('❌ No token or user found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Verify token is valid by checking expiration
  try {
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.log('❌ Invalid token format, redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }

    const payload = JSON.parse(atob(tokenParts[1]));
    const now = Date.now() / 1000;

    console.log('   Token expires at:', new Date(payload.exp * 1000));
    console.log('   Current time:', new Date());

    if (payload.exp && payload.exp < now) {
      // Token expired
      console.log('❌ Token expired, redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }

    console.log('✅ Authentication valid, rendering protected content');
  } catch (error) {
    console.error('❌ Error validating token:', error);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
