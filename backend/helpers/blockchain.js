// ─────────────────────────────────────────────────────────
// Blockchain Audit Trail  (helpers/blockchain.js)
// ─────────────────────────────────────────────────────────
// Implements a lightweight immutable audit chain using
// SHA-256 hashing. Each block contains an audit event and
// links to the previous block via its hash — making the
// chain tamper-evident without an external blockchain.
// ─────────────────────────────────────────────────────────

const crypto = require('crypto');

// In-memory chain (persists for server lifetime)
// In production, persist this to DB or a dedicated ledger
let chain = [];

function sha256(data) {
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
}

function createGenesisBlock() {
  const genesis = {
    index: 0,
    timestamp: new Date().toISOString(),
    data: { event: 'GENESIS', message: 'NexStock Audit Chain Initialized' },
    previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
    nonce: 0,
  };
  genesis.hash = sha256(genesis);
  return genesis;
}

function getLastBlock() {
  return chain[chain.length - 1];
}

function addBlock(eventData) {
  const previous = getLastBlock();
  const block = {
    index: previous.index + 1,
    timestamp: new Date().toISOString(),
    data: eventData,
    previousHash: previous.hash,
    nonce: Math.floor(Math.random() * 100000),
  };
  block.hash = sha256(block);
  chain.push(block);
  return block;
}

function validateChain() {
  for (let i = 1; i < chain.length; i++) {
    const current  = chain[i];
    const previous = chain[i - 1];

    // Recompute hash to check tampering
    const { hash, ...blockWithoutHash } = current;
    const recomputed = sha256(blockWithoutHash);

    if (recomputed !== current.hash) {
      return { valid: false, tamperedAt: i, reason: 'Hash mismatch — block data was altered' };
    }
    if (current.previousHash !== previous.hash) {
      return { valid: false, tamperedAt: i, reason: 'Chain broken — previous hash mismatch' };
    }
  }
  return { valid: true, blocks: chain.length, reason: 'All blocks verified' };
}

function getChain() {
  return chain;
}

function getStats() {
  return {
    totalBlocks: chain.length,
    genesisTime: chain[0]?.timestamp,
    latestBlock: getLastBlock()?.index,
    latestHash: getLastBlock()?.hash,
    chainIntegrity: validateChain(),
  };
}

// Initialize with genesis block
chain.push(createGenesisBlock());

module.exports = { addBlock, validateChain, getChain, getStats, getLastBlock };
