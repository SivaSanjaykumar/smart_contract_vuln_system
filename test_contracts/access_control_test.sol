pragma solidity ^0.8.0;

contract AccessControlVuln {
    address public owner;
    mapping(address => uint256) public balances;

    constructor() {
        owner = msg.sender;
    }

    // Missing onlyOwner modifier — anyone can call this
    function mint(address to, uint256 amount) public {
        balances[to] += amount;
    }

    // tx.origin used instead of msg.sender — vulnerable
    function transferOwnership(address newOwner) public {
        require(tx.origin == owner);
        owner = newOwner;
    }

    function withdraw(uint256 amount) public {
        require(balances[msg.sender] >= amount);
        balances[msg.sender] -= amount;
        payable(msg.sender).transfer(amount);
    }
}