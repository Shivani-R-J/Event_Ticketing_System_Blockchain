// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EventTicket {
    struct Ticket {
        uint256 ticketId;
        address owner;
        uint256 eventId;
        bool isUsed;
        uint256 mintedAt;
        uint256 usedAt;
    }

    mapping(uint256 => Ticket) public tickets;
    mapping(uint256 => uint256[]) public eventTickets; // eventId => ticketIds
    mapping(address => uint256[]) public userTickets;  // owner => ticketIds

    address public admin;
    uint256 public totalTickets;

    event TicketMinted(uint256 indexed ticketId, address indexed owner, uint256 eventId);
    event TicketUsed(uint256 indexed ticketId, address indexed owner, uint256 usedAt);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function mintTicket(address owner, uint256 ticketId, uint256 eventId) external onlyAdmin {
        require(tickets[ticketId].mintedAt == 0, "Ticket already minted");

        tickets[ticketId] = Ticket({
            ticketId: ticketId,
            owner: owner,
            eventId: eventId,
            isUsed: false,
            mintedAt: block.timestamp,
            usedAt: 0
        });

        eventTickets[eventId].push(ticketId);
        userTickets[owner].push(ticketId);
        totalTickets++;

        emit TicketMinted(ticketId, owner, eventId);
    }

    function verifyTicket(uint256 ticketId) external view returns (
        bool exists,
        address owner,
        uint256 eventId,
        bool isUsed,
        uint256 mintedAt,
        uint256 usedAt
    ) {
        Ticket memory t = tickets[ticketId];
        exists = t.mintedAt != 0;
        owner = t.owner;
        eventId = t.eventId;
        isUsed = t.isUsed;
        mintedAt = t.mintedAt;
        usedAt = t.usedAt;
    }

    function useTicket(uint256 ticketId) external onlyAdmin returns (bool) {
        require(tickets[ticketId].mintedAt != 0, "Ticket does not exist");
        require(!tickets[ticketId].isUsed, "Ticket already used");

        tickets[ticketId].isUsed = true;
        tickets[ticketId].usedAt = block.timestamp;

        emit TicketUsed(ticketId, tickets[ticketId].owner, block.timestamp);
        return true;
    }

    function getUserTickets(address user) external view returns (uint256[] memory) {
        return userTickets[user];
    }

    function getEventTicketCount(uint256 eventId) external view returns (uint256) {
        return eventTickets[eventId].length;
    }

    function transferAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "Invalid address");
        admin = newAdmin;
    }
}
