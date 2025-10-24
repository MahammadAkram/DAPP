import React, { useState } from 'react';
import { connectWallet } from '../utils/web3';

function Auth({ setAccount, onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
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
        ...formData,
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

      if (isLogin) {
        // Login logic - verify wallet address exists in backend
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/users/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walletAddress: formData.walletAddress })
        });

        const data = await response.json();

        if (response.ok) {
          // Store user info in localStorage
          localStorage.setItem('user', JSON.stringify(data.user));
          setAccount(formData.walletAddress);
          onLoginSuccess(data.user);
        } else {
          throw new Error(data.message || 'Login failed. Please sign up first.');
        }
      } else {
        // Signup logic
        if (!formData.name || !formData.email) {
          throw new Error('Please fill in all fields');
        }

        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/users/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
          // Store user info in localStorage
          localStorage.setItem('user', JSON.stringify(data.user));
          setAccount(formData.walletAddress);
          onLoginSuccess(data.user);
        } else {
          throw new Error(data.message || 'Signup failed');
        }
      }
    } catch (err) {
      setError(err.message);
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

        <div style={styles.tabs}>
          <button
            style={isLogin ? styles.tabActive : styles.tab}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button
            style={!isLogin ? styles.tabActive : styles.tab}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  style={styles.input}
                  placeholder="Enter your full name"
                  required={!isLogin}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  style={styles.input}
                  placeholder="Enter your email"
                  required={!isLogin}
                />
              </div>
            </>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Wallet Address</label>
            <div style={styles.walletInputGroup}>
              <input
                type="text"
                name="walletAddress"
                value={formData.walletAddress}
                readOnly
                style={styles.input}
                placeholder="Connect your wallet"
                required
              />
              <button
                type="button"
                onClick={() => setShowWalletConnect(true)}
                style={styles.walletButton}
                disabled={loading}
              >
                {formData.walletAddress ? '✓ Connected' : 'Connect Wallet'}
              </button>
            </div>
          </div>

          {error && (
            <div style={styles.error}>
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            style={styles.submitButton}
            disabled={loading || !formData.walletAddress}
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
          </button>
        </form>

        <div style={styles.features}>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>🔒</span>
            <span style={styles.featureText}>Secure & Transparent</span>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>⛓️</span>
            <span style={styles.featureText}>Blockchain Verified</span>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>📜</span>
            <span style={styles.featureText}>Immutable Records</span>
          </div>
        </div>
      </div>

      {/* Wallet Connect Modal */}
      {showWalletConnect && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Connect Your Wallet</h3>
            <p style={styles.modalText}>
              Please make sure you have MetaMask installed and connected to the correct network.
            </p>
            <div style={styles.modalButtons}>
              <button
                onClick={handleWalletConnect}
                style={styles.modalButtonPrimary}
                disabled={loading}
              >
                {loading ? 'Connecting...' : 'Connect MetaMask'}
              </button>
              <button
                onClick={() => setShowWalletConnect(false)}
                style={styles.modalButtonSecondary}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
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
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    maxWidth: '480px',
    width: '100%',
    padding: '40px'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  title: {
    color: '#333',
    fontSize: '32px',
    margin: '0 0 10px 0'
  },
  subtitle: {
    color: '#666',
    fontSize: '14px',
    margin: 0
  },
  tabs: {
    display: 'flex',
    gap: '10px',
    marginBottom: '30px',
    borderBottom: '2px solid #eee'
  },
  tab: {
    flex: 1,
    padding: '12px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500',
    color: '#666',
    transition: 'all 0.3s'
  },
  tabActive: {
    flex: 1,
    padding: '12px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600',
    color: '#667eea',
    borderBottom: '3px solid #667eea',
    transition: 'all 0.3s'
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
  input: {
    padding: '12px 16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border 0.3s',
    outline: 'none'
  },
  walletInputGroup: {
    display: 'flex',
    gap: '10px'
  },
  walletButton: {
    padding: '12px 20px',
    background: '#667eea',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'background 0.3s'
  },
  submitButton: {
    padding: '14px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'transform 0.2s'
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '14px',
    textAlign: 'center'
  },
  features: {
    display: 'flex',
    justifyContent: 'space-around',
    marginTop: '30px',
    paddingTop: '30px',
    borderTop: '1px solid #eee'
  },
  feature: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px'
  },
  featureIcon: {
    fontSize: '24px'
  },
  featureText: {
    fontSize: '12px',
    color: '#666',
    textAlign: 'center'
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '30px',
    maxWidth: '400px',
    width: '90%'
  },
  modalTitle: {
    margin: '0 0 15px 0',
    color: '#333',
    fontSize: '22px'
  },
  modalText: {
    margin: '0 0 25px 0',
    color: '#666',
    fontSize: '14px',
    lineHeight: '1.6'
  },
  modalButtons: {
    display: 'flex',
    gap: '10px'
  },
  modalButtonPrimary: {
    flex: 1,
    padding: '12px',
    background: '#667eea',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  modalButtonSecondary: {
    flex: 1,
    padding: '12px',
    background: '#eee',
    color: '#333',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  }
};

export default Auth;
