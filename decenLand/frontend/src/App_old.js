import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
            <li>Run: <code>npm run deploy:local</code></li>
            <li>Copy the contract address from deployment output</li>
            <li>Create <code>frontend/.env</code> file with: <br/>
              <code>REACT_APP_CONTRACT_ADDRESS=&lt;your_contract_address&gt;</code></li>
            <li>Restart the frontend</li>
          </ol>
        </div>
      );
    }

    if (!account) {
      return (
        <div style={styles.welcome}>
          <h2>Welcome to Land Registry DApp</h2>
          <p>Connect your wallet to get started</p>
          <div style={styles.features}>
            <div style={styles.feature}>
              <div style={styles.featureIcon}>🏠</div>
              <h3>Register Land</h3>
              <p>Digitize and register land parcels on blockchain</p>
            </div>
            <div style={styles.feature}>
              <div style={styles.featureIcon}>🔍</div>
              <h3>Verify Ownership</h3>
              <p>Publicly verify land ownership and history</p>
            </div>
            <div style={styles.feature}>
              <div style={styles.featureIcon}>🔄</div>
              <h3>Transfer Property</h3>
              <p>Securely transfer land ownership</p>
            </div>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'search':
        return <SearchParcel contractAddress={CONTRACT_ADDRESS} />;
      case 'register':
        return isRegistrar ? (
          <RegisterParcel contractAddress={CONTRACT_ADDRESS} />
        ) : (
          <div style={styles.noAccess}>
            <h3>⚠️ Access Denied</h3>
            <p>Only registrars can register new parcels.</p>
          </div>
        );
      case 'transfer':
        return <TransferParcel contractAddress={CONTRACT_ADDRESS} account={account} />;
      case 'dispute':
        return <DisputeManagement contractAddress={CONTRACT_ADDRESS} account={account} isRegistrar={isRegistrar} />;
      default:
        return null;
    }
  };

  // Show authentication screen if not logged in
  if (!isAuthenticated) {
    return <Auth setAccount={setAccount} onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="App">
      <div style={styles.container}>
        <div style={styles.headerBar}>
          <WalletConnect 
            account={account} 
            setAccount={setAccount} 
            isRegistrar={isRegistrar}
          />
          <div style={styles.userInfo}>
            <span style={styles.userName}>👤 {user?.name}</span>
            <button onClick={handleLogout} style={styles.logoutButton}>
              Logout
            </button>
          </div>
        </div>

        <div style={styles.statusBar}>
          <div style={styles.statusItem}>
            <span style={styles.statusLabel}>Backend:</span>
            <span style={{
              ...styles.statusValue,
              color: backendStatus === 'connected' ? '#4CAF50' : '#f44336'
            }}>
              {backendStatus === 'connected' ? '🟢 Connected' : '🔴 Disconnected'}
            </span>
          </div>
          {CONTRACT_ADDRESS && CONTRACT_ADDRESS !== 'YOUR_CONTRACT_ADDRESS_HERE' && (
            <div style={styles.statusItem}>
              <span style={styles.statusLabel}>Contract:</span>
              <span style={styles.statusValue}>
                {CONTRACT_ADDRESS.substring(0, 10)}...{CONTRACT_ADDRESS.substring(CONTRACT_ADDRESS.length - 8)}
              </span>
            </div>
          )}
        </div>

        {account && CONTRACT_ADDRESS && CONTRACT_ADDRESS !== 'YOUR_CONTRACT_ADDRESS_HERE' && (
          <div style={styles.tabs}>
            <button 
              onClick={() => setActiveTab('search')}
              style={{...styles.tab, ...(activeTab === 'search' ? styles.activeTab : {})}}
            >
              🔍 Search
            </button>
            {isRegistrar && (
              <button 
                onClick={() => setActiveTab('register')}
                style={{...styles.tab, ...(activeTab === 'register' ? styles.activeTab : {})}}
              >
                📝 Register
              </button>
            )}
            <button 
              onClick={() => setActiveTab('transfer')}
              style={{...styles.tab, ...(activeTab === 'transfer' ? styles.activeTab : {})}}
            >
              🔄 Transfer
            </button>
            <button 
              onClick={() => setActiveTab('dispute')}
              style={{...styles.tab, ...(activeTab === 'dispute' ? styles.activeTab : {})}}
            >
              ⚠️ Dispute
            </button>
          </div>
        )}

        <div style={styles.content}>
          {renderTabContent()}
        </div>

        <div style={styles.footer}>
          <p>Decentralized Land Registry © 2024</p>
          <p style={{ fontSize: '12px', marginTop: '8px' }}>
            Powered by Blockchain Technology
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px'
  },
  headerBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '20px'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 16px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px'
  },
  userName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#333'
  },
  logoutButton: {
    padding: '8px 16px',
    backgroundColor: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.3s'
  },
  statusBar: {
    display: 'flex',
    gap: '24px',
    padding: '12px 20px',
    backgroundColor: '#f5f5f5',
    borderRadius: '6px',
    marginBottom: '20px',
    flexWrap: 'wrap'
  },
  statusItem: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  statusLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '600'
  },
  statusValue: {
    fontSize: '14px',
    fontWeight: '500'
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    flexWrap: 'wrap'
  },
  tab: {
    padding: '12px 24px',
    border: 'none',
    backgroundColor: '#f5f5f5',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s',
    color: '#666'
  },
  activeTab: {
    backgroundColor: '#0f3460',
    color: '#fff'
  },
  content: {
    minHeight: '400px'
  },
  welcome: {
    textAlign: 'center',
    padding: '40px 20px'
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
    marginTop: '40px'
  },
  feature: {
    padding: '24px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  featureIcon: {
    fontSize: '48px',
    marginBottom: '16px'
  },
  noAccess: {
    textAlign: 'center',
    padding: '40px 20px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  warning: {
    textAlign: 'center',
    padding: '40px 20px',
    backgroundColor: '#fff3cd',
    borderRadius: '8px',
    border: '1px solid #ffc107'
  },
  footer: {
    textAlign: 'center',
    marginTop: '40px',
    padding: '20px',
    borderTop: '1px solid #ddd',
    color: '#666'
  }
};

export default App;
