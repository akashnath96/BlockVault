# 🔐 BlockVault

A simple educational blockchain ledger with Proof of Work, built using HTML, CSS, and JavaScript.

BlockVault demonstrates how blocks are connected using cryptographic hashes, how mining works, and how modifying data inside a block invalidates the chain.

## 🌐 Live Demo

https://akashnath96.github.io/BlockVault/

## 📸 Screenshots

### Valid chain
![Valid blockchain](blockvault-demo.png)

### After tampering
![Tampered blockchain](blockvault-tamper.png)

## 🚀 Features

- Creates and mines a Genesis Block
- Mines new blocks using Proof of Work
- Adjustable mining difficulty (1 to 4)
- Nonce-based SHA-256 hashing using the Web Crypto API
- Links each block using the previous block's hash
- Validates the whole blockchain and reports which block failed and why
- Demonstrates tamper detection
- Lets you add your own transactions through the browser UI
- Shows nonce, difficulty and mining time for every block

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6 classes, async/await)
- Web Crypto API
- SHA-256 Hashing

## 🧩 How It Works

Each block contains:

- Block index
- Transaction / data
- Timestamp
- Previous block hash
- Nonce
- Difficulty it was mined with
- Mining time
- Current block hash

The block's hash is calculated from its index, timestamp, data, previous hash and nonce.

If any of that content changes, the hash changes completely. Each block also stores the hash of the block before it, so changing an earlier block breaks the link to every block after it.

### Blockchain Structure

```
Block 0 (Genesis)
      ↓
Block 1
      ↓
Block 2
      ↓
Block 3
```

Each block stores the hash of the block before it, creating a linked chain.

## ⛏️ Proof of Work

Proof of Work makes adding a block take real computation.

1. Every block has a `nonce`, a number that is part of the hash input.
2. The miner starts at nonce `0`, calculates the hash, and checks whether it starts with the required number of zeros (the difficulty).
3. If it doesn't, the nonce goes up by one and the hash is calculated again.
4. When the hash finally starts with enough zeros, the block is mined.

For example, with difficulty `3` a valid hash must start with `000`.

Each extra zero makes mining about **16 times slower on average**, because each hexadecimal digit has 16 possible values. This is why difficulty 4 may take a few seconds in the browser.

## 🔐 Tamper Detection

### Before Tampering

When nothing has been modified, validation shows:

✅ Blockchain is valid

### After Tampering

Click **Tamper With Block** to change the data inside Block 1 from:

```
Alice sends 10 coins to Bob
```

to:

```
Alice sends 1000 coins to Bob
```

Now validation shows:

❌ Blockchain has been tampered with, along with the block that failed and the reason.

The stored hash no longer matches the hash recalculated from the modified data, so the chain is invalid.

To make the chain valid again, an attacker would have to re-mine the tampered block **and every block after it**.

## ✅ What Validation Checks

For every block, including the Genesis block:

1. **Data integrity:** the stored hash equals the hash recalculated from the block's current contents.
2. **Proof of Work:** the hash starts with as many zeros as the block's own difficulty.
3. **Chain link:** the block's `previousHash` equals the previous block's hash (not applicable to the Genesis block).

## 🧠 Design Decisions

- **The nonce is part of the hashed string.** If it were not, changing it would never change the hash and mining would be impossible.
- **Each block stores its own difficulty.** Changing the difficulty dropdown only affects blocks mined afterwards, so older blocks stay valid.
- **Mining is `async`.** `crypto.subtle.digest()` returns a Promise, so hashing and mining use `async/await`.
- **A single `addBlock()` method** creates, mines and appends a block, replacing repeated create/hash/push code.
- **User input is escaped before display,** so typed text cannot inject HTML into the page.
- **Difficulty is capped at 4** because mining runs on the browser's main thread and higher values would freeze the page.

## ⚠️ Limitations

- This is a single-browser demo with no network and no consensus. Someone with access to the page could tamper with a block and re-mine all following blocks.
- The chain is not saved. Refreshing the page rebuilds it from scratch.
- There are no wallets, digital signatures or real transaction validation. Transaction data is plain text.

## 📂 Project Structure

```
BlockVault/
│
├── index.html
├── style.css
├── script.js
├── blockvault-demo.png
└── README.md
```

## ▶️ How to Run

1. Clone or download the repository.
2. Open the `BlockVault` folder in VS Code.
3. Open `index.html` in a web browser (or visit the live demo).
4. The chain is created and mined, then displayed with its blocks, nonces and hashes.
5. Choose a **mining difficulty**, type a transaction, and click **Mine New Block**.
6. Click **Validate Blockchain** to check the chain.
7. Click **Tamper With Block** to modify Block 1.
8. Click **Validate Blockchain** again to see the tamper detection and the reason it failed.

## 🎯 Project Goal

The goal of BlockVault is to give a beginner-friendly, hands-on demonstration of fundamental blockchain concepts:

- Cryptographic hashing
- Block linking
- Proof of Work and mining difficulty
- Blockchain validation
- Data integrity
- Tamper detection

It focuses on understanding how a blockchain protects its data rather than implementing a production cryptocurrency or decentralized network.

## 📌 Future Improvements

- Transaction input form with sender, receiver and amount
- Digital signatures and wallet simulation
- Persistent blockchain storage
- Web Worker for non-blocking mining
- Peer-to-peer blockchain simulation
- Advanced blockchain visualization

## 👨‍💻 Author

**Akash Nath**

Built as a practical blockchain learning project.
