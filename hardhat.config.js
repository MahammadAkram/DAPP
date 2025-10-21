require("@nomicfoundation/hardhat-toolbox");
// require("dotenv").config(); // For environment variables
try {
  require('dotenv').config();
} catch (e) {
  // dotenv not installed — continue (only do this if you truly don't need it)
}

// require("@nomiclabs/hardhat-etherscan"); // For contract verification
require("hardhat-gas-reporter"); // For gas reporting
// require("hardhat-deploy"); // For deployment scripts

module.exports = {
  solidity: {
    version: "0.8.20", // Updated Solidity version for compatibility
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    hardhat: {
      chainId: 1337,
    },
    goerli: {
      url: process.env.GOERLI_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    mainnet: {
      url: process.env.MAINNET_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || "",
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS || false,
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY || "",
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  mocha: {
    timeout: 20000,
  },
};