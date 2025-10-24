import React, { useState } from 'react';
import { connectWallet, formatAddress } from '../utils/web3';

function WalletConnect({ account, setAccount, isRegistrar }) {
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    try {
      setConnecting(true);
      const address = await connectWallet();
      setAccount(address);
    } catch (error) {
      alert('Failed to connect wallet: ' + error.message);
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🏠 Land Registry DApp</h1>
        <div style={styles.walletSection}>
          {account ? (
            <div style={styles.accountInfo}>
              <span style={styles.accountAddress}>
                {formatAddress(account)}
              </span>
              {isRegistrar && (
                <span style={styles.badge}>Registrar</span>
              )}
            </div>
          ) : (
            <button 
              onClick={handleConnect} 
              disabled={connecting}
              style={styles.connectButton}
            >
              {connecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#1a1a2e',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  title: {
    color: '#fff',
    margin: 0,
    fontSize: '28px'
  },
  walletSection: {
    display: 'flex',
    alignItems: 'center'
  },
  accountInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  accountAddress: {
    backgroundColor: '#16213e',
    color: '#fff',
    padding: '10px 20px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '500'
  },
  badge: {
    backgroundColor: '#4CAF50',
    color: '#fff',
    padding: '5px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  connectButton: {
    backgroundColor: '#0f3460',
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background-color 0.3s'
  }
};

export default WalletConnect;
