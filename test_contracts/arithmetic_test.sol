pragma solidity ^0.8.0;

contract ArithmeticVuln {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function transfer(address to, uint256 amount) public {
        require(balances[msg.sender] - amount >= 0);
        balances[msg.sender] -= amount;
        balances[to] += amount;
    }

    function multiplyReward(uint256 x) public pure returns (uint256) {
        uint256 reward = x * 3;
        return reward;
    }
}