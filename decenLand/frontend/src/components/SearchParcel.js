import React, { useState } from 'react';
import { getContractReadOnly } from '../utils/web3';
import { formatAddress, formatDate } from '../utils/web3';

function SearchParcel({ contractAddress }) {
  const [searchType, setSearchType] = useState('tokenId');
  const [searchQuery, setSearchQuery] = useState('');
  const [parcelData, setParcelData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setParcelData(null);
    setHistory([]);

    try {
      const contract = getContractReadOnly(contractAddress);
      let tokenId;

      if (searchType === 'tokenId') {
        tokenId = searchQuery;
      } else if (searchType === 'parcelId') {
        tokenId = await contract.getTokenIdByParcelId(searchQuery);
        if (tokenId.toString() === '0') {
          throw new Error('Parcel ID not found');
        }
      } else if (searchType === 'owner') {
        const parcels = await contract.getParcelsByOwner(searchQuery);
        if (parcels.length === 0) {
          throw new Error('No parcels found for this owner');
        }
        tokenId = parcels[0]; // Show first parcel
      }

      // Get parcel details
      const details = await contract.getParcelDetails(tokenId);
      const transferHistory = await contract.getTransferHistory(tokenId);

      setParcelData({
        tokenId: details.tokenId.toString(),
        parcelId: details.parcelId,
        physicalAddress: details.physicalAddress,
        coordinates: details.coordinates,
        documentHash: details.documentHash,
        currentOwner: details.currentOwner,
        registrationDate: details.registrationDate.toString(),
        underDispute: details.underDispute
      });

      setHistory(transferHistory.map(h => ({
        from: h.from,
        to: h.to,
        timestamp: h.timestamp.toString(),
        remarks: h.remarks
      })));

    } catch (err) {
      console.error('Search error:', err);
      setError(err.message || 'Failed to search parcel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🔍 Search & Verify Parcel</h2>
      
      <form onSubmit={handleSearch} style={styles.form}>
        <div style={styles.searchRow}>
          <select 
            value={searchType} 
            onChange={(e) => setSearchType(e.target.value)}
            style={styles.select}
          >
            <option value="tokenId">Token ID</option>
            <option value="parcelId">Parcel ID</option>
            <option value="owner">Owner Address</option>
          </select>
          
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Enter ${searchType}...`}
            required
            style={styles.input}
          />
          
          <button 
            type="submit" 
            disabled={loading}
            style={styles.button}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {error && (
        <div style={styles.error}>
          ❌ {error}
        </div>
      )}

      {parcelData && (
        <div style={styles.results}>
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Parcel Details</h3>
            <div style={styles.detailsGrid}>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Token ID:</span>
                <span style={styles.detailValue}>{parcelData.tokenId}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Parcel ID:</span>
                <span style={styles.detailValue}>{parcelData.parcelId}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Physical Address:</span>
                <span style={styles.detailValue}>{parcelData.physicalAddress}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Current Owner:</span>
                <span style={styles.detailValue}>{formatAddress(parcelData.currentOwner)}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Registration Date:</span>
                <span style={styles.detailValue}>{formatDate(parcelData.registrationDate)}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Status:</span>
                <span style={{...styles.detailValue, color: parcelData.underDispute ? '#f44336' : '#4CAF50'}}>
                  {parcelData.underDispute ? '⚠️ Under Dispute' : '✅ Clear'}
                </span>
              </div>
              {parcelData.documentHash && (
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Document Hash:</span>
                  <span style={styles.detailValue}>{parcelData.documentHash}</span>
                </div>
              )}
            </div>
          </div>

          {history.length > 0 && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Transfer History</h3>
              <div style={styles.historyList}>
                {history.map((item, index) => (
                  <div key={index} style={styles.historyItem}>
                    <div style={styles.historyIcon}>{index + 1}</div>
                    <div style={styles.historyContent}>
                      <div style={styles.historyRemarks}>{item.remarks}</div>
                      <div style={styles.historyDetails}>
                        {item.from === '0x0000000000000000000000000000000000000000' ? (
                          <span>Initial registration to {formatAddress(item.to)}</span>
                        ) : (
                          <span>From {formatAddress(item.from)} → To {formatAddress(item.to)}</span>
                        )}
                      </div>
                      <div style={styles.historyDate}>{formatDate(item.timestamp)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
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
    marginBottom: '24px'
  },
  searchRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  select: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    minWidth: '150px',
    fontFamily: 'inherit'
  },
  input: {
    flex: 1,
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    minWidth: '200px',
    fontFamily: 'inherit'
  },
  button: {
    backgroundColor: '#0f3460',
    color: '#fff',
    border: 'none',
    padding: '10px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  },
  error: {
    padding: '12px',
    borderRadius: '6px',
    backgroundColor: '#ffebee',
    color: '#c62828',
    fontSize: '14px'
  },
  results: {
    marginTop: '24px'
  },
  section: {
    marginBottom: '24px'
  },
  sectionTitle: {
    fontSize: '18px',
    color: '#1a1a2e',
    marginBottom: '16px'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '12px'
  },
  detailItem: {
    padding: '12px',
    backgroundColor: '#f5f5f5',
    borderRadius: '6px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  detailLabel: {
    fontSize: '12px',
    color: '#666',
    fontWeight: '600',
    textTransform: 'uppercase'
  },
  detailValue: {
    fontSize: '14px',
    color: '#333',
    wordBreak: 'break-all'
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  historyItem: {
    display: 'flex',
    gap: '16px',
    padding: '16px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    borderLeft: '4px solid #0f3460'
  },
  historyIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#0f3460',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '14px',
    flexShrink: 0
  },
  historyContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  historyRemarks: {
    fontWeight: '600',
    fontSize: '15px',
    color: '#1a1a2e'
  },
  historyDetails: {
    fontSize: '13px',
    color: '#666'
  },
  historyDate: {
    fontSize: '12px',
    color: '#999'
  }
};

export default SearchParcel;
