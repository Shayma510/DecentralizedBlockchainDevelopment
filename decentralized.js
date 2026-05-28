const crypto = require("crypto");

class Block {
  constructor(index, data, previousHash) {
    this.index = index;
    this.timestamp = new Date().toString();
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash("sha256")
      .update(
        this.index +
        this.timestamp +
        JSON.stringify(this.data) +
        this.previousHash +
        this.nonce
      )
      .digest("hex");
  }
}

class BlockchainNode {
  constructor(nodeName) {
    this.nodeName = nodeName;
    this.blockchain = [];
    this.peers = [];
    this.difficulty = 3;

    this.setBlock("Genesis Block");
  }

  setBlock(data) {
    const previousHash =
      this.blockchain.length === 0
        ? "0"
        : this.blockchain[this.blockchain.length - 1].hash;

    const block = new Block(this.blockchain.length, data, previousHash);
    this.mineBlock(block);

    this.blockchain.push(block);
    return block;
  }

  getBlock(index) {
    return this.blockchain[index];
  }

  blocksExplorer() {
    console.log(`\n===== Blocks Explorer for ${this.nodeName} =====`);

    this.blockchain.forEach((block) => {
      console.log("Block Number:", block.index);
      console.log("Timestamp:", block.timestamp);
      console.log("Data:", block.data);
      console.log("Previous Hash:", block.previousHash);
      console.log("Nonce:", block.nonce);
      console.log("Hash:", block.hash);
      console.log("-----------------------------------");
    });
  }

  mineBlock(block) {
    const target = "0".repeat(this.difficulty);

    while (block.hash.substring(0, this.difficulty) !== target) {
      block.nonce++;
      block.hash = block.calculateHash();
    }

    console.log(`${this.nodeName} mined block ${block.index}`);
  }

  connectPeer(peerNode) {
    this.peers.push(peerNode);
  }

  broadcastBlock(block) {
    this.peers.forEach((peer) => {
      peer.receiveBlock(block);
    });
  }

  receiveBlock(block) {
    const lastBlock = this.blockchain[this.blockchain.length - 1];

    if (block.previousHash === lastBlock.hash) {
      this.blockchain.push(block);
      console.log(`${this.nodeName} accepted block ${block.index}`);
    } else {
      console.log(`${this.nodeName} rejected block ${block.index}`);
    }
  }
}

const nodeA = new BlockchainNode("Node A");
const nodeB = new BlockchainNode("Node B");
const nodeC = new BlockchainNode("Node C");

nodeA.connectPeer(nodeB);
nodeA.connectPeer(nodeC);

nodeB.connectPeer(nodeA);
nodeB.connectPeer(nodeC);

nodeC.connectPeer(nodeA);
nodeC.connectPeer(nodeB);

const block1 = nodeA.setBlock({
  sender: "Ali",
  receiver: "Ahmad",
  amount: 10
});

nodeA.broadcastBlock(block1);

nodeA.blocksExplorer();
nodeB.blocksExplorer();
nodeC.blocksExplorer();
