const { ethers } = require("ethers");
const contractData = require("../config/contract.json");

let provider, wallet, contract;

const initBlockchain = () => {
  if (contract) return contract;

  provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  wallet = new ethers.Wallet(process.env.ADMIN_PRIVATE_KEY, provider);
  contract = new ethers.Contract(
    process.env.CONTRACT_ADDRESS || contractData.address,
    contractData.abi,
    wallet
  );

  console.log("✅ Blockchain service initialized");
  return contract;
};

/**
 * Mint a ticket on-chain
 * @param {string} ownerAddress - User's wallet address
 * @param {number} ticketId - Unique ticket ID
 * @param {number} eventId - Event ID
 */
const mintTicketOnChain = async (ownerAddress, ticketId, eventId) => {
  const c = initBlockchain();
  try {
    const tx = await c.mintTicket(ownerAddress, ticketId, eventId);
    const receipt = await tx.wait();
    return {
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    };
  } catch (error) {
    console.error("mintTicketOnChain error:", error);
    throw new Error("Blockchain mint failed: " + error.message);
  }
};

/**
 * Verify a ticket on-chain
 * @param {number} ticketId
 */
const verifyTicketOnChain = async (ticketId) => {
  const c = initBlockchain();
  try {
    const result = await c.verifyTicket(ticketId);
    return {
      exists: result[0],
      owner: result[1],
      eventId: Number(result[2]),
      isUsed: result[3],
      mintedAt: Number(result[4]),
      usedAt: Number(result[5]),
    };
  } catch (error) {
    console.error("verifyTicketOnChain error:", error);
    throw new Error("Blockchain verify failed: " + error.message);
  }
};

/**
 * Mark a ticket as used on-chain (one-time only)
 * @param {number} ticketId
 */
const useTicketOnChain = async (ticketId) => {
  const c = initBlockchain();
  try {
    const tx = await c.useTicket(ticketId);
    const receipt = await tx.wait();
    return {
      success: true,
      txHash: receipt.hash,
    };
  } catch (error) {
    console.error("useTicketOnChain error:", error);
    throw new Error("Blockchain use-ticket failed: " + error.message);
  }
};

module.exports = {
  initBlockchain,
  mintTicketOnChain,
  verifyTicketOnChain,
  useTicketOnChain,
};
