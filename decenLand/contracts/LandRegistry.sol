// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title LandRegistry
 * @dev Smart contract for decentralized land registration and property transfer
 * @notice This contract manages land parcels as NFTs with additional metadata
 */
contract LandRegistry is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    // Struct to store land parcel information
    struct LandParcel {
        uint256 tokenId;
        string parcelId;        // Unique survey/parcel identifier
        string physicalAddress;
        string coordinates;     // GIS coordinates as JSON string
        string documentHash;    // IPFS hash of legal documents
        address currentOwner;
        uint256 registrationDate;
        bool underDispute;
    }

    // Struct for transfer history
    struct TransferHistory {
        address from;
        address to;
        uint256 timestamp;
        string remarks;
    }

    // Mappings
    mapping(uint256 => LandParcel) public landParcels;
    mapping(string => uint256) public parcelIdToTokenId;
    mapping(address => bool) public registrars;
    mapping(uint256 => TransferHistory[]) public transferHistory;

    // Events
    event ParcelRegistered(
        uint256 indexed tokenId,
        string parcelId,
        address indexed owner,
        uint256 timestamp
    );

    event ParcelTransferred(
        uint256 indexed tokenId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );

    event DisputeFlagged(uint256 indexed tokenId, uint256 timestamp);
    event DisputeResolved(uint256 indexed tokenId, uint256 timestamp);
    event RegistrarAdded(address indexed registrar);
    event RegistrarRemoved(address indexed registrar);

    // Modifiers
    modifier onlyRegistrar() {
        require(registrars[msg.sender] || msg.sender == owner(), "Only registrar can perform this action");
        _;
    }

    modifier notUnderDispute(uint256 tokenId) {
        require(!landParcels[tokenId].underDispute, "Parcel is under dispute");
        _;
    }

    constructor() ERC721("LandRegistry", "LAND") {
        // Ownable constructor automatically sets owner = msg.sender (deployer)
        // Contract deployer is the first registrar
        registrars[msg.sender] = true;
        // start token IDs from 1 by leaving counter at 0 and incrementing before mint
    }

    /**
     * @dev Add a new registrar (admin only)
     * @param _registrar Address of the new registrar
     */
    function addRegistrar(address _registrar) external onlyOwner {
        require(_registrar != address(0), "Invalid address");
        require(!registrars[_registrar], "Already a registrar");
        registrars[_registrar] = true;
        emit RegistrarAdded(_registrar);
    }

    /**
     * @dev Remove a registrar (admin only)
     * @param _registrar Address of the registrar to remove
     */
    function removeRegistrar(address _registrar) external onlyOwner {
        require(registrars[_registrar], "Not a registrar");
        registrars[_registrar] = false;
        emit RegistrarRemoved(_registrar);
    }

    /**
     * @dev Register a new land parcel (registrar only)
     * @param _to Initial owner address
     * @param _parcelId Unique parcel identifier
     * @param _physicalAddress Physical address of the property
     * @param _coordinates GIS coordinates
     * @param _documentHash IPFS hash of legal documents
     */
    function registerParcel(
        address _to,
        string memory _parcelId,
        string memory _physicalAddress,
        string memory _coordinates,
        string memory _documentHash
    ) external onlyRegistrar returns (uint256) {
        require(_to != address(0), "Invalid owner address");
        require(bytes(_parcelId).length > 0, "Parcel ID required");
        require(parcelIdToTokenId[_parcelId] == 0, "Parcel ID already exists");

        _tokenIdCounter.increment();
        uint256 newTokenId = _tokenIdCounter.current();

        // Mint NFT to initial owner
        _safeMint(_to, newTokenId);

        // Store land parcel data
        landParcels[newTokenId] = LandParcel({
            tokenId: newTokenId,
            parcelId: _parcelId,
            physicalAddress: _physicalAddress,
            coordinates: _coordinates,
            documentHash: _documentHash,
            currentOwner: _to,
            registrationDate: block.timestamp,
            underDispute: false
        });

        parcelIdToTokenId[_parcelId] = newTokenId;

        // Record initial registration in history
        transferHistory[newTokenId].push(TransferHistory({
            from: address(0),
            to: _to,
            timestamp: block.timestamp,
            remarks: "Initial Registration"
        }));

        emit ParcelRegistered(newTokenId, _parcelId, _to, block.timestamp);

        return newTokenId;
    }

    /**
     * @dev Transfer land parcel to new owner
     * @param _to New owner address
     * @param _tokenId Token ID of the parcel
     */
    function transferParcel(
        address _to,
        uint256 _tokenId
    ) external notUnderDispute(_tokenId) {
        require(ownerOf(_tokenId) == msg.sender, "Not the owner");
        require(_to != address(0), "Invalid recipient address");

        address from = msg.sender;

        // Transfer NFT
        _transfer(from, _to, _tokenId);

        // Update parcel data
        landParcels[_tokenId].currentOwner = _to;

        // Record transfer in history
        transferHistory[_tokenId].push(TransferHistory({
            from: from,
            to: _to,
            timestamp: block.timestamp,
            remarks: "Property Transfer"
        }));

        emit ParcelTransferred(_tokenId, from, _to, block.timestamp);
    }

    /**
     * @dev Flag a parcel as under dispute (owner only)
     * @param _tokenId Token ID of the parcel
     */
    function flagDispute(uint256 _tokenId) external {
        require(ownerOf(_tokenId) == msg.sender, "Not the owner");
        require(!landParcels[_tokenId].underDispute, "Already under dispute");

        landParcels[_tokenId].underDispute = true;
        emit DisputeFlagged(_tokenId, block.timestamp);
    }

    /**
     * @dev Resolve dispute and allow transfers (registrar only)
     * @param _tokenId Token ID of the parcel
     */
    function resolveDispute(uint256 _tokenId) external onlyRegistrar {
        require(landParcels[_tokenId].underDispute, "Not under dispute");

        landParcels[_tokenId].underDispute = false;
        emit DisputeResolved(_tokenId, block.timestamp);
    }

    /**
     * @dev Get land parcel details
     * @param _tokenId Token ID of the parcel
     */
    function getParcelDetails(uint256 _tokenId) 
        external 
        view 
        returns (LandParcel memory) 
    {
        require(_tokenId <= _tokenIdCounter.current() && _tokenId > 0, "Invalid token ID");
        return landParcels[_tokenId];
    }

    /**
     * @dev Get transfer history of a parcel
     * @param _tokenId Token ID of the parcel
     */
    function getTransferHistory(uint256 _tokenId) 
        external 
        view 
        returns (TransferHistory[] memory) 
    {
        return transferHistory[_tokenId];
    }

    /**
     * @dev Get token ID by parcel ID
     * @param _parcelId Unique parcel identifier
     */
    function getTokenIdByParcelId(string memory _parcelId) 
        external 
        view 
        returns (uint256) 
    {
        return parcelIdToTokenId[_parcelId];
    }

    /**
     * @dev Get all parcels owned by an address
     * @param _owner Owner address
     */
    function getParcelsByOwner(address _owner) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256 balance = balanceOf(_owner);
        uint256[] memory ownedTokens = new uint256[](balance);
        uint256 counter = 0;

        for (uint256 i = 1; i <= _tokenIdCounter.current(); i++) {
            // If token doesn't exist ownerOf will revert — since tokens are minted sequentially and never burned in this contract,
            // calling ownerOf for token IDs <= current counter is safe. If you add burning later, adjust this.
            if (ownerOf(i) == _owner) {
                ownedTokens[counter] = i;
                counter++;
            }
        }

        return ownedTokens;
    }

    /**
     * @dev Get total number of registered parcels
     */
    function getTotalParcels() external view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Check if address is a registrar
     */
    function isRegistrar(address _address) external view returns (bool) {
        return registrars[_address];
    }

    // ----- Required overrides to satisfy compiler -----

    /**
     * @dev _burn is defined in both ERC721 and ERC721URIStorage, so override both.
     */
    function _burn(uint256 tokenId) internal virtual override(ERC721, ERC721URIStorage) {
        // ERC721URIStorage._burn will clear tokenURI storage; super will call both implementations in the correct order
        super._burn(tokenId);
    }

    /**
     * @dev tokenURI should come from ERC721URIStorage
     */
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return ERC721URIStorage.tokenURI(tokenId);
    }

    /**
     * @dev supportsInterface - include both ERC721 and ERC721URIStorage in override list
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
