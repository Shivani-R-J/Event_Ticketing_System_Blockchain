# 🎟 BlockTicket — Blockchain Event Ticketing System

A full-stack event ticketing platform where every ticket is minted as a smart contract record on Ethereum. Tickets are delivered via QR code, verified by organizers with a camera scanner, and can only be used once on-chain.

---

## 🗂 Project Structure

```
blockchain-ticketing/
├── hardhat/          ← Solidity smart contract + deploy scripts
├── backend/          ← Node.js + Express REST API
└── frontend/         ← React user & organizer UI
```

---

## ⚙️ Setup Guide (Step by Step)

### Prerequisites
- Node.js v18+
- MetaMask browser extension
- Git

---

### Step 1 — Get Free Accounts

| Service | URL | What you need |
|---|---|---|
| MongoDB Atlas | https://cloud.mongodb.com | Free cluster → connection URI |
| Infura | https://infura.io | Free project → Sepolia RPC URL |
| Gmail | https://gmail.com | Enable 2FA → create App Password |
| Etherscan (optional) | https://etherscan.io | API key for contract verification |

---

### Step 2 — MetaMask Setup

1. Install MetaMask from https://metamask.io
2. Create or import a wallet
3. Switch network to **Sepolia Testnet**
4. Get free test ETH from https://sepoliafaucet.com
5. Export your private key: MetaMask → Account → Export Private Key

---

### Step 3 — Deploy Smart Contract

```bash
cd hardhat
cp .env.example .env
# Fill in SEPOLIA_RPC_URL and PRIVATE_KEY in .env

npm install
npm run deploy:sepolia
```

Copy the deployed contract address from the terminal output.

---

### Step 4 — Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb+srv://...
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/...
ADMIN_PRIVATE_KEY=your_metamask_private_key
CONTRACT_ADDRESS=deployed_address_from_step_3
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
JWT_SECRET=any_random_long_string
```

```bash
npm install
npm run dev
```

Backend runs on http://localhost:5000

---

### Step 5 — Start Frontend

```bash
cd frontend
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000/api

npm install
npm start
```

Frontend runs on http://localhost:3000

---

## 🔑 User Roles

### Attendee
1. Register with role = "user"
2. Connect MetaMask wallet
3. Browse and book events
4. Receive QR code via email + view in My Tickets
5. Show QR at venue

### Organizer
1. Register with role = "organizer"
2. Create events (title, date, venue, seats, price)
3. View dashboard with all bookings + on-chain status
4. Open Scanner → scan attendee QR codes
5. System verifies on-chain, marks ticket used, shows wallet owner

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/wallet | Update wallet address |

### Events
| Method | Endpoint | Auth |
|---|---|---|
| GET | /api/events | Public |
| GET | /api/events/:id | Public |
| POST | /api/events | Organizer |
| PUT | /api/events/:id | Organizer |
| DELETE | /api/events/:id | Organizer |
| GET | /api/events/organizer/my | Organizer |

### Tickets
| Method | Endpoint | Auth |
|---|---|---|
| POST | /api/tickets/book/:eventId | User |
| GET | /api/tickets/my | User |
| GET | /api/tickets/:ticketId | User/Organizer |
| GET | /api/tickets/event/:eventId | Organizer |

### Verify
| Method | Endpoint | Auth |
|---|---|---|
| POST | /api/verify/scan | Organizer |
| GET | /api/verify/check/:ticketId | Organizer |

---

## ⛓ Smart Contract Functions

| Function | Who calls it | What it does |
|---|---|---|
| mintTicket(address, ticketId, eventId) | Backend (admin wallet) | Creates on-chain ticket record |
| verifyTicket(ticketId) | Backend (read-only) | Returns owner, isUsed, timestamps |
| useTicket(ticketId) | Backend (admin wallet) | Marks ticket as used (one-time) |
| getUserTickets(address) | Anyone | Returns all ticket IDs for a wallet |

---

## 🚀 Deployment (Production)

| Service | What to deploy |
|---|---|
| Vercel | Frontend (connect GitHub repo) |
| Railway / Render | Backend (set env vars in dashboard) |
| MongoDB Atlas | Already cloud-hosted |
| Ethereum Sepolia | Already deployed via Hardhat |

---

## 🛠 Tech Stack

- **Smart Contract**: Solidity 0.8.20, Hardhat, ethers.js v6
- **Blockchain**: Ethereum Sepolia Testnet (free)
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, QRCode, Nodemailer
- **Frontend**: React 18, React Router v6, ethers.js v6, html5-qrcode, react-hot-toast
- **Wallet**: MetaMask

---

## ⚠️ What You Still Need To Do

1. Fill in all `.env` files with your real credentials
2. Get test ETH from Sepolia faucet
3. Run the deploy script and copy the contract address
4. Enable Gmail App Password for email sending
5. (Optional) Verify contract on Etherscan with `npx hardhat verify`
6. (Production) Set up Vercel + Railway for hosting
