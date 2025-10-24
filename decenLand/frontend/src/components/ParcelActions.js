import React, { useState } from 'react';
import { getContract } from '../utils/web3';

function TransferParcel({ contractAddress, account }) {
  const [tokenId, setTokenId] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    try {
      const contract = await getContract(contractAddress);
      
      setStatus('Initiating transfer...');
      const tx = await contract.transferParcel(recipientAddress, tokenId);
      
      setStatus('Waiting for confirmation...');
      await tx.wait();
      
      setStatus('✅ Property transferred successfully!');
      setTokenId('');
      setRecipientAddress('');

    } catch (error) {
      console.error('Transfer error:', error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🔄 Transfer Property</h2>
      <form onSubmit={handleTransfer} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Token ID:</label>
          <input
            type="number"
            value={tokenId}
            onChange={(e) => setTokenId(e.target.value)}
            required
            placeholder="Enter token ID"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Recipient Address:</label>
          <input
            type="text"
            value={recipientAddress}
            onChange={(e) => setRecipientAddress(e.target.value)}
            required
            placeholder="0x..."
            style={styles.input}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{...styles.button, opacity: loading ? 0.6 : 1}}
        >
          {loading ? 'Processing...' : 'Transfer Property'}
        </button>

        {status && (
          <div style={styles.status}>
            {status}
          </div>
        )}
      </form>
    </div>
  );
}

function DisputeManagement({ contractAddress, account, isRegistrar }) {
  const [tokenId, setTokenId] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleFlagDispute = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    try {
      const contract = await getContract(contractAddress);
      
      setStatus('Flagging dispute...');
      const tx = await contract.flagDispute(tokenId);
      
      setStatus('Waiting for confirmation...');
      await tx.wait();
      
      setStatus('✅ Property flagged as under dispute');
      setTokenId('');

    } catch (error) {
      console.error('Flag dispute error:', error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveDispute = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    try {
      const contract = await getContract(contractAddress);
      
      setStatus('Resolving dispute...');
      const tx = await contract.resolveDispute(tokenId);
      
      setStatus('Waiting for confirmation...');
      await tx.wait();
      
      setStatus('✅ Dispute resolved successfully');
      setTokenId('');

    } catch (error) {
      console.error('Resolve dispute error:', error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>⚠️ Dispute Management</h2>
      <form style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Token ID:</label>
          <input
            type="number"
            value={tokenId}
            onChange={(e) => setTokenId(e.target.value)}
            required
            placeholder="Enter token ID"
            style={styles.input}
          />
        </div>

        <div style={styles.buttonGroup}>
          <button 
            type="button"
            onClick={handleFlagDispute}
            disabled={loading}
            style={{...styles.button, backgroundColor: '#f44336'}}
          >
            Flag Dispute
          </button>

          {isRegistrar && (
            <button 
              type="button"
              onClick={handleResolveDispute}
              disabled={loading}
              style={{...styles.button, backgroundColor: '#4CAF50'}}
            >
              Resolve Dispute
            </button>
          )}
        </div>

        {status && (
          <div style={styles.status}>
            {status}
          </div>
        )}
      </form>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '24px'
  },
  title: {
    color: '#1a1a2e',
    marginTop: 0,
    marginBottom: '20px',
    fontSize: '22px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontWeight: '600',
    color: '#333',
    fontSize: '14px'
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    fontFamily: 'inherit'
  },
  button: {
    backgroundColor: '#0f3460',
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'background-color 0.3s'
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  status: {
    padding: '12px',
    borderRadius: '6px',
    backgroundColor: '#f0f0f0',
    fontSize: '14px'
  }
};

export { TransferParcel, DisputeManagement };
