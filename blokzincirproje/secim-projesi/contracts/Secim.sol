// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

contract Secim {
    struct Voter {
        address addr;
        bool hasVoted;
    }

    Voter[] public voters;
    uint64 public candidateA;
    uint64 public candidateB;
    bool public electionActive = true;
    address public owner;

    constructor(address[5] memory _voterAddresses) {
        owner = msg.sender;
        for (uint i = 0; i < 5; i++) {
            voters.push(Voter({
                addr: _voterAddresses[i],
                hasVoted: false
            }));
        }
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Sadece sahibi yapabilir.");
        _;
    }

    modifier electionOngoing() {
        require(electionActive, "Secim sona erdi.");
        _;
    }

    function vote(uint8 candidateIndex) public electionOngoing {
        bool isVoter = false;
        for (uint i = 0; i < voters.length; i++) {
            if (voters[i].addr == msg.sender) {
                require(!voters[i].hasVoted, "Zaten oy kullandin.");
                voters[i].hasVoted = true;
                isVoter = true;

                if (candidateIndex == 0) {
                    candidateA++;
                } else if (candidateIndex == 1) {
                    candidateB++;
                } else {
                    revert("Gecersiz aday.");
                }

                break;
            }
        }

        require(isVoter, "Oy kullanma yetkin yok.");
    }

    function getResults() public view returns (uint64, uint64) {
        return (candidateA, candidateB);
    }

    function endElection() public onlyOwner {
        electionActive = false;
    }
}
