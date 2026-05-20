// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract BadRandomness {
    address public winner;
    uint256 public prizePool;

    function enter() public payable {
        require(msg.value > 0);
        prizePool += msg.value;
    }

    // Bad randomness — miners can manipulate blockhash
    function pickWinner() public {
        uint256 random = uint256(
            keccak256(abi.encodePacked(blockhash(block.number - 1), block.timestamp))
        );
        if (random % 2 == 0) {
            winner = msg.sender;
            payable(msg.sender).call{value: prizePool}("");
            prizePool = 0;
        }
    }
}