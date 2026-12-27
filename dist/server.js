"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server.ts
var server_exports = {};
__export(server_exports, {
  buildMerkleClaims: () => buildMerkleClaims,
  fetchTips: () => fetchTips,
  formatSignedContentMessage: () => formatSignedContentMessage,
  getMerkleShardName: () => getMerkleShardName,
  isSignedBy: () => isSignedBy,
  rankSupporters: () => rankSupporters,
  verifyMerkleClaim: () => verifyMerkleClaim,
  verifyTicket: () => verifyTicket
});
module.exports = __toCommonJS(server_exports);

// src/merkle.ts
var import_viem = require("viem");
var hashPair = (a, b) => (0, import_viem.keccak256)(BigInt(a) < BigInt(b) ? (0, import_viem.concat)([a, b]) : (0, import_viem.concat)([b, a]));
var hashLeaf = (index, account, amount) => (0, import_viem.keccak256)(
  (0, import_viem.encodePacked)(
    ["uint256", "address", "uint256"],
    [BigInt(index), account, amount]
  )
);
function getMerkleShardName(address, length = 2) {
  return address.slice(2, 2 + length).toLowerCase();
}
function verifyMerkleClaim(account, { index, amount, proof }, merkleRoot) {
  try {
    const root = proof.reduce(hashPair, hashLeaf(index, account, BigInt(amount)));
    return root === merkleRoot.toLowerCase();
  } catch {
    return false;
  }
}
function buildMerkleClaims(entries, shardLength = 2) {
  if (!entries.length) throw new Error("There are no claims to build.");
  const seen = /* @__PURE__ */ new Set();
  const leaves = entries.map(({ address, amount }, index) => {
    const account = (0, import_viem.getAddress)(address);
    if (seen.has(account)) throw new Error(`${account} is listed twice.`);
    if (amount <= 0n) throw new Error(`The amount for ${account} isn't positive.`);
    seen.add(account);
    return hashLeaf(index, account, amount);
  });
  const layers = [leaves];
  while (layers[layers.length - 1].length > 1) {
    const layer = layers[layers.length - 1];
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      next.push(i + 1 < layer.length ? hashPair(layer[i], layer[i + 1]) : layer[i]);
    }
    layers.push(next);
  }
  const shards = {};
  for (let i = 0; i < 16 ** shardLength; i++) {
    shards[i.toString(16).padStart(shardLength, "0")] = {};
  }
  entries.forEach(({ address, amount }, index) => {
    const proof = [];
    let position = index;
    for (const layer of layers.slice(0, -1)) {
      const sibling = layer[position ^ 1];
      if (sibling) proof.push(sibling);
      position >>= 1;
    }
    shards[getMerkleShardName(address, shardLength)][address.toLowerCase()] = {
      index,
      amount: amount.toString(),
      proof
    };
  });
  return {
    merkleRoot: layers[layers.length - 1][0],
    total: entries.reduce((sum, { amount }) => sum + amount, 0n),
    shards
  };
}

// src/signatures.ts
var import_viem2 = require("viem");
var undeployedWalletSuffix = "6492".repeat(16);
async function isSignedBy(client, params) {
  const isValid = await (0, import_viem2.verifyMessage)(params).catch(() => false);
  if (isValid) return true;
  if (!client) throw new Error("No connection to this chain.");
  const code = await client.getCode({ address: params.address });
  if (!code && !params.signature.endsWith(undeployedWalletSuffix)) return false;
  return client.verifyMessage(params);
}

// src/signedContent.ts
var import_viem3 = require("viem");
function normalize(text) {
  return text.replace(/\r\n?/g, "\n").normalize("NFC");
}
function formatSignedContentMessage({
  content,
  title,
  signedAt
}) {
  return [
    "I am publishing this content.",
    "",
    ...title ? [`Title: ${normalize(title).replace(/\s+/g, " ").trim()}`] : [],
    `Date: ${new Date(signedAt).toISOString()}`,
    `Content hash (keccak256): ${(0, import_viem3.keccak256)((0, import_viem3.stringToHex)(normalize(content)))}`
  ].join("\n");
}

// src/tickets.ts
var import_viem4 = require("viem");
var version = "HT1";
function formatTicketMessage({
  event,
  contract,
  chainId,
  tokenId,
  deviceKey,
  expiresAt
}) {
  return [
    `Show my ticket for ${event.replace(/\s+/g, " ").trim()}`,
    "",
    "This lets this device show your ticket. It can't move the ticket or spend anything.",
    "",
    `Ticket: ${(0, import_viem4.getAddress)(contract)} #${tokenId}`,
    `Chain ID: ${chainId}`,
    `Device key: ${(0, import_viem4.getAddress)(deviceKey)}`,
    `Expires: ${new Date(expiresAt * 1e3).toISOString()}`
  ].join("\n");
}
function formatCodeMessage(tokenId, timestamp) {
  return `${version}:${tokenId}:${timestamp}`;
}
function fromBase64Url(text) {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return `0x${[...binary].map((char) => char.charCodeAt(0).toString(16).padStart(2, "0")).join("")}`;
}
async function verifyTicket(client, code, {
  event,
  contract,
  chainId,
  toleranceSeconds = 45,
  now = Date.now()
}) {
  let tokenId;
  let owner;
  let expiresAt;
  let timestamp;
  let ownerSignature;
  let deviceKey;
  try {
    const parts = code.trim().split(".");
    if (parts.length !== 7 || parts[0] !== version) throw new Error();
    if (![parts[1], parts[3], parts[4]].every((part) => /^\d+$/.test(part))) {
      throw new Error();
    }
    tokenId = BigInt(parts[1]);
    owner = (0, import_viem4.getAddress)(fromBase64Url(parts[2]));
    expiresAt = Number(parts[3]);
    timestamp = Number(parts[4]);
    ownerSignature = fromBase64Url(parts[5]);
    deviceKey = await (0, import_viem4.recoverMessageAddress)({
      message: formatCodeMessage(tokenId, timestamp),
      signature: fromBase64Url(parts[6])
    });
    new Date(expiresAt * 1e3).toISOString();
  } catch {
    return { isValid: false, reason: "unreadable" };
  }
  const nowSeconds = now / 1e3;
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return { isValid: false, reason: "outdated" };
  }
  if (nowSeconds > expiresAt) return { isValid: false, reason: "expired" };
  const isAllowed = await isSignedBy(client, {
    address: owner,
    message: formatTicketMessage({
      event,
      contract,
      chainId,
      tokenId,
      deviceKey,
      expiresAt
    }),
    signature: ownerSignature
  });
  if (!isAllowed) return { isValid: false, reason: "invalid-signature" };
  if (!client) throw new Error("No connection to this chain.");
  try {
    const currentOwner = await client.readContract({
      address: contract,
      abi: import_viem4.erc721Abi,
      functionName: "ownerOf",
      args: [tokenId]
    });
    if (!(0, import_viem4.isAddressEqual)(currentOwner, owner)) {
      return { isValid: false, reason: "not-owner" };
    }
  } catch (error) {
    if (error instanceof import_viem4.BaseError && error.walk((cause) => cause instanceof import_viem4.ContractFunctionRevertedError)) {
      return { isValid: false, reason: "not-owner" };
    }
    throw error;
  }
  return {
    isValid: true,
    ticket: {
      event,
      contract,
      chainId,
      tokenId,
      owner,
      key: `${event}:${chainId}:${contract.toLowerCase()}:${tokenId}`
    }
  };
}

// src/tips.ts
var import_viem6 = require("viem");

// src/currencies.ts
var import_viem5 = require("viem");
var builtInTokens = {
  USDC: {
    name: "USD Coin",
    symbol: "USDC",
    decimals: 6,
    addresses: {
      1: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      10: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      137: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      8453: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      42161: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
    }
  },
  USDT: {
    name: "Tether USD",
    symbol: "USDT",
    decimals: 6,
    addresses: { 1: "0xdAC17F958D2ee523a2206206994597C13D831ec7" }
  },
  DAI: {
    name: "Dai Stablecoin",
    symbol: "DAI",
    decimals: 18,
    addresses: {
      1: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
      10: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1",
      137: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063",
      8453: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",
      42161: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1"
    }
  },
  WETH: {
    name: "Wrapped Ether",
    symbol: "WETH",
    decimals: 18,
    addresses: { 137: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619" }
  },
  POL: {
    name: "Polygon",
    symbol: "POL",
    decimals: 18,
    addresses: { 1: "0x455e53CBB86018Ac2B8092FdCd39d8444aFFC3F6" }
  }
};
var defaultCurrencies = [
  "native",
  "USDC",
  "USDT",
  "DAI",
  "WETH",
  "POL"
];
function getChainCurrencies(chain, currencies) {
  return currencies.flatMap((currency, index) => {
    const getId = (symbol2) => `${index}:${symbol2}`;
    if (currency === "native") {
      const { name: name2, symbol: symbol2, decimals: decimals2 } = chain.nativeCurrency;
      return [{ id: getId(symbol2), name: name2, symbol: symbol2, decimals: decimals2 }];
    }
    const { name, symbol, decimals, addresses } = typeof currency === "string" ? builtInTokens[currency] : currency;
    const address = addresses[chain.id];
    return address ? [{ id: getId(symbol), name, symbol, decimals, address }] : [];
  });
}

// src/tips.ts
var transferEvent = (0, import_viem6.parseAbiItem)(
  "event Transfer(address indexed from, address indexed to, uint256 value)"
);
var nativeTransferAddress = "0xfffffffffffffffffffffffffffffffffffffffe";
async function fetchTips(client, {
  recipient,
  fromBlock,
  toBlock: toBlockOption,
  currencies: offeredCurrencies = defaultCurrencies,
  maxBlockRange = 1e4
}) {
  if (!client.chain) throw new Error("The client needs a chain.");
  const chain = client.chain;
  const currencies = new Map(
    getChainCurrencies(chain, offeredCurrencies).map((currency) => [
      (currency.address ?? nativeTransferAddress).toLowerCase(),
      currency
    ])
  );
  if (!currencies.size) return [];
  const toBlock = toBlockOption ?? await client.getBlockNumber();
  const step = BigInt(maxBlockRange);
  const timestamps = /* @__PURE__ */ new Map();
  const tips = [];
  for (let start = fromBlock; start <= toBlock; start += step) {
    const last = start + step - 1n;
    const logs = await client.getLogs({
      address: [...currencies.keys()],
      event: transferEvent,
      args: { to: recipient },
      fromBlock: start,
      toBlock: last < toBlock ? last : toBlock,
      strict: true
    });
    for (const log of logs) {
      const currency = currencies.get(log.address.toLowerCase());
      if (!currency || !log.args.value) continue;
      const { blockTimestamp } = log;
      let timestamp = blockTimestamp ? Number(blockTimestamp) : timestamps.get(log.blockNumber);
      if (timestamp === void 0) {
        const block = await client.getBlock({ blockNumber: log.blockNumber });
        timestamp = Number(block.timestamp);
        timestamps.set(log.blockNumber, timestamp);
      }
      tips.push({
        from: log.args.from,
        amount: log.args.value,
        symbol: currency.symbol,
        decimals: currency.decimals,
        timestamp,
        chainId: chain.id,
        hash: log.transactionHash,
        logIndex: log.logIndex
      });
    }
  }
  return tips;
}
function rankSupporters(tips, tokenPrices) {
  const supporters = /* @__PURE__ */ new Map();
  for (const { from, amount, symbol, decimals } of tips) {
    const price = tokenPrices[symbol];
    if (price === void 0) continue;
    const key = from.toLowerCase();
    const supporter = supporters.get(key) ?? {
      address: from,
      totalUsd: 0,
      tipCount: 0
    };
    supporter.totalUsd += Number(amount) / 10 ** decimals * price;
    supporter.tipCount++;
    supporters.set(key, supporter);
  }
  return [...supporters.values()].sort((a, b) => b.totalUsd - a.totalUsd);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildMerkleClaims,
  fetchTips,
  formatSignedContentMessage,
  getMerkleShardName,
  isSignedBy,
  rankSupporters,
  verifyMerkleClaim,
  verifyTicket
});
