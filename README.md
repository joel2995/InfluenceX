# InfluenceX

**Creator tokenization platform with zero-knowledge identity and bonding-curve economics, on Ethereum Sepolia.**

InfluenceX lets creators turn their influence into a tradeable ERC-20 token, and lets fans invest early in the people they believe in. Token prices follow a bonding curve, royalties flow back to creators automatically, and identity is linked through a zero-knowledge ID instead of personal data.

> Hackathon project (January 2026), built with [Janakiraman](https://github.com/Janakiraman1021). Runs on the **Sepolia testnet**; parts of the UI (explore, rankings, DAO) use sample data.

---

## Features

- **Creator tokens**: creators launch their own ERC-20 token through a factory contract, with name, symbol, supply and metadata.
- **Bonding-curve AMM**: buy and sell against an algorithmic price curve (`price = basePrice + k × supply`), so early supporters get a better price and liquidity is always available.
- **Marketplace with royalties**: trades go through a marketplace that takes a 2% platform fee and routes royalties **90% to the creator, 10% to the protocol**.
- **ZKP identity**: wallets are linked to a zero-knowledge ID (`zkpId`), so a creator can be verified without exposing personal data. The verifier is pluggable.
- **Trust & influence scores**: an on-chain score engine keeps trust and influence scores per `zkpId`, updated by an authorised role.
- **Confidential reputation signals**: influence and trust signals can be encrypted in the browser with **INCO Lightning** before being sent to a backend.
- **Full dApp UI**: explore, create token, creator profiles, token trading, staking, portfolio, rankings, DAO proposals, activity and settings.

---

## Architecture

```
            ┌──────────────────────────────────────────────┐
            │      Next.js frontend (TypeScript, ethers)   │
            │  create · trade · stake · portfolio · DAO     │
            └───────────────┬──────────────────────────────┘
                            │ MetaMask (Sepolia)
     ┌──────────────┬───────┴────────┬───────────────┬──────────────┐
     ▼              ▼                ▼               ▼              ▼
TokenFactory   BondingCurveAMM   Marketplace    ZKPIdentity    ScoreEngine
 (ERC-20s)     (price curve)    (2% fee) ──► RoyaltyRouter  (trust/influence)
                                              90% creator / 10% protocol
```

---

## Smart contracts (Sepolia)

| Contract | Purpose | Address |
|---|---|---|
| `TokenFactory` | Deploys `InfluenceToken` ERC-20s and indexes them by creator | [`0x9E37…26AA`](https://sepolia.etherscan.io/address/0x9E37f668f25F21D5fc463ea3607245269Da326AA) |
| `Marketplace` | Buys from a creator's AMM, takes the platform fee, routes royalties | [`0xD53e…8A72`](https://sepolia.etherscan.io/address/0xD53e1e68640dd84771C7578352a1bd70F6708A72) |
| `RoyaltyRouter` | Splits payments between creator and protocol treasury | [`0xc19a…6683`](https://sepolia.etherscan.io/address/0xc19a094A19Ad9D1A6bb7559e91E273fE40456683) |
| `ZKPIdentity` | Links a wallet to a zero-knowledge ID, with a pluggable verifier | [`0x15d0…2975`](https://sepolia.etherscan.io/address/0x15d0BcD43bea752096CC290ceE06083411942975) |
| `ScoreEngine` | Stores trust and influence scores per `zkpId` (role-based updates) | [`0xE115…f8c4`](https://sepolia.etherscan.io/address/0xE1150A0Bda25744eBE648E6973FAD1F51D1cf8c4) |
| `BondingCurveAMM` | One AMM per creator token, deployed from the app | per token |
| `InfluenceToken` | The creator's ERC-20 (mint, burn, metadata URI) | per creator |

Contracts are written in Solidity 0.8.28 with OpenZeppelin 5 and deployed with Hardhat 3 (Ignition).

---

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Framer Motion |
| Web3 | ethers.js v6, MetaMask, Ethereum Sepolia |
| Contracts | Solidity 0.8.28, OpenZeppelin, Hardhat 3, Hardhat Ignition |
| Privacy | Zero-knowledge identity linking, INCO Lightning (client-side encryption) |

---

## Getting started

**Requirements:** Node.js 18+, MetaMask with some Sepolia ETH.

```bash
git clone https://github.com/joel2995/influencex-creator-dapp.git
cd influencex-creator-dapp
npm install
```

Create a `.env.local` file:

```bash
NEXT_PUBLIC_TOKEN_FACTORY_ADDRESS=0x9E37f668f25F21D5fc463ea3607245269Da326AA
NEXT_PUBLIC_ZKP_IDENTITY_ADDRESS=0x15d0BcD43bea752096CC290ceE06083411942975
NEXT_PUBLIC_AMM_ADDRESS=        # optional: an existing BondingCurveAMM
NEXT_PUBLIC_AMM_BYTECODE=       # compiled BondingCurveAMM bytecode, to deploy one per token
NEXT_PUBLIC_BACKEND_URL=        # optional: reputation backend
```

Run it:

```bash
npm run dev
```

Open http://localhost:3000, connect MetaMask, and the app switches you to Sepolia.

---

## Project structure

```
app/                  pages: explore, create, creator/[id], token/[id], staking,
                      portfolio, rankings, dao, activity, zkp-verify, settings, help
components/           layout and UI components
lib/web3/             tokenFactory, ammService, tradingService, tokenService, zkpService
lib/inco.ts           INCO Lightning client-side encryption
lib/wallet-context.tsx  MetaMask connection and Sepolia network switching
```

---

## Status

This is a hackathon prototype on a testnet:
- The core contracts are deployed on Sepolia; a `BondingCurveAMM` is deployed per creator token from the app.
- The ZKP verifier is pluggable; the current flow links a wallet to a `zkpId`.
- Explore, rankings and DAO screens use sample data alongside on-chain reads.

---

## Team

Built by [Joel Sundarsingh A](https://github.com/joel2995) and [Janakiraman](https://github.com/Janakiraman1021).
