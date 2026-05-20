pragma solidity ^0.8.0;

contract TimeManipulationVuln {
    uint256 public lastWinner;
    address public winner;
    mapping(address => uint256) public bets;

    function placeBet() public payable {
        require(msg.value > 0);
        bets[msg.sender] = msg.value;
    }

    // block.timestamp can be manipulated by miners
    function determineWinner() public {
        require(block.timestamp % 15 == 0);
        winner = msg.sender;
        lastWinner = block.timestamp;
    }

    function claimPrize() public {
        require(msg.sender == winner);
        require(block.timestamp < lastWinner + 1 hours);
        payable(msg.sender).transfer(address(this).balance);
        winner = address(0);
    }
}