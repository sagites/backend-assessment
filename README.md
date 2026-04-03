# Microservice-Based Wallet System

This project is a backend assessment implementing a microservice-based wallet system using **NestJS**, **gRPC**, **Prisma ORM (v7)**, and **PostgreSQL** within an **npm workspaces monorepo**.

---

## Architecture Overview

The system consists of two primary services communicating via gRPC:

- **User Service (Port 50051):**
  - Manages user creation and retrieval.

- **Wallet Service (Port 50052):**
  - Manages wallet creation and balance operations (credit/debit).
  - Uses a gRPC client to verify user existence before wallet creation.
  - Utilizes Prisma `$transaction` blocks to ensure atomic balance updates and prevent race conditions.

---

## Project Setup Instructions

### Prerequisites

- Node.js (v18+ recommended)
- PostgreSQL (local or remote instance)
- `grpcurl` (for testing gRPC endpoints)

---

## 1. Install Dependencies

This project uses **npm workspaces**.

Run from the root directory:

```bash
npm install
```

## 2. Environment Configuration

Create a `.env` file in the root directory:

```
DATABASE_URL="postgresql://username:password@localhost:5432/wallet_db?schema=public"
```

## 3. Run Database Migrations

Prisma is located in:

```
packages/prisma
```

Run:

```bash
cd packages/prisma
npx prisma migrate dev
npx prisma generate
cd ../..
```

## 4. Run Services

Run each service in separate terminals from the root directory.

**Terminal 1 — User Service**
```bash
npm run start:dev -w apps/user-service
```

**Terminal 2 — Wallet Service**
```bash
npm run start:dev -w apps/wallet-service
```

---

## API Testing with grpcurl

Ensure both services are running before testing.

### 1. Create a User
```bash
grpcurl -plaintext \
  -proto packages/proto/user.proto \
  -d '{"email": "jane@example.com", "name": "Jane Doe"}' \
  localhost:50051 user.UserService/CreateUser
```

Save the returned `id` for subsequent requests.

### 2. Create a Wallet

Replace `<USER_ID>` with the actual user ID.

```bash
grpcurl -plaintext \
  -proto packages/proto/wallet.proto \
  -d '{"userId": "<USER_ID>"}' \
  localhost:50052 wallet.WalletService/CreateWallet
```

### 3. Credit Wallet
```bash
grpcurl -plaintext \
  -proto packages/proto/wallet.proto \
  -d '{"userId": "<USER_ID>", "amount": 500.00}' \
  localhost:50052 wallet.WalletService/CreditWallet
```

### 4. Debit Wallet
```bash
grpcurl -plaintext \
  -proto packages/proto/wallet.proto \
  -d '{"userId": "<USER_ID>", "amount": 150.50}' \
  localhost:50052 wallet.WalletService/DebitWallet
```

### 5. Get Wallet Balance
```bash
grpcurl -plaintext \
  -proto packages/proto/wallet.proto \
  -d '{"userId": "<USER_ID>"}' \
  localhost:50052 wallet.WalletService/GetWalletBalance
```

---

## Notes

- Ensure `.env` is correctly loaded in each service.
- Prisma Client must be generated before running services.
- Use transactions in wallet operations to avoid race conditions.
- Services communicate strictly via gRPC.

---

## Folder Structure (Simplified)

```
root/
│
├── apps/
│   ├── user-service/
│   └── wallet-service/
│
├── packages/
│   ├── prisma/
│   └── proto/
│
├── .env
├── package.json
```

---

## Summary

This project demonstrates:

- Microservice architecture with NestJS
- gRPC communication between services
- Prisma ORM with PostgreSQL
- Monorepo management using npm workspaces
- Safe financial operations using database transactions
