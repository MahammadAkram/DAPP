import { ethers } from 'ethers';

// Contract ABI - Essential functions only (replace with full ABI after compilation)
export const CONTRACT_ABI = [
  "function registerParcel(address _to, string _parcelId, string _physicalAddress, string _coordinates, string _documentHash) returns (uint256)",
  "function transferParcel(address _to, uint256 _tokenId)",
  "function flagDispute(uint256 _tokenId)",
  "function resolveDispute(uint256 _tokenId)",
  "function getParcelDetails(uint256 _tokenId) view returns (tuple(uint256 tokenId, string parcelId, string physicalAddress, string coordinates, string documentHash, address currentOwner, uint256 registrationDate, bool underDispute))",
  "function getTransferHistory(uint256 _tokenId) view returns (tuple(address from, address to, uint256 timestamp, string remarks)[])",
  "function getTokenIdByParcelId(string _parcelId) view returns (uint256)",
  "function getParcelsByOwner(address _owner) view returns (uint256[])",
  "function getTotalParcels() view returns (uint256)",
  "function isRegistrar(address _address) view returns (bool)",
  "function addRegistrar(address _registrar)",
  "function removeRegistrar(address _registrar)",
  "event ParcelRegistered(uint256 indexed tokenId, string parcelId, address indexed owner, uint256 timestamp)",
  "event ParcelTransferred(uint256 indexed tokenId, address indexed from, address indexed to, uint256 timestamp)",
  "event DisputeFlagged(uint256 indexed tokenId, uint256 timestamp)",
  "event DisputeResolved(uint256 indexed tokenId, uint256 timestamp)"
];

export const getProvider = () => {
  if (window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  throw new Error('No Ethereum provider found. Please install MetaMask.');
};

export const getSigner = async () => {
  const provider = getProvider();
  return await provider.getSigner();
};

export const getContract = async (contractAddress) => {
  const signer = await getSigner();
  return new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
};

export const getContractReadOnly = (contractAddress) => {
  const provider = getProvider();
  return new ethers.Contract(contractAddress, CONTRACT_ABI, provider);
};

export const connectWallet = async () => {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed');
    }

    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts'
    });

    return accounts[0];
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
};

export const getCurrentAccount = async () => {
  try {
    const accounts = await window.ethereum.request({
      method: 'eth_accounts'
    });
    return accounts[0] || null;
  } catch (error) {
    console.error('Error getting current account:', error);
    return null;
  }
};

export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};

export const formatDate = (timestamp) => {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
};
