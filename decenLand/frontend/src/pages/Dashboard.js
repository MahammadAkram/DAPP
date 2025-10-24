import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WalletConnect from '../components/WalletConnect';
import RegisterParcel from '../components/RegisterParcel';
import SearchParcel from '../components/SearchParcel';
import { TransferParcel, DisputeManagement } from '../components/ParcelActions';
import { getCurrentAccount, getContractReadOnly } from '../utils/web3';
import { healthCheck } from '../utils/api';
import '../App.css';

const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '';

function Dashboard() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [user, setUser] = useState(null);
  const [isRegistrar, setIsRegistrar] = useState(false);
  const [activeTab, setActiveTab] = useState('search');
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    // Check backend status
    healthCheck()
      .then(result => {
        setBackendStatus(result.status === 'ok' ? 'connected' : 'disconnected');
      })
      .catch(() => {
        setBackendStatus('disconnected');
      });

    // Load user from localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        console.log('👤 Loaded user from localStorage:', userData);
        console.log('🏷️ User role:', userData.role);
        setUser(userData);
        setAccount(userData.walletAddress);
        
        // If user role is registrar in database, set it immediately as fallback
        if (userData.role === 'registrar') {
          console.log('✅ User has registrar role in database, enabling Register tab');
          setIsRegistrar(true);
        }
        
        // Also check blockchain status (will override if different)
        checkRegistrarStatus(userData.walletAddress);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        handleLogout();
      }
    } else {
      handleLogout();
    }

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          const newAccount = accounts[0];
          // Check if the new account matches the logged-in user
          if (user && user.walletAddress.toLowerCase() !== newAccount.toLowerCase()) {
            alert('Wallet address changed. Please login again.');
            handleLogout();
          }
        } else {
          handleLogout();
        }
      });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const checkRegistrarStatus = async (address) => {
    console.log('🔍 ============ CHECKING REGISTRAR STATUS ============');
    console.log('📋 Contract Address:', CONTRACT_ADDRESS);
    console.log('👤 User Address:', address);
    console.log('🏷️ User role from state:', user?.role);
    
    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === 'YOUR_CONTRACT_ADDRESS_HERE') {
      console.log('❌ Contract not configured!');
      // Don't set to false, keep the database role
      return;
    }

    try {
      console.log('🔗 Connecting to contract...');
      const contract = getContractReadOnly(CONTRACT_ADDRESS);
      console.log('✅ Contract connected');
      
      console.log('🔍 Checking if user is registrar...');
      const registrar = await contract.isRegistrar(address);
      console.log('📊 Registrar status from blockchain:', registrar);
      
      // Use blockchain status OR database role (whichever is true)
      const finalStatus = registrar || user?.role === 'registrar';
      console.log('✅ Final registrar status (blockchain OR database):', finalStatus);
      
      setIsRegistrar(finalStatus);
      console.log('🔍 ============ CHECK COMPLETE ============');
    } catch (error) {
      console.error('❌ Error checking blockchain registrar status:', error);
      console.log('⚠️ Keeping database role as fallback');
      // On error, keep the database role (don't set to false)
      if (user?.role === 'registrar') {
        setIsRegistrar(true);
        console.log('✅ Using database role: registrar = true');
      }
    }
  };

  const renderTabContent = () => {
    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === 'YOUR_CONTRACT_ADDRESS_HERE') {
      return (
        <div style={styles.warning}>
          <h2>⚠️ Contract Not Configured</h2>
          <p>Please deploy the smart contract and update the CONTRACT_ADDRESS in your .env file.</p>
          <p>Steps:</p>
          <ol style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
            <li>Run: <code>npm install</code></li>
            <li>Run: <code>npm run node</code> (in a separate terminal)</li>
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
          <div style={styles.tabsContainer}>
            <button
              style={activeTab === 'search' ? styles.tabActive : styles.tab}
              onClick={() => setActiveTab('search')}
            >
              🔍 Search
            </button>
            {(() => {
              console.log('🎨 ========== TAB RENDERING ==========');
              console.log('🎨 isRegistrar state:', isRegistrar);
              console.log('🎨 User object:', user);
              console.log('🎨 User role:', user?.role);
              console.log('🎨 Should show Register tab:', isRegistrar);
              console.log('🎨 =====================================');
              
              if (isRegistrar) {
                return (
                  <button
                    style={activeTab === 'register' ? styles.tabActive : styles.tab}
                    onClick={() => setActiveTab('register')}
                  >
                    📝 Register
                  </button>
                );
              }
              return null;
            })()}
            <button
              style={activeTab === 'transfer' ? styles.tabActive : styles.tab}
              onClick={() => setActiveTab('transfer')}
            >
              🔄 Transfer
            </button>
            <button
              style={activeTab === 'dispute' ? styles.tabActive : styles.tab}
              onClick={() => setActiveTab('dispute')}
            >
              ⚠️ Disputes
            </button>
          </div>
        )}

        <div style={styles.content}>
          {renderTabContent()}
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
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '10px'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },
  userName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#333'
  },
  logoutButton: {
    padding: '10px 20px',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  statusBar: {
    display: 'flex',
    gap: '20px',
    padding: '15px',
    background: '#f5f5f5',
    borderRadius: '8px',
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
    fontWeight: '600',
    color: '#666'
  },
  statusValue: {
    fontSize: '14px',
    fontWeight: '500'
  },
  tabsContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    borderBottom: '2px solid #e0e0e0',
    paddingBottom: '0',
    flexWrap: 'wrap'
  },
  tab: {
    padding: '12px 24px',
    backgroundColor: 'transparent',
    color: '#666',
    border: 'none',
    borderBottom: '3px solid transparent',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  tabActive: {
    padding: '12px 24px',
    backgroundColor: 'transparent',
    color: '#667eea',
    border: 'none',
    borderBottom: '3px solid #667eea',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  content: {
    marginTop: '20px'
  },
  warning: {
    textAlign: 'center',
    padding: '40px',
    background: '#fff3cd',
    borderRadius: '8px',
    border: '1px solid #ffc107'
  },
  welcome: {
    textAlign: 'center',
    padding: '40px'
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginTop: '40px'
  },
  feature: {
    padding: '30px',
    background: '#f5f5f5',
    borderRadius: '12px',
    transition: 'transform 0.2s'
  },
  featureIcon: {
    fontSize: '48px',
    marginBottom: '15px'
  },
  noAccess: {
    textAlign: 'center',
    padding: '40px',
    background: '#fee',
    borderRadius: '8px',
    border: '1px solid #fcc'
  }
};

export default Dashboard;
