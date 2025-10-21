// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract OwnershipTransfer {
    struct TransferRequest {
        uint256 parcelID;
        address seller;
        address buyer;
        string terms;
        bool sellerApproval;
        bool buyerApproval;
        bool registrarApproval;
    }

    mapping(uint256 => TransferRequest) public transferRequests;

    event TransferRequested(uint256 parcelID, address seller, address buyer);
    event TransferApproved(uint256 parcelID, address newOwner);

    function createTransferRequest(
        uint256 parcelID,
        address buyer,
        string memory terms
    ) public {
        transferRequests[parcelID] = TransferRequest(
            parcelID,
            msg.sender,
            buyer,
            terms,
            false,
            false,
            false
        );
        emit TransferRequested(parcelID, msg.sender, buyer);
    }

    function approveTransfer(uint256 parcelID) public {
        TransferRequest storage request = transferRequests[parcelID];
        require(msg.sender == request.seller || msg.sender == request.buyer, "Not authorized");
        if (msg.sender == request.seller) {
            request.sellerApproval = true;
        } else if (msg.sender == request.buyer) {
            request.buyerApproval = true;
        }
        if (request.sellerApproval && request.buyerApproval && request.registrarApproval) {
            emit TransferApproved(parcelID, request.buyer);
        }
    }
}