// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract VotingSystem {
    enum ElectionState { NotStarted, Ongoing, Ended }
    ElectionState public electionState;
    uint256 public electionStartTime;
    uint256 public electionEndTime;

    address public admin;

    struct Candidate {
        uint id;
        string name;
        string department;
        string position;
        uint voteCount;
        bool isActive;
        bool isVerified;
    }

    struct Voter {
        bool isRegistered;
        bool isVerified;
        bool hasSubmittedVote;
        string voterDepartment;
        mapping(string => uint) votes; // Add this line
        mapping(string => bool) hasVotedForPosition;
        mapping(string => uint) votedCandidateForPosition;
    }

    uint private nextCandidateId;
    mapping(uint => Candidate) public candidates;
    mapping(address => Voter) private voters;
    uint[] public candidateIds;
    string[] public departmentList;
    string[] public positionList;

    event CandidateAdded(uint indexed id, string name, string department, string position);
    event CandidateVerified(uint indexed id);
    event CandidateRemoved(uint indexed id);
    event VoterRegistered(address indexed voter, string voterDepartment);
    event VoterVerified(address indexed voter);
    event VoteCast(
        address indexed voter,
        uint[] candidateIdsVotedFor,
        string voterDepartment,
        string[] positionNamesVotedFor
    );
    event ElectionStarted(uint256 startTime, uint256 endTime);
    event ElectionEnded();
    event PositionAdded(string positionName);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier electionOngoing() {
        require(electionState == ElectionState.Ongoing, "Election not active");
        require(block.timestamp >= electionStartTime, "Voting not started");
        require(block.timestamp <= electionEndTime, "Voting ended");
        _;
    }

    modifier electionNotStarted() {
        require(electionState == ElectionState.NotStarted, "Election already started");
        _;
    }

    modifier electionEnded() {
        require(
            electionState == ElectionState.Ended || block.timestamp > electionEndTime,
            "Election not ended"
        );
        _;
    }
    
    modifier beforeVotingPeriod() {
        require(block.timestamp < electionStartTime, "Voting period started");
        _;
    }

constructor() {
    admin = msg.sender;
    electionState = ElectionState.NotStarted;
    electionStartTime = type(uint256).max;
    electionEndTime = 0;

    // Preload positions
    positionList.push("Male Delegate");
    positionList.push("Female Delegate");
    positionList.push("General Delegate");

    // Preload departments
    departmentList.push("Business");
    departmentList.push("Engineering");
    departmentList.push("Arts");
    departmentList.push("Science");
    departmentList.push("Law");
}



    function addDepartment(string memory _department) external onlyAdmin beforeVotingPeriod {
        for (uint i = 0; i < departmentList.length; i++) {
            require(
                keccak256(bytes(departmentList[i])) != keccak256(bytes(_department)),
                "Department exists"
            );
        }
        departmentList.push(_department);
    }

    function addPosition(string memory _position) external onlyAdmin {
        for (uint i = 0; i < positionList.length; i++) {
            require(
                keccak256(bytes(positionList[i])) != keccak256(bytes(_position)),
                "Position exists"
            );
        }
        positionList.push(_position);
        emit PositionAdded(_position);
    }

    function addCandidate(
        string memory _name,
        string memory _department,
        string memory _position
    ) external onlyAdmin beforeVotingPeriod returns (uint) {
        bool departmentExists = false;
        for (uint i = 0; i < departmentList.length; i++) {
            if (keccak256(bytes(departmentList[i])) == keccak256(bytes(_department))) {
                departmentExists = true;
                break;
            }
        }
        require(departmentExists, "Department not found");

        bool positionExists = false;
        for (uint i = 0; i < positionList.length; i++) {
            if (keccak256(bytes(positionList[i])) == keccak256(bytes(_position))) {
                positionExists = true;
                break;
            }
        }
        require(positionExists, "Position not found");

        uint candidateId = nextCandidateId++;
        candidates[candidateId] = Candidate(
            candidateId,
            _name,
            _department,
            _position,
            0,
            true,
            false
        );
        candidateIds.push(candidateId);
        emit CandidateAdded(candidateId, _name, _department, _position);
        return candidateId;
    }

    function verifyCandidate(uint _id) external onlyAdmin {
        require(_id < nextCandidateId, "Candidate not found");
        require(candidates[_id].isActive, "Candidate inactive");
        require(!candidates[_id].isVerified, "Already verified");
        candidates[_id].isVerified = true;
        emit CandidateVerified(_id);
    }

    function removeCandidateFromElection(uint _id) external onlyAdmin beforeVotingPeriod {
        require(_id < nextCandidateId, "Candidate not found");
        require(candidates[_id].isActive, "Already inactive");
        candidates[_id].isActive = false;
        candidates[_id].isVerified = false;
        emit CandidateRemoved(_id);
    }

    function startElection(uint256 _startTime, uint256 _endTime) external onlyAdmin electionNotStarted {
        require(_startTime >= block.timestamp, "Start time must be now or in future");
        require(_endTime > _startTime, "End time must be after start");

        uint verifiedCandidateCount = 0;
        for (uint i = 0; i < candidateIds.length; i++) {
            if (candidates[candidateIds[i]].isVerified && candidates[candidateIds[i]].isActive) {
                verifiedCandidateCount++;
            }
        }
        require(verifiedCandidateCount > 0, "No valid candidates");
        
        electionStartTime = _startTime;
        electionEndTime = _endTime;
        electionState = ElectionState.Ongoing;
        emit ElectionStarted(_startTime, _endTime);
    }

    function endElection() external onlyAdmin {
        require(electionState == ElectionState.Ongoing, "Election not ongoing");
        electionState = ElectionState.Ended;
        emit ElectionEnded();
    }

    function registerVoter(address _voterAddress, string memory _voterDepartment) 
        external onlyAdmin beforeVotingPeriod 
    {
        require(!voters[_voterAddress].isRegistered, "Voter already registered");
        
        bool departmentExists = false;
        for (uint i = 0; i < departmentList.length; i++) {
            if (keccak256(bytes(departmentList[i])) == keccak256(bytes(_voterDepartment))) {
                departmentExists = true;
                break;
            }
        }
        require(departmentExists, "Department not found");

        voters[_voterAddress].isRegistered = true;
        voters[_voterAddress].voterDepartment = _voterDepartment;
        emit VoterRegistered(_voterAddress, _voterDepartment);
    }

    function verifyVoter(address _voterAddress) external beforeVotingPeriod {
        require(voters[_voterAddress].isRegistered, "Voter not registered");
        require(!voters[_voterAddress].isVerified, "Already verified");
        require(
            keccak256(bytes(voters[_voterAddress].voterDepartment)) != keccak256(bytes("")),
            "Department not set"
        );
        voters[_voterAddress].isVerified = true;
        emit VoterVerified(_voterAddress);
    }

    function voteForMultipleCandidates(uint[] memory _candidateIds) external electionOngoing {
        Voter storage sender = voters[msg.sender];
        
        require(sender.isVerified, "Voter not verified");
        require(!sender.hasSubmittedVote, "Already voted");
        require(
            keccak256(bytes(sender.voterDepartment)) != keccak256(bytes("")),
            "Department not set"
        );
        require(_candidateIds.length == positionList.length, "Incorrect vote count");
        
        string[] memory positionsVoted = new string[](_candidateIds.length);
        uint positionsCount = 0;
        
        for (uint i = 0; i < _candidateIds.length; i++) {
            uint candidateId = _candidateIds[i];
            Candidate storage candidate = candidates[candidateId];
            
            require(candidate.id == candidateId, "Invalid candidate");
            require(candidate.isActive, "Candidate inactive");
            require(candidate.isVerified, "Candidate not verified");
            
            // Check department match
            require(
                keccak256(bytes(candidate.department)) == keccak256(bytes(sender.voterDepartment)),
                "Department mismatch"
            );
            
            // Check position duplicate in current transaction
            bool positionAlreadyVoted = false;
            for (uint j = 0; j < positionsCount; j++) {
                if (keccak256(bytes(positionsVoted[j])) == keccak256(bytes(candidate.position))) {
                    positionAlreadyVoted = true;
                    break;
                }
            }
            require(!positionAlreadyVoted, "Duplicate position vote");
            
            // Check if already voted for this position
            require(
                !sender.hasVotedForPosition[candidate.position],
                "Already voted for position"
            );
            
            // Record vote
            candidate.voteCount++;
            sender.votedCandidateForPosition[candidate.position] = candidateId;
            sender.hasVotedForPosition[candidate.position] = true;
            positionsVoted[positionsCount++] = candidate.position;
        }
        
        sender.hasSubmittedVote = true;
        
        // Emit event with actual positions voted
        string[] memory actualPositions = new string[](positionsCount);
        for (uint i = 0; i < positionsCount; i++) {
            actualPositions[i] = positionsVoted[i];
        }
        
        emit VoteCast(
            msg.sender,
            _candidateIds,
            sender.voterDepartment,
            actualPositions
        );
    }

    function getAllCandidates() public view returns (
        uint[] memory ids,
        string[] memory names,
        string[] memory departments,
        string[] memory positions,
        uint[] memory voteCounts,
        bool[] memory isActiveList,
        bool[] memory isVerifiedList
    ) {
        uint length = candidateIds.length;

        ids = new uint[](length);
        names = new string[](length);
        departments = new string[](length);
        positions = new string[](length);
        voteCounts = new uint[](length);
        isActiveList = new bool[](length);
        isVerifiedList = new bool[](length);

        for (uint i = 0; i < length; i++) {
            Candidate storage c = candidates[candidateIds[i]];
            ids[i] = c.id;
            names[i] = c.name;
            departments[i] = c.department;
            positions[i] = c.position;
            voteCounts[i] = c.voteCount;
            isActiveList[i] = c.isActive;
            isVerifiedList[i] = c.isVerified;
        }
        return (ids, names, departments, positions, voteCounts, isActiveList, isVerifiedList);
    }

  function getCandidate(uint _id) external view returns (
        uint id, string memory name, string memory department, string memory position,
        uint voteCount, bool isActive, bool isVerified
    ) {
        Candidate storage c = candidates[_id];
        return (c.id, c.name, c.department, c.position, c.voteCount, c.isActive, c.isVerified);
    }

    function getResults() external view electionEnded returns (
        uint[] memory ids, string[] memory names, string[] memory departments, string[] memory positions,
        uint[] memory voteCounts, bool[] memory isActiveList, bool[] memory isVerifiedList
    ) {
        return this.getAllCandidates();
    }

    function getVoterVoteForPosition(address _voterAddress, string memory _position) external view returns (uint candidateId) {
        return voters[_voterAddress].votes[_position];
    }

    function getDepartments() external view returns (string[] memory) {
        return departmentList;
    }

    function getPositions() external view returns (string[] memory) {
        return positionList;
    }

    function getVoterStatus(address _voterAddress) external view returns (
        bool registered, bool verified, bool submittedVote
    ) {
        Voter storage v = voters[_voterAddress];
        return (v.isRegistered, v.isVerified, v.hasSubmittedVote);
    }

    function getVoterDepartment(address _voterAddress) external view returns (string memory) {
        return voters[_voterAddress].voterDepartment;
    }

    function getElectionStatus() external view returns (ElectionState state, uint256 start, uint256 end) {
        return (electionState, electionStartTime, electionEndTime);
    }

}