// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/access/Ownable.sol";


contract UserManagement is AccessControl {
    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");
    bytes32 public constant SURVEYOR_ROLE = keccak256("SURVEYOR_ROLE");
    bytes32 public constant BANK_ROLE = keccak256("BANK_ROLE");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR_ROLE");

    struct UserProfile {
        address wallet;
        string name;
        string role;
    }

    mapping(address => UserProfile) public userProfiles;

    event UserRegistered(address indexed wallet, string name, string role);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    function registerUser(address wallet, string memory name, string memory role) public onlyRole(REGISTRAR_ROLE) {
        userProfiles[wallet] = UserProfile(wallet, name, role);
        emit UserRegistered(wallet, name, role);
    }

    function assignRole(address wallet, bytes32 role) public onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(role, wallet);
    }
}