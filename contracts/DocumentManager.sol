// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract DocumentManager {
    mapping(bytes32 => string) public documentLinks;

    event DocumentUploaded(bytes32 hash, string link);

    function uploadDocument(bytes32 hash, string memory link) public {
        documentLinks[hash] = link;
        emit DocumentUploaded(hash, link);
    }

    function getDocumentLink(bytes32 hash) public view returns (string memory) {
        return documentLinks[hash];
    }
}