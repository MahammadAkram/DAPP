import React, { useState } from 'react';
import { getContract } from '../utils/web3';
import { checkOverlap, storeParcel } from '../utils/api';

function RegisterParcel({ contractAddress }) {
  const [formData, setFormData] = useState({
    ownerAddress: '',
    parcelId: '',
    physicalAddress: '',
    coordinates: '',
    documentHash: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    try {
      // Parse coordinates
      let coordinates;
      try {
        coordinates = JSON.parse(formData.coordinates);
        if (!Array.isArray(coordinates) || coordinates.length < 3) {
          throw new Error('Coordinates must be an array of at least 3 points');
        }
      } catch (error) {
        throw new Error('Invalid coordinates format. Use JSON array format: [{"lat":10.5,"lon":20.3}, ...]');
      }

      // Step 1: Check overlap with backend
      setStatus('Checking for overlaps...');
      const overlapResult = await checkOverlap(coordinates, null);
      
      if (overlapResult.status !== 'ok') {
        throw new Error(overlapResult.message);
      }

      // Step 2: Register on blockchain
      setStatus('Registering parcel on blockchain...');
      const contract = await getContract(contractAddress);
      
      const tx = await contract.registerParcel(
        formData.ownerAddress,
        formData.parcelId,
        formData.physicalAddress,
        formData.coordinates,
        formData.documentHash
      );

      setStatus('Waiting for transaction confirmation...');
      const receipt = await tx.wait();

      // Extract tokenId from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed.name === 'ParcelRegistered';
        } catch {
          return false;
        }
      });

      let tokenId = 'N/A';
      if (event) {
        const parsed = contract.interface.parseLog(event);
        tokenId = parsed.args.tokenId.toString();
      }

      // Step 3: Store coordinates in backend
      setStatus('Storing parcel data in backend...');
      await storeParcel({
        parcelId: formData.parcelId,
        coordinates: coordinates,
        physicalAddress: formData.physicalAddress,
        tokenId: tokenId
      });

      setStatus(`✅ Parcel registered successfully! Token ID: ${tokenId}`);
      
      // Reset form
      setFormData({
        ownerAddress: '',
        parcelId: '',
        physicalAddress: '',
        coordinates: '',
        documentHash: ''
      });

    } catch (error) {
      console.error('Registration error:', error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📝 Register New Parcel</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Owner Address:</label>
          <input
            type="text"
            name="ownerAddress"
            value={formData.ownerAddress}
            onChange={handleChange}
            required
            placeholder="0x..."
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Parcel ID:</label>
          <input
            type="text"
            name="parcelId"
            value={formData.parcelId}
            onChange={handleChange}
            required
            placeholder="SURVEY-001"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Physical Address:</label>
          <input
            type="text"
            name="physicalAddress"
            value={formData.physicalAddress}
            onChange={handleChange}
            required
            placeholder="123 Main St, City, Country"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Coordinates (JSON):</label>
          <textarea
            name="coordinates"
            value={formData.coordinates}
            onChange={handleChange}
            required
            placeholder='[{"lat":10.5,"lon":20.3},{"lat":10.6,"lon":20.4},{"lat":10.5,"lon":20.5}]'
            style={styles.textarea}
            rows="4"
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Document Hash (IPFS):</label>
          <input
            type="text"
            name="documentHash"
            value={formData.documentHash}
            onChange={handleChange}
            placeholder="QmXxx... (optional)"
            style={styles.input}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{...styles.button, opacity: loading ? 0.6 : 1}}
        >
          {loading ? 'Processing...' : 'Register Parcel'}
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
  textarea: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    fontFamily: 'monospace',
    resize: 'vertical'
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
    transition: 'background-color 0.3s',
    marginTop: '8px'
  },
  status: {
    padding: '12px',
    borderRadius: '6px',
    backgroundColor: '#f0f0f0',
    fontSize: '14px',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
  }
};

export default RegisterParcel;
