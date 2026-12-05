// ---------------------------------------------------------------
// BlockVault: a small educational blockchain with Proof of Work
// ---------------------------------------------------------------

class Block {
    constructor(index, data, previousHash = "") {
        this.index = index;
        this.timestamp = new Date();
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0;          // number we change while mining
        this.difficulty = 0;     // difficulty this block was mined with
        this.miningTimeMs = 0;   // how long mining took
        this.hash = "";
    }

    // SHA-256 of everything that makes up the block (nonce included!)
    async calculateHash() {
        const blockData =
            this.index +
            this.timestamp +
            JSON.stringify(this.data) +
            this.previousHash +
            this.nonce;

        const encoder = new TextEncoder();
        const bytes = encoder.encode(blockData);

        const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
        const hashArray = Array.from(new Uint8Array(hashBuffer));

        return hashArray
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    // Proof of Work: keep changing the nonce until the hash
    // starts with `difficulty` zeros, e.g. "000..." for difficulty 3.
    async mineBlock(difficulty) {
        const target = "0".repeat(difficulty);
        const start = performance.now();

        this.difficulty = difficulty;
        this.nonce = 0;
        this.hash = await this.calculateHash();

        while (!this.hash.startsWith(target)) {
            this.nonce++;
            this.hash = await this.calculateHash();
        }

        this.miningTimeMs = Math.round(performance.now() - start);
    }
}


class Blockchain {
    constructor(difficulty = 2) {
        this.difficulty = difficulty;
        this.chain = [];
    }

    // The genesis block has to be mined too, so call this once at start.
    async init() {
        const genesis = new Block(0, "Genesis Block", "0");
        await genesis.mineBlock(this.difficulty);
        this.chain.push(genesis);
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    async addBlock(data) {
        const previous = this.getLatestBlock();
        const block = new Block(previous.index + 1, data, previous.hash);
        await block.mineBlock(this.difficulty);
        this.chain.push(block);
        return block;
    }

    // Checks every block (genesis included):
    //  1. stored hash matches the recalculated hash (data not modified)
    //  2. hash satisfies the difficulty the block was mined with (work was done)
    //  3. previousHash matches the previous block's hash (chain is linked)
    async isChainValid() {
        for (let i = 0; i < this.chain.length; i++) {
            const current = this.chain[i];

            const recalculatedHash = await current.calculateHash();
            if (current.hash !== recalculatedHash) {
                return { valid: false, reason: `Block #${current.index}: data does not match its hash` };
            }

            if (!current.hash.startsWith("0".repeat(current.difficulty))) {
                return { valid: false, reason: `Block #${current.index}: hash does not meet its difficulty` };
            }

            if (i > 0) {
                const previous = this.chain[i - 1];
                if (current.previousHash !== previous.hash) {
                    return { valid: false, reason: `Block #${current.index}: link to previous block is broken` };
                }
            }
        }

        return { valid: true, reason: "" };
    }
}


// ---------------------------------------------------------------
// UI helpers
// ---------------------------------------------------------------

// Escape user-typed text before putting it into innerHTML
function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
}

function displayBlockchain(blockchain) {
    const container = document.getElementById("blockchain");
    container.innerHTML = "";

    blockchain.chain.forEach(block => {
        const blockElement = document.createElement("div");
        blockElement.className = "block";

        blockElement.innerHTML = `
            <h3>🔗 Block #${block.index}</h3>

            <p><strong>Data:</strong> ${escapeHTML(block.data)}</p>

            <p>
                <strong>Timestamp:</strong>
                ${block.timestamp}
            </p>

            <p>
                <strong>Nonce:</strong> ${block.nonce}
                &nbsp;|&nbsp;
                <strong>Difficulty:</strong> ${block.difficulty}
                &nbsp;|&nbsp;
                <strong>Mined in:</strong> ${block.miningTimeMs} ms
            </p>

            <p>
                <strong>Previous Hash:</strong>
                <span class="hash">${block.previousHash}</span>
            </p>

            <p>
                <strong>Hash:</strong>
                <span class="hash">${block.hash}</span>
            </p>
        `;

        container.appendChild(blockElement);
    });
}

function setStatus(message, className = "") {
    const status = document.getElementById("status");
    status.textContent = message;
    status.className = className;
}

function setButtonsDisabled(disabled) {
    document.querySelectorAll(".controls button").forEach(btn => {
        btn.disabled = disabled;
    });
}


// ---------------------------------------------------------------
// App
// ---------------------------------------------------------------

async function startBlockchain() {
    const difficultySelect = document.getElementById("difficultySelect");
    const dataInput = document.getElementById("dataInput");

    const myBlockchain = new Blockchain(Number(difficultySelect.value));

    setButtonsDisabled(true);
    setStatus("⛏️ Mining genesis block...");
    await myBlockchain.init();

    // Starter blocks
    await myBlockchain.addBlock("Alice sends 10 coins to Bob");
    await myBlockchain.addBlock("Bob sends 5 coins to Charlie");

    displayBlockchain(myBlockchain);
    setStatus("");
    setButtonsDisabled(false);

    console.log("Complete Blockchain:", myBlockchain);

    // Difficulty only affects blocks mined from now on
    difficultySelect.addEventListener("change", () => {
        myBlockchain.difficulty = Number(difficultySelect.value);
    });

    // Add block button
    document.getElementById("addBlockBtn").addEventListener("click", async () => {
        const text = dataInput.value.trim();

        if (text === "") {
            setStatus("⚠️ Type some transaction data first", "status-invalid");
            return;
        }

        setButtonsDisabled(true);
        setStatus(`⛏️ Mining block with difficulty ${myBlockchain.difficulty}...`);

        // Let the browser paint the status before the heavy loop starts
        await new Promise(resolve => setTimeout(resolve, 20));

        const block = await myBlockchain.addBlock(text);

        displayBlockchain(myBlockchain);
        dataInput.value = "";
        setStatus(`⛏️ Block #${block.index} mined: nonce ${block.nonce}, ${block.miningTimeMs} ms`);
        setButtonsDisabled(false);
    });

    // Validate button
    document.getElementById("validateBtn").addEventListener("click", async () => {
        const result = await myBlockchain.isChainValid();

        if (result.valid) {
            setStatus("✅ Blockchain is valid", "status-valid");
        } else {
            setStatus(`❌ Blockchain has been tampered with. ${result.reason}`, "status-invalid");
        }
    });

    // Tamper button
    document.getElementById("tamperBtn").addEventListener("click", () => {
        myBlockchain.chain[1].data = "Alice sends 1000 coins to Bob";

        displayBlockchain(myBlockchain);
        console.log("Blockchain has been tampered with!");
    });
}

startBlockchain();
