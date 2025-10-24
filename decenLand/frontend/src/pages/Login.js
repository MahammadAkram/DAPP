import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { connectWallet } from '../utils/web3';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    walletAddress: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showWalletConnect, setShowWalletConnect] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleWalletConnect = async () => {
    try {
      setLoading(true);
      setError('');
      const address = await connectWallet();
      setFormData({
        walletAddress: address
      });
      setShowWalletConnect(false);
    } catch (err) {
      setError('Failed to connect wallet: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!formData.walletAddress) {
        throw new Error('Please connect your wallet first');
      }

      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
      console.log('🔍 Attempting login...');
      console.log('📍 Wallet Address:', formData.walletAddress);
      console.log('🌐 Backend URL:', backendUrl);

      const response = await fetch(`${backendUrl}/api/users/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ walletAddress: formData.walletAddress })
      });

      console.log('📥 Response Status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Login failed:', errorData);
        throw new Error(errorData.message || 'Login failed. Please sign up first.');
      }

      const data = await response.json();
      console.log('📦 Response Data:', data);

      // Verify we have token and user data
      if (!data.token) {
        throw new Error('No authentication token received from server');
      }

      if (!data.user) {
        throw new Error('No user data received from server');
      }

      // Store token and user info
      console.log('💾 Storing token and user data...');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      console.log('✅ Login successful! Redirecting to dashboard...');
      
      // Small delay to ensure state is saved
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 100);

    } catch (err) {
      console.error('❌ Login error:', err);
      setError(err.message || 'An error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.authBox}>
        <div style={styles.header}>
          <h1 style={styles.title}>🏠 Land Registry DApp</h1>
          <p style={styles.subtitle}>Secure Blockchain-Based Land Management</p>
        </div>

        <h2 style={styles.formTitle}>Login</h2>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Wallet Address</label>
            <div style={styles.walletInputContainer}>
              <input
                type="text"
                name="walletAddress"
                value={formData.walletAddress}
                onChange={handleInputChange}
                style={styles.walletInput}
                placeholder="Paste wallet address or connect"
                readOnly
              />
              <button
                type="button"
                onClick={handleWalletConnect}
                style={styles.connectButton}
                disabled={loading}
              >
                {formData.walletAddress ? '✓ Connected' : 'Connect Wallet'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            style={styles.submitButton}
            disabled={loading || !formData.walletAddress}
          >
            {loading ? 'Connecting...' : 'Login with MetaMask'}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={{ color: '#888', fontSize: '13px' }}>
            🔒 Connect your MetaMask wallet to access the platform
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px'
  },
  authBox: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
    padding: '40px',
    maxWidth: '500px',
    width: '100%'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    margin: '0 0 10px 0'
  },
  subtitle: {
    color: '#666',
    fontSize: '14px',
    margin: 0
  },
  formTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '20px',
    textAlign: 'center'
  },
  error: {
    background: '#fee',
    color: '#c33',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
    border: '1px solid #fcc'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#333'
  },
  walletInputContainer: {
    display: 'flex',
    gap: '10px'
  },
  walletInput: {
    flex: 1,
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'white'
  },
  connectButton: {
    padding: '12px 20px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'background-color 0.2s'
  },
  submitButton: {
    padding: '14px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'background-color 0.2s'
  },
  footer: {
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '14px',
    color: '#666'
  },
  link: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600'
  }
};

export default Login;
