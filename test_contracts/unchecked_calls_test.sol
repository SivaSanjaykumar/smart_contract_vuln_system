pragma solidity ^0.8.0;

contract UncheckedCallsVuln {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(address payable to, uint256 amount) public {
        require(balances[msg.sender] >= amount);
        balances[msg.sender] -= amount;

        // Return value of call not checked — vulnerability
        to.call{value: amount}("");
    }

    function sendBonus(address payable to) public {
        // send() return value ignored
        to.send(100);
    }

    function callExternal(address target, bytes memory data) public {
        // Unchecked external call
        target.call(data);
    }
}