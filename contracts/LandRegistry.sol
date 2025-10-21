// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract LandRegistry {
    struct Land {
        uint256 id;
        string owner;
        string location;
        uint256 area;
        bool isForSale;
    }

    mapping(uint256 => Land) public lands;
    uint256 public landCount;

    event LandRegistered(uint256 id, string owner, string location, uint256 area);
    event OwnershipTransferred(uint256 id, string newOwner);

    function registerLand(string memory _owner, string memory _location, uint256 _area) public {
        landCount++;
        lands[landCount] = Land(landCount, _owner, _location, _area, false);
        emit LandRegistered(landCount, _owner, _location, _area);
    }

    function transferOwnership(uint256 _id, string memory _newOwner) public {
        require(lands[_id].id != 0, "Land not found");
        lands[_id].owner = _newOwner;
        emit OwnershipTransferred(_id, _newOwner);
    }
}