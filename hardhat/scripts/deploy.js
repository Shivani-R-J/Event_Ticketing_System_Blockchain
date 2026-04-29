const { ethers, artifacts } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  const EventTicket = await ethers.getContractFactory("EventTicket");
  const contract = await EventTicket.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("EventTicket deployed to:", address);

  // Save ABI and address for backend and frontend
  const artifact = await artifacts.readArtifact("EventTicket");

  const outputBackend = {
    address,
    abi: artifact.abi,
  };

  // Ensure directories exist
  const backendConfigDir = path.join(__dirname, "../../backend/config");
  if (!fs.existsSync(backendConfigDir)) {
    fs.mkdirSync(backendConfigDir, { recursive: true });
  }

  const frontendAbiDir = path.join(__dirname, "../../frontend/src/abi");
  if (!fs.existsSync(frontendAbiDir)) {
    fs.mkdirSync(frontendAbiDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(backendConfigDir, "contract.json"),
    JSON.stringify(outputBackend, null, 2)
  );

  fs.writeFileSync(
    path.join(frontendAbiDir, "EventTicket.json"),
    JSON.stringify(outputBackend, null, 2)
  );

  console.log("Contract info saved to backend/config/contract.json and frontend/src/abi/");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
