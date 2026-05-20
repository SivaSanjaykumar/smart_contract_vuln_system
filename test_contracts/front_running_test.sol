pragma solidity ^0.8.0;

contract FrontRunningVuln {
    address public solver;
    bytes32 public problemHash;
    uint256 public reward;
    
    // TOD: Transaction Order Dependency vulnerability
    // Race condition between solve() calls
    mapping(address => uint256) public pendingRewards;

    constructor(bytes32 _hash) payable {
        problemHash = _hash;
        reward = msg.value;
    }

    function solve(bytes32 solution) public {
        require(keccak256(abi.encodePacked(solution)) == problemHash);
        // TOD vulnerability: reward can change between submission and mining
        pendingRewards[msg.sender] += reward;
        solver = msg.sender;
    }

    function claimReward() public {
        uint256 amount = pendingRewards[msg.sender];
        require(amount > 0);
        pendingRewards[msg.sender] = 0;
        payable(msg.sender).call{value: amount}("");
    }

    function setNewProblem(bytes32 _hash) public payable {
        // TOD: transaction ordering affects who gets reward
        problemHash = _hash;
        reward = msg.value;
    }
}