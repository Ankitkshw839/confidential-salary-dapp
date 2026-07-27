# Confidential Salary Verification DApp 🔐

> A privacy-preserving Zero-Knowledge (ZK) Salary Verification Web3 Application built on the **Midnight Network**. Prove you meet minimum income thresholds to banks, landlords, or verifiers without revealing your exact salary or exposing private financial documents.

---

## 🔗 Live Demo & Links

- **Live Vercel Link**: [https://confidential-salary-dapp.vercel.app](https://confidential-salary-dapp.vercel.app) *(Replace with your deployed Vercel URL)*
- **GitHub Repository**: Public Repository

---

## 📜 Deployed Smart Contract Address

| Network Environment | Smart Contract Address | Status |
| :--- | :--- | :--- |
| **Local Standalone Node** | `39c9e192f5bc7ff6c6db191bd2c088a001e4a0d26748e1fafc09e95adbd8171d` | **ACTIVE & DEPLOYED ✅** |
| **Midnight Preprod Testnet** | `Pending (Deployment ready via salary-cli)` | **READY** |

---

## ✨ Features

- **🔒 Zero-Knowledge Privacy Engine**: Uses Midnight's Compact smart contract circuits (`salary.compact`) to evaluate `Salary >= Threshold` entirely inside a zero-knowledge private witness.
- **🎨 Neo-Brutalist UI Experience**: Designed with aesthetic principles, featuring bold typography, interactive stickers, marquee tickers, and custom vector Web3 cards.
- **👤 Employee Analytics & Vault**: Manage private salary credentials safely hidden from public ledgers.
- **🏦 Verifier Threshold Hub**: Third parties (banks/landlords) can specify dynamic income requirements and receive instant cryptographic verification results.
- **💼 Employer Credential Issuance**: Employers issue tamper-proof on-chain salary credentials signed with private key signatures.
- **⚙️ Live Execution Pipeline Visualizer**: Real-time 4-step ZK proof generation tracker showing circuit compilation, proof server calculation, and ledger submission.

---

## 🖼️ UI Screenshots

### 1. Neo-Brutalist Onboarding Experience
![Onboarding Screen](screenshots/intro_onboarding.png)

### 2. Employee Private Vault
![Employee Vault](screenshots/user_vault.png)

### 3. Verifier Hub (Threshold Check)
![Verifier Hub](screenshots/user_verifier.png)

### 4. Employer Console (Credential Issuance)
![Employer Console](screenshots/user_employer.png)

### 5. Live Substrate Blockchain Node & ZK Proof Server
![Docker Proof](screenshots/docker_proof.png)

---

## 🧠 How It Works (Privacy Model)

1. **Private Input (Witness Data)**: The employee's actual salary (e.g., `$100,000`) remains strictly in local encrypted storage.
2. **Public Statement**: The verifier sets a public threshold (e.g., `$50,000`).
3. **ZK Proof Generation**: The Compact circuit executes `assert(salary >= threshold)` on the local Proof Server container.
4. **On-Chain Verification**: Only the boolean result (`TRUE`/`FALSE`) and the math proof are recorded on the Midnight ledger. **No plaintext numbers ever touch the blockchain!**

---

## 🛠️ Technology Stack

- **Blockchain Smart Contract**: Midnight Compact (v0.23)
- **Zero-Knowledge Proof Engine**: Midnight Proof Server (Port `32769`)
- **Frontend Framework**: React 18, TypeScript, Vite
- **Styling**: Neo-Brutalism CSS Design System (Custom HSL Palettes & Halftone Gradients)
- **Local Blockchain**: Midnight Substrate Standalone Node (`docker`)

---

## 🚀 Quickstart & Local Setup

### 1. Prerequisites
- **Node.js**: `v20+` or `v22`
- **Docker Desktop**: Active (required for the local Proof Server)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/confidential-salary-dapp.git
cd confidential-salary-dapp

# Install all workspace dependencies
npm install
cd api && npm install
cd ../contract && npm install
cd ../salary-cli && npm install
cd ../src && npm install
```

### 3. Run Local Node & Frontend
```bash
# Terminal 1: Start Midnight Standalone Backend & Proof Server
npm run standalone --workspace=salary-cli

# Terminal 2: Start Vite Dev Server
npm run dev --workspace=src
```
Open **`http://localhost:5174`** in your browser!

---

## 🌐 Deploying Frontend to Vercel

1. Push your repository to **GitHub** (Ensure visibility is set to **Public**).
2. Go to [Vercel](https://vercel.com) and click **Add New Project**.
3. Import your GitHub repository.
4. Set the **Root Directory** to `src`.
5. Click **Deploy**! 🚀
