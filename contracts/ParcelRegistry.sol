// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract ParcelRegistry {
    struct Parcel {
        uint256 parcelID;
        string coordinates;
        uint256 area;
        string district;
        bytes32 deedHash;
        address owner;
        uint256 timestamp;
    }

    uint256 public parcelCounter;
    mapping(uint256 => Parcel) public parcels;

    event ParcelRegistered(uint256 parcelID, address owner, uint256 timestamp);

    function registerParcel(
        string memory coordinates,
        uint256 area,
        string memory district,
        bytes32 deedHash,
        address owner
    ) public {
        parcelCounter++;
        parcels[parcelCounter] = Parcel(
            parcelCounter,
            coordinates,
            area,
            district,
            deedHash,
            owner,
            block.timestamp
        );
        emit ParcelRegistered(parcelCounter, owner, block.timestamp);
    }
}