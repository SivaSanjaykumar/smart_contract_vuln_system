// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DenialOfService {
    address[] public funders;
    mapping(address => uint256) public contributions;

    function fund() public payable {
        require(msg.value > 0);
        funders.push(msg.sender);
        contributions[msg.sender] += msg.value;
    }

    // DoS — if one transfer fails, all refunds blocked
    function refundAll() public {
        for (uint256 i = 0; i < funders.length; i++) {
            address funder = funders[i];
            uint256 amount = contributions[funder];
            if (amount > 0) {
                contributions[funder] = 0;
                payable(funder).transfer(amount);
            }
        }
    }
}