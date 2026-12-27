"use strict";
"use client";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/qr/index.js
function alignmentPatterns(ver) {
  ver = asVersion(ver);
  if (ver === 1)
    return [];
  const last = 21 + 4 * (ver - 1) - 7;
  const count = Math.ceil((last - 6) / 28);
  let interval = Math.floor((last - 6) / count);
  if (interval % 2)
    interval += 1;
  else if ((last - 6) % count * 2 >= count)
    interval += 2;
  const res = [6];
  for (let m = 1; m < count; m++)
    res.push(last - (count - m) * interval);
  res.push(last);
  return res;
}
function formatBits(ecc, mask) {
  const data = EC_CODE[ecc] << 3 | mask;
  let d = data;
  for (let i = 0; i < 10; i++)
    d = d << 1 ^ (d >> 9) * 1335;
  return (data << 10 | d) ^ 21522;
}
function versionBits(ver) {
  let d = ver;
  for (let i = 0; i < 12; i++)
    d = d << 1 ^ (d >> 11) * 7973;
  return ver << 12 | d;
}
function rsGenerator(eccWords) {
  const { exp: EXP2, log: LOG2 } = GF256;
  const gen = new Uint8Array(eccWords);
  gen[eccWords - 1] = 1;
  for (let i = 0, root = 1; i < eccWords; i++) {
    for (let j = 0; j < eccWords; j++) {
      const c = gen[j];
      gen[j] = (c ? EXP2[LOG2[c] + LOG2[root]] : 0) ^ (j + 1 < eccWords ? gen[j + 1] : 0);
    }
    root = EXP2[LOG2[root] + 1];
  }
  return gen;
}
function rsCached(eccWords) {
  let cached = RS_CACHE[eccWords];
  if (cached !== void 0)
    return cached;
  const gen = rsGenerator(eccWords);
  const { exp: EXP2, log: LOG2 } = GF256;
  const stride = eccWords + 3 >>> 2;
  const mul32 = new Int32Array(256 * stride);
  for (let f = 1; f < 256; f++) {
    const lf = LOG2[f];
    for (let j = 0; j < eccWords; j++) {
      const c = gen[j];
      if (c)
        mul32[f * stride + (j >>> 2)] |= EXP2[LOG2[c] + lf] << 8 * (j & 3);
    }
  }
  return RS_CACHE[eccWords] = { gen, mul32 };
}
function rsEcc(data, gen, mul32) {
  const eccWords = gen.length;
  const stride = mul32.length >>> 8;
  const last = stride - 1;
  const w = RS_TMP.fill(0, 0, stride);
  for (let i = 0; i < data.length; i++) {
    let cur = w[0];
    const off = (data[i] ^ cur & 255) * stride;
    for (let k = 0; k < last; k++) {
      const next = w[k + 1];
      w[k] = (cur >>> 8 | next << 24) ^ mul32[off + k];
      cur = next;
    }
    w[last] = cur >>> 8 ^ mul32[off + last];
  }
  const res = new Uint8Array(eccWords);
  for (let j = 0; j < eccWords; j++)
    res[j] = w[j >>> 2] >>> 8 * (j & 3);
  return res;
}
function capacity(ver, ecc) {
  const bytes = BYTES[ver - 1];
  const words = WORDS_PER_BLOCK[ecc][ver - 1];
  const numBlocks = ECC_BLOCKS[ecc][ver - 1];
  const blockLen = Math.floor(bytes / numBlocks) - words;
  const shortBlocks = numBlocks - bytes % numBlocks;
  return { words, numBlocks, shortBlocks, blockLen, capacity: (bytes - words * numBlocks) * 8 };
}
function asVersion(ver) {
  if (typeof ver !== "number")
    throw new TypeError(`"ver" expected number, got type=${typeof ver}`);
  if (!Number.isSafeInteger(ver))
    throw new RangeError(`"ver" expected safe integer, got ${ver}`);
  if (ver < 1 || ver > 40)
    throw new RangeError(`Invalid version=${ver}. Expected number [1..40]`);
  return ver;
}
function detectType(str) {
  let type = "numeric";
  for (let i = 0; i < str.length; i++) {
    const v = ALNUM_VAL[str.charCodeAt(i)];
    if (!(v >= 0))
      return "byte";
    if (v > 9)
      type = "alphanumeric";
  }
  return type;
}
function encodeData(ver, ecc, text, type, utf8) {
  const cap2 = capacity(ver, ecc);
  const lengthBits = LENGTH_BITS[type][Math.floor((ver + 7) / 17)];
  const dataLen = type === "byte" ? utf8.length : text.length;
  if (dataLen >= 1 << lengthBits)
    err("Capacity overflow");
  const bytes = new Uint8Array(cap2.capacity >>> 3);
  let acc = 0;
  let accBits = 0;
  let bytePos = 0;
  const push = (value, len) => {
    acc = acc << len | value;
    for (accBits += len; accBits >= 8; )
      bytes[bytePos++] = acc >>> (accBits -= 8) & 255;
  };
  push(MODE_BITS[type], 4);
  push(dataLen, lengthBits);
  if (type === "numeric") {
    for (let i = 0; i < dataLen; i += 3) {
      const n = Math.min(3, dataLen - i);
      push(Number(text.slice(i, i + n)), [0, 4, 7, 10][n]);
    }
  } else if (type === "alphanumeric") {
    for (let i = 0; i + 1 < dataLen; i += 2)
      push(ALNUM_VAL[text.charCodeAt(i)] * 45 + ALNUM_VAL[text.charCodeAt(i + 1)], 11);
    if (dataLen & 1)
      push(ALNUM_VAL[text.charCodeAt(dataLen - 1)], 6);
  } else {
    for (let i = 0; i < utf8.length; i++)
      push(utf8[i], 8);
  }
  let bitPos = bytePos * 8 + accBits;
  if (bitPos > cap2.capacity)
    err("Capacity overflow");
  if (accBits)
    bytes[bytePos] = acc << 8 - accBits & 255;
  bitPos += Math.min(4, cap2.capacity - bitPos);
  if (bitPos & 7)
    bitPos += 8 - (bitPos & 7);
  for (let i = bitPos >>> 3, pad = 0; i < bytes.length; i++, pad ^= 1)
    bytes[i] = pad ? 17 : 236;
  const { words, numBlocks, shortBlocks, blockLen } = cap2;
  const rs = rsCached(words);
  const blocks = [];
  const eccs = [];
  for (let i = 0, pos = 0; i < numBlocks; i++) {
    const len = blockLen + (i < shortBlocks ? 0 : 1);
    blocks.push(bytes.subarray(pos, pos + len));
    eccs.push(rsEcc(blocks[i], rs.gen, rs.mul32));
    pos += len;
  }
  const res = new Uint8Array(bytes.length + words * numBlocks);
  let p = 0;
  for (let i = 0; i <= blockLen; i++) {
    for (const b of blocks)
      if (i < b.length)
        res[p++] = b[i];
  }
  for (let i = 0; i < words; i++)
    for (const e of eccs)
      res[p++] = e[i];
  return res;
}
function maskCalc(x, y) {
  const x2 = x % 2;
  const y2 = y % 2;
  const x3 = x % 3;
  const xy3 = x3 * (y % 3) % 3;
  const xy2 = x2 & y2;
  let bits = 0;
  if (x2 === y2)
    bits |= 1;
  if (y2 === 0)
    bits |= 2;
  if (x3 === 0)
    bits |= 4;
  if ((x + y) % 3 === 0)
    bits |= 8;
  if ((Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0)
    bits |= 16;
  if (xy2 + xy3 === 0)
    bits |= 32;
  if ((xy2 + xy3) % 2 === 0)
    bits |= 64;
  if (((x2 ^ y2) + xy3) % 2 === 0)
    bits |= 128;
  return bits;
}
function maskBits(x, y) {
  return MASK_TABLE[y % 12 * 6 + x % 6];
}
function transpose32(a) {
  const masks = [1431655765, 858993459, 252645135, 16711935, 65535];
  for (let stage = 0; stage < 5; stage++) {
    const m = masks[stage];
    const s = 1 << stage;
    for (let i = 0; i < 32; i += s << 1) {
      for (let k = 0; k < s; k++) {
        const x = a[i + k];
        const y = a[i + k + s];
        const t = (x >>> s ^ y) & m;
        a[i + k] = x ^ t << s;
        a[i + k + s] = y ^ t;
      }
    }
  }
}
function transposeMat(src, dst) {
  const { size, words, v } = src;
  const tmp = TRANSPOSE_TMP;
  for (let by = 0; by < size; by += 32) {
    for (let bx = 0; bx < words; bx++) {
      const rows = Math.min(32, size - by);
      for (let r = 0; r < rows; r++)
        tmp[r] = v[(by + r) * words + bx];
      tmp.fill(0, rows);
      transpose32(tmp);
      for (let i = 0, dstY = bx * 32; i < 32 && dstY < size; i++, dstY++) {
        dst.v[dstY * dst.words + (by >>> 5)] = tmp[i];
      }
    }
  }
}
function runsPenaltyVertical(m) {
  const { size, words, v } = m;
  const tail = size & 31 ? ~(-1 << (size & 31)) : -1;
  let score = 0;
  for (let wi = 0; wi < words; wi++) {
    const valid = wi === words - 1 ? tail : -1;
    let r3 = v[3 * words + wi];
    let dPrev = -1;
    let d0 = v[wi] ^ v[words + wi];
    let d1 = v[words + wi] ^ v[2 * words + wi];
    let d2 = v[2 * words + wi] ^ r3;
    for (let y = 0, idx = 4 * words + wi; y <= size - 5; y++, idx += words) {
      const r4 = v[idx];
      const d3 = r3 ^ r4;
      const w = ~(d0 | d1 | d2 | d3) & valid;
      if (w)
        score += popcnt(w) + 2 * popcnt(w & dPrev);
      dPrev = d0;
      d0 = d1;
      d1 = d2;
      d2 = d3;
      r3 = r4;
    }
  }
  return score;
}
function finderPenaltyVertical(m) {
  const { size, words, v } = m;
  const tail = size & 31 ? ~(-1 << (size & 31)) : -1;
  let count = 0;
  for (let wi = 0; wi < words; wi++) {
    const valid = wi === words - 1 ? tail : -1;
    let i = wi;
    let r0 = v[i];
    let r1 = v[i += words];
    let r2 = v[i += words];
    let r3 = v[i += words];
    let r4 = v[i += words];
    let r5 = v[i += words];
    let r6 = v[i += words];
    let r7 = v[i += words];
    let r8 = v[i += words];
    let r9 = v[i += words];
    for (let y = 0; y <= size - 11; y++) {
      const r10 = v[i += words];
      const m0 = valid & r0 & ~r1 & r2 & r3 & r4 & ~r5 & r6 & ~(r7 | r8 | r9 | r10);
      const m1 = valid & ~(r0 | r1 | r2 | r3) & r4 & ~r5 & r6 & r7 & r8 & ~r9 & r10;
      count += popcnt(m0) + popcnt(m1);
      r0 = r1;
      r1 = r2;
      r2 = r3;
      r3 = r4;
      r4 = r5;
      r5 = r6;
      r6 = r7;
      r7 = r8;
      r8 = r9;
      r9 = r10;
    }
  }
  return count;
}
function penaltyScore(m, t, limit = Infinity) {
  const { size, words, v } = m;
  const adjacent = runsPenaltyVertical(m) + runsPenaltyVertical(t);
  if (adjacent >= limit)
    return adjacent;
  const tail2 = ~(-1 << size - 32 * (words - 1) - 1);
  let boxes = 0;
  let dark2 = 0;
  for (let y = 0; y < size; y++) {
    for (let wi = 0; wi < words; wi++) {
      const a0 = v[y * words + wi];
      dark2 += popcnt(a0);
      if (y === size - 1)
        continue;
      const a1 = v[(y + 1) * words + wi];
      const n0 = wi + 1 < words ? v[y * words + wi + 1] : 0;
      const n1 = wi + 1 < words ? v[(y + 1) * words + wi + 1] : 0;
      const eqV = ~(a0 ^ a1);
      const eqH0 = ~(a0 ^ (a0 >>> 1 | n0 << 31));
      const eqH1 = ~(a1 ^ (a1 >>> 1 | n1 << 31));
      let w = eqV & eqH0 & eqH1;
      if (wi === words - 1)
        w &= tail2;
      boxes += popcnt(w);
    }
  }
  const total = size * size;
  const darkSteps = Math.ceil(Math.max(0, Math.abs(dark2 * 100 - total * 50) - total * 5) / (total * 5));
  const partial = adjacent + 3 * boxes + 10 * darkSteps;
  if (partial >= limit)
    return partial;
  return partial + 40 * (finderPenaltyVertical(m) + finderPenaltyVertical(t));
}
function drawInfo(m, ver, ecc, mask) {
  const size = m.size;
  const bits = formatBits(ecc, mask);
  for (let i = 0; i < 15; i++) {
    const bit2 = bits >> i & 1;
    if (i < 6)
      matSet(m, 8, i, bit2);
    else if (i < 8)
      matSet(m, 8, i + 1, bit2);
    else if (i === 8)
      matSet(m, 7, 8, bit2);
    else
      matSet(m, 14 - i, 8, bit2);
    if (i < 8)
      matSet(m, size - 1 - i, 8, bit2);
    else
      matSet(m, 8, size - 15 + i, bit2);
  }
  matSet(m, 8, size - 8, 1);
  if (ver >= 7) {
    const vbits = versionBits(ver);
    for (let i = 0; i < 18; i++) {
      const bit2 = vbits >> i & 1;
      const x = size - 11 + i % 3;
      const y = i / 3 | 0;
      matSet(m, x, y, bit2);
      matSet(m, y, x, bit2);
    }
  }
}
function buildSymCache(ver) {
  const size = 21 + 4 * (ver - 1);
  const m = mat(size);
  const fun = new Uint8Array(size * size);
  const setF = (x, y, bit2) => {
    matSet(m, x, y, bit2);
    fun[y * size + x] = 1;
  };
  for (const [fx, fy] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7]
  ]) {
    for (let dy = -1; dy < 8; dy++) {
      for (let dx = -1; dx < 8; dx++) {
        const x = fx + dx;
        const y = fy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size)
          continue;
        const on = dx >= 0 && dx < 7 && dy >= 0 && dy < 7 && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || dx > 1 && dx < 5 && dy > 1 && dy < 5);
        setF(x, y, on ? 1 : 0);
      }
    }
  }
  const align = alignmentPatterns(ver);
  for (const ay of align) {
    for (const ax of align) {
      if (fun[ay * size + ax])
        continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const on = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
          setF(ax + dx, ay + dy, on ? 1 : 0);
        }
      }
    }
  }
  for (let i = 0; i < size; i++) {
    if (!fun[6 * size + i])
      setF(i, 6, i % 2 === 0 ? 1 : 0);
    if (!fun[i * size + 6])
      setF(6, i, i % 2 === 0 ? 1 : 0);
  }
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setF(8, i, 0);
      setF(i, 8, 0);
    }
    if (i < 8) {
      setF(size - 1 - i, 8, 0);
      setF(8, size - 1 - i, 0);
    }
  }
  if (ver >= 7) {
    for (let i = 0; i < 18; i++) {
      const x = size - 11 + i % 3;
      const y = i / 3 | 0;
      setF(x, y, 0);
      setF(y, x, 0);
    }
  }
  const planes = [];
  for (let i = 0; i < 8; i++)
    planes.push(mat(size));
  const posBuf = new Uint16Array(size * size);
  let n = 0;
  for (let xOffset = size - 1, dir = -1, y = size - 1; xOffset > 0; xOffset -= 2, dir = -dir) {
    if (xOffset === 6)
      xOffset = 5;
    for (; ; y += dir) {
      for (let j = 0; j < 2; j++) {
        const x = xOffset - j;
        if (fun[y * size + x])
          continue;
        const wi = y * m.words + (x >>> 5);
        posBuf[n++] = wi << 5 | x & 31;
        for (let p = 0, mb = maskBits(x, y); mb; p++, mb >>= 1) {
          if (mb & 1)
            planes[p].v[wi] |= 1 << (x & 31);
        }
      }
      if (y + dir < 0 || y + dir >= size)
        break;
    }
  }
  const pair = new Int32Array(n >>> 1);
  for (let i = 0; i + 1 < n; i += 2) {
    const a = posBuf[i];
    const b = posBuf[i + 1];
    if (a >>> 5 === b >>> 5 && (a & 31) === (b & 31) + 1) {
      pair[i >>> 1] = a >>> 5 << 6 | (b & 31) << 1 | 1;
    }
  }
  const planesT = planes.map((p) => {
    const t = mat(size);
    transposeMat(p, t);
    return t.v;
  });
  return {
    ver,
    tpl: m.v,
    pos: posBuf.slice(0, n),
    pair,
    planes: planes.map((p) => p.v),
    planesT,
    work: [mat(size), mat(size), mat(size), mat(size)]
  };
}
function drawSymbol(ver, ecc, data, maskIdx, test = false) {
  if (symCache === void 0 || symCache.ver !== ver)
    symCache = buildSymCache(ver);
  const { tpl, pos, pair, planes, planesT, work } = symCache;
  const [m, t, cand, candT] = work;
  m.v.set(tpl);
  const need = Math.min(8 * data.length, pos.length);
  for (let i = 0; i < need; i += 2) {
    const two = data[i >>> 3] >>> 6 - (i & 7) & 3;
    if (two === 0)
      continue;
    const pr = pair[i >>> 1];
    if (pr & 1)
      m.v[pr >>> 6] |= two << (pr >>> 1 & 31);
    else {
      if (two & 2) {
        const p = pos[i];
        m.v[p >>> 5] |= 1 << (p & 31);
      }
      if (two & 1) {
        const p = pos[i + 1];
        m.v[p >>> 5] |= 1 << (p & 31);
      }
    }
  }
  let mask = maskIdx;
  if (mask === void 0) {
    transposeMat(m, t);
    let bestScore = Infinity;
    for (let p = 0; p < 8; p++) {
      const pv2 = planes[p];
      const ptv = planesT[p];
      for (let i = 0; i < cand.v.length; i++) {
        cand.v[i] = m.v[i] ^ pv2[i];
        candT.v[i] = t.v[i] ^ ptv[i];
      }
      const score = penaltyScore(cand, candT, bestScore);
      if (score < bestScore) {
        bestScore = score;
        mask = p;
      }
    }
  }
  const pv = planes[mask];
  for (let i = 0; i < m.v.length; i++)
    m.v[i] ^= pv[i];
  if (!test)
    drawInfo(m, ver, ecc, mask);
  return m;
}
function utf8Length(str) {
  let length = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 128)
      length++;
    else if (c < 2048)
      length += 2;
    else if (c < 55296 || c > 57343)
      length += 3;
    else if (c <= 56319 && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 56320 && next <= 57343) {
        length += 4;
        i++;
      } else
        length += 3;
    } else
      length += 3;
  }
  return length;
}
function byteCapacity(ver, ecc) {
  const lengthBits = LENGTH_BITS.byte[Math.floor((ver + 7) / 17)];
  return Math.min((1 << lengthBits) - 1, Math.floor((capacity(ver, ecc).capacity - 4 - lengthBits) / 8));
}
function _isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
function renderRaw(r) {
  const { m, W, map } = r;
  const res = new Array(W);
  const { words, v } = m;
  for (let y = 0; y < W; y++) {
    const my = map[y];
    const row = new Array(W);
    if (my < 0) {
      for (let x = 0; x < W; x++)
        row[x] = false;
    } else {
      const base = my * words;
      for (let x = 0; x < W; x++) {
        const mx = map[x];
        row[x] = mx >= 0 && (v[base + (mx >>> 5)] >>> (mx & 31) & 1) === 1;
      }
    }
    res[y] = row;
  }
  return res;
}
function renderAscii(r) {
  const { m, W, map } = r;
  const { words, v } = m;
  let out = "";
  for (let y = 0; y < W; y += 2) {
    const my0 = map[y];
    const my1 = y + 1 < W ? map[y + 1] : -2;
    const b0 = my0 * words;
    const b1 = my1 * words;
    let acc = 0;
    let n = 0;
    for (let x = 0; x < W; x++) {
      const mx = map[x];
      let g = my1 === -2 ? 1 : 0;
      if (mx >= 0) {
        if (my0 >= 0 && v[b0 + (mx >>> 5)] >>> (mx & 31) & 1)
          g |= 2;
        if (my1 >= 0 && v[b1 + (mx >>> 5)] >>> (mx & 31) & 1)
          g |= 1;
      }
      acc = acc << 2 | g;
      if (++n === 4) {
        out += QUAD[acc];
        acc = 0;
        n = 0;
      }
    }
    for (let i = 0; i < n; i++)
      out += GLYPH[acc >> 2 * (n - 1 - i) & 3];
    out += NL;
  }
  return out;
}
function renderTerm(r) {
  const W = r.W;
  const esc = String.fromCharCode(CTRL[1]);
  const reset = esc + "[0m";
  let out = "";
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      out += dark(r, x, y) ? `${esc}[40m  ${reset}` : `${esc}[1;47m  ${reset}`;
    }
    out += NL;
  }
  return out;
}
function renderSvg(r, optimize) {
  const { m, W, map } = r;
  const { words, v } = m;
  if (svgCache === void 0 || svgCache.W !== W)
    svgCache = { W, cmds: new Array(4 * W) };
  const cmds = svgCache.cmds;
  let out = `<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg">`;
  let pathData = "";
  let prevX = 0;
  let prevY = 0;
  let hasPrev = false;
  for (let y = 0; y < W; y++) {
    const my = map[y];
    if (my < 0)
      continue;
    const base = my * words;
    for (let x = 0; x < W; x++) {
      const mx = map[x];
      if (mx < 0 || !(v[base + (mx >>> 5)] >>> (mx & 31) & 1))
        continue;
      if (!optimize) {
        out += `<rect x="${x}" y="${y}" width="1" height="1" />`;
        continue;
      }
      const dx = x - prevX;
      const dy = y - prevY;
      let cmd;
      if (hasPrev && x >= 10 && dy <= 1 && chars(dx) + 1 <= digits(x) + digits(y)) {
        const k = (2 * dy + 1) * W + dx;
        cmd = cmds[k];
        if (cmd === void 0)
          cmd = cmds[k] = `m${dx} ${dy}h1v1h-1Z`;
      } else {
        let mv;
        if (hasPrev) {
          mv = chars(dx) + chars(dy) <= digits(x) + digits(y) ? `m${dx} ${dy}` : `M${x} ${y}`;
        } else
          mv = `M${x} ${y}`;
        cmd = `${mv}h1v1${x < 10 ? `H${x}` : "h-1"}Z`;
      }
      pathData += cmd;
      prevX = x;
      prevY = y;
      hasPrev = true;
    }
  }
  if (optimize)
    out += `<path d="${pathData}"/>`;
  return out + "</svg>";
}
function renderGif(r) {
  const W = r.W;
  const pixels = W * W;
  const N = 126;
  const fullChunks = Math.floor(pixels / N);
  const tail = pixels % N;
  const out = new Uint8Array(408 + fullChunks * (N + 2) + 2 + tail + 4);
  let p = 0;
  const u16 = (v2) => {
    out[p++] = v2 & 255;
    out[p++] = v2 >>> 8;
  };
  for (const b of [71, 73, 70, 56, 55, 97])
    out[p++] = b;
  u16(W);
  u16(W);
  out[p++] = 246;
  p += 2;
  out[p++] = 255;
  out[p++] = 255;
  out[p++] = 255;
  p += 3 * 127;
  out[p++] = 44;
  p += 4;
  u16(W);
  u16(W);
  out[p++] = 0;
  out[p++] = 7;
  const { m, map } = r;
  const { words, v } = m;
  const row = new Uint8Array(W);
  const src = out.length - 4 - pixels;
  let prevMy = -2;
  for (let y = 0, q = src; y < W; y++, q += W) {
    const my = map[y];
    if (my !== prevMy) {
      prevMy = my;
      row.fill(0);
      if (my >= 0) {
        const base = my * words;
        for (let x = 0; x < W; x++) {
          const mx = map[x];
          if (mx >= 0)
            row[x] = v[base + (mx >>> 5)] >>> (mx & 31) & 1;
        }
      }
    }
    out.set(row, q);
  }
  for (let i = 0, s = src; i < pixels; i += N, s += N) {
    const n = pixels - i < N ? pixels - i : N;
    out[p++] = n + 1;
    out[p++] = 128;
    out.copyWithin(p, s, s + n);
    p += n;
  }
  if (tail === 0) {
    out[p++] = 1;
    out[p++] = 128;
  }
  out[p++] = 1;
  out[p++] = 129;
  out[p++] = 0;
  out[p++] = 59;
  return out;
}
function gifDataUrl(gif) {
  const g = gif;
  let b64;
  if (typeof g.toBase64 === "function")
    b64 = g.toBase64();
  else {
    let bin = "";
    for (let i = 0; i < g.length; i += 8192)
      bin += String.fromCharCode(...g.subarray(i, i + 8192));
    b64 = btoa(bin);
  }
  return "data:image/gif;base64," + b64;
}
function encodeQR(text, output = "raw", opts = {}) {
  asString(text, "text");
  asString(output, "output");
  if (typeof opts !== "object" || opts === null || Array.isArray(opts))
    throw new TypeError(`"opts" expected object, got type=${typeof opts}`);
  let ver = opts.version;
  if (ver !== void 0)
    ver = asVersion(ver);
  const ecc = opts.ecc !== void 0 ? opts.ecc : "medium";
  if (!ECC_LEVELS.includes(ecc))
    err(`invalid ecc=${ecc}`);
  const encoding = opts.encoding !== void 0 ? opts.encoding : detectType(text);
  if (!LENGTH_BITS[encoding])
    err(`invalid encoding=${encoding}`);
  if (encoding !== "byte") {
    const limit = encoding === "numeric" ? 10 : ALPHANUMERIC.length;
    for (let i = 0; i < text.length; i++) {
      const v = ALNUM_VAL[text.charCodeAt(i)];
      if (!(v >= 0 && v < limit)) {
        const ch = String.fromCodePoint(text.codePointAt(i));
        err(`Unknown letter: "${ch}". Allowed: ${ALPHANUMERIC.slice(0, limit)}`);
      }
    }
  }
  if (opts.mask !== void 0 && (asNum(opts.mask, "opts.mask") < 0 || opts.mask > 7))
    err(`invalid mask=${opts.mask}`);
  const textEncoder = opts.textEncoder;
  if (encoding === "byte" && textEncoder === void 0) {
    const maxBytes = byteCapacity(ver === void 0 ? 40 : ver, ecc);
    if (text.length > maxBytes || utf8Length(text) > maxBytes)
      err("Capacity overflow");
  }
  const utf8 = encoding === "byte" ? (textEncoder !== void 0 ? textEncoder : (s) => new TextEncoder().encode(s))(text) : void 0;
  if (utf8 !== void 0 && !_isBytes(utf8))
    throw new TypeError(`"opts.textEncoder" expected Uint8Array, got type=${typeof utf8}`);
  const dataLen = encoding === "byte" ? utf8.length : text.length;
  const encodedBits = encoding === "numeric" ? Math.floor(dataLen / 3) * 10 + [0, 4, 7][dataLen % 3] : encoding === "alphanumeric" ? Math.floor(dataLen / 2) * 11 + dataLen % 2 * 6 : dataLen * 8;
  if (ver === void 0) {
    for (ver = 1; ver <= 40; ver++) {
      const lengthBits = LENGTH_BITS[encoding][Math.floor((ver + 7) / 17)];
      if (dataLen < 1 << lengthBits && 4 + lengthBits + encodedBits <= capacity(ver, ecc).capacity)
        break;
    }
    if (ver > 40)
      err("Capacity overflow");
  } else {
    const lengthBits = LENGTH_BITS[encoding][Math.floor((ver + 7) / 17)];
    if (dataLen >= 1 << lengthBits || 4 + lengthBits + encodedBits > capacity(ver, ecc).capacity)
      err("Capacity overflow");
  }
  const data = encodeData(ver, ecc, text, encoding, utf8);
  const m = drawSymbol(ver, ecc, data, opts.mask);
  const border = opts.border === void 0 ? 2 : asNum(opts.border, "opts.border");
  if (border <= 0)
    throw new RangeError(`invalid border=${border}`);
  const scale = opts.scale === void 0 ? 1 : asNum(opts.scale, "opts.scale");
  if (scale <= 0 || scale > 1024)
    throw new RangeError(`invalid scale factor: ${scale}`);
  const W = (m.size + 2 * border) * scale;
  const maxOutputSize = output === "ascii" || output === "gif" || output === "data-url" ? MAX_COMPACT_OUTPUT_SIZE : MAX_OUTPUT_SIZE;
  if (W > maxOutputSize)
    throw new RangeError(`invalid opts: output is ${W}x${W} (max ${maxOutputSize}), reduce border/scale`);
  const map = new Int32Array(W);
  for (let i = 0; i < W; i++) {
    const f = Math.floor(i / scale) - border;
    map[i] = f >= 0 && f < m.size ? f : -1;
  }
  const r = { m, W, map };
  if (output === "raw")
    return renderRaw(r);
  if (output === "ascii")
    return renderAscii(r);
  if (output === "term")
    return renderTerm(r);
  if (output === "svg")
    return renderSvg(r, opts.optimize === void 0 ? true : opts.optimize);
  if (output === "gif")
    return renderGif(r);
  if (output === "data-url")
    return gifDataUrl(renderGif(r));
  return err(`Unknown output: ${output}`);
}
var MAX_OUTPUT_SIZE, MAX_COMPACT_OUTPUT_SIZE, BYTES, ECC_LEVELS, WORDS_PER_BLOCK, ECC_BLOCKS, EC_CODE, ALPHANUMERIC, MODE_BITS, LENGTH_BITS, GF256, RS_CACHE, RS_TMP, err, ALNUM_VAL, MASK_TABLE, POP16, popcnt, TRANSPOSE_TMP, mat, matGet, matSet, symCache, asNum, asString, dark, CTRL, NL, GLYPH, QUAD, digits, chars, svgCache, qr_default;
var init_qr = __esm({
  "node_modules/qr/index.js"() {
    "use strict";
    MAX_OUTPUT_SIZE = 1024;
    MAX_COMPACT_OUTPUT_SIZE = MAX_OUTPUT_SIZE * 4;
    BYTES = /* @__PURE__ */ (() => {
      const res = [];
      for (let ver = 1; ver <= 40; ver++) {
        let bits = (16 * ver + 128) * ver + 64;
        if (ver >= 2) {
          const align = Math.floor(ver / 7) + 2;
          bits -= (25 * align - 10) * align - 55;
          if (ver >= 7)
            bits -= 36;
        }
        res.push(bits >>> 3);
      }
      return res;
    })();
    ECC_LEVELS = ["low", "medium", "quartile", "high"];
    WORDS_PER_BLOCK = {
      low: [
        7,
        10,
        15,
        20,
        26,
        18,
        20,
        24,
        30,
        18,
        20,
        24,
        26,
        30,
        22,
        24,
        28,
        30,
        28,
        28,
        28,
        28,
        30,
        30,
        26,
        28,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30
      ],
      medium: [
        10,
        16,
        26,
        18,
        24,
        16,
        18,
        22,
        22,
        26,
        30,
        22,
        22,
        24,
        24,
        28,
        28,
        26,
        26,
        26,
        26,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28,
        28
      ],
      quartile: [
        13,
        22,
        18,
        26,
        18,
        24,
        18,
        22,
        20,
        24,
        28,
        26,
        24,
        20,
        30,
        24,
        28,
        28,
        26,
        30,
        28,
        30,
        30,
        30,
        30,
        28,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30
      ],
      high: [
        17,
        28,
        22,
        16,
        22,
        28,
        26,
        26,
        24,
        28,
        24,
        28,
        22,
        24,
        24,
        30,
        28,
        28,
        26,
        28,
        30,
        24,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30
      ]
    };
    ECC_BLOCKS = {
      low: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
      medium: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
      quartile: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
      high: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
    };
    EC_CODE = { low: 1, medium: 0, quartile: 3, high: 2 };
    ALPHANUMERIC = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
    MODE_BITS = { numeric: 1, alphanumeric: 2, byte: 4 };
    LENGTH_BITS = {
      numeric: [10, 12, 14],
      alphanumeric: [9, 11, 13],
      byte: [8, 16, 16]
    };
    GF256 = /* @__PURE__ */ (() => {
      const exp = new Uint8Array(510);
      const log = new Uint8Array(256);
      for (let i = 0, x = 1; i < 255; i++) {
        exp[i] = exp[i + 255] = x;
        log[x] = i;
        x <<= 1;
        if (x & 256)
          x ^= 285;
      }
      return { exp, log };
    })();
    RS_CACHE = [];
    RS_TMP = /* @__PURE__ */ new Int32Array(8);
    err = (msg) => {
      throw new Error(msg);
    };
    ALNUM_VAL = /* @__PURE__ */ (() => {
      const t = new Int8Array(128).fill(-1);
      for (let i = 0; i < ALPHANUMERIC.length; i++)
        t[ALPHANUMERIC.charCodeAt(i)] = i;
      return t;
    })();
    MASK_TABLE = /* @__PURE__ */ (() => {
      const t = new Uint8Array(72);
      for (let y = 0; y < 12; y++)
        for (let x = 0; x < 6; x++)
          t[y * 6 + x] = maskCalc(x, y);
      return t;
    })();
    POP16 = /* @__PURE__ */ (() => {
      const t = new Uint8Array(1 << 16);
      for (let i = 1; i < t.length; i++)
        t[i] = t[i >>> 1] + (i & 1);
      return t;
    })();
    popcnt = (n) => POP16[n & 65535] + POP16[n >>> 16];
    TRANSPOSE_TMP = /* @__PURE__ */ new Int32Array(32);
    mat = (size) => {
      const words = size + 31 >>> 5;
      return { size, words, v: new Int32Array(words * size) };
    };
    matGet = (m, x, y) => m.v[y * m.words + (x >>> 5)] >>> (x & 31) & 1;
    matSet = (m, x, y, bit2) => {
      const i = y * m.words + (x >>> 5);
      const b = 1 << (x & 31);
      m.v[i] = bit2 ? m.v[i] | b : m.v[i] & ~b;
    };
    asNum = (n, title) => {
      if (typeof n !== "number")
        throw new TypeError(`"${title}" expected number, got type=${typeof n}`);
      if (!Number.isSafeInteger(n))
        throw new RangeError(`"${title}" expected safe integer, got ${n}`);
      return n;
    };
    asString = (s, title) => {
      if (typeof s !== "string")
        throw new TypeError(`"${title}" expected string, got type=${typeof s}`);
      return s;
    };
    dark = (r, x, y) => r.map[x] >= 0 && r.map[y] >= 0 && matGet(r.m, r.map[x], r.map[y]) === 1;
    CTRL = [10, 27];
    NL = /* @__PURE__ */ String.fromCharCode(CTRL[0]);
    GLYPH = ["\u2588", "\u2580", "\u2584", " "];
    QUAD = /* @__PURE__ */ (() => {
      const t = [];
      for (let i = 0; i < 256; i++)
        t.push(GLYPH[i >> 6] + GLYPH[i >> 4 & 3] + GLYPH[i >> 2 & 3] + GLYPH[i & 3]);
      return t;
    })();
    digits = (n) => n < 10 ? 1 : n < 100 ? 2 : n < 1e3 ? 3 : n < 1e4 ? 4 : String(n).length;
    chars = (d) => d < 0 ? 1 + digits(-d) : digits(d);
    qr_default = encodeQR;
  }
});

// node_modules/qr/decode.js
function darkToImage(width, height, dk) {
  const data = new Uint8Array(width * height * 4);
  let i = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const color = dk(x, y) ? 0 : 255;
      data[i] = color;
      data[i + 1] = color;
      data[i + 2] = color;
      data[i + 3] = 255;
      i += 4;
    }
  return { width, height, data };
}
function squareToQuad(out, points) {
  const x1 = points[0];
  const y1 = points[1];
  const x2 = points[2];
  const y2 = points[3];
  const x3 = points[4];
  const y3 = points[5];
  const x4 = points[6];
  const y4 = points[7];
  const dx3 = x1 - x2 + x3 - x4;
  const dy3 = y1 - y2 + y3 - y4;
  if (dx3 === 0 && dy3 === 0) {
    out[0] = x2 - x1;
    out[1] = x3 - x2;
    out[2] = x1;
    out[3] = y2 - y1;
    out[4] = y3 - y2;
    out[5] = y1;
    out[6] = 0;
    out[7] = 0;
    out[8] = 1;
    return;
  }
  const dx1 = x2 - x3;
  const dx2 = x4 - x3;
  const dy1 = y2 - y3;
  const dy2 = y4 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const a31 = (dx3 * dy2 - dx2 * dy3) / den;
  const a32 = (dx1 * dy3 - dx3 * dy1) / den;
  out[0] = x2 - x1 + a31 * x2;
  out[1] = x4 - x1 + a32 * x4;
  out[2] = x1;
  out[3] = y2 - y1 + a31 * y2;
  out[4] = y4 - y1 + a32 * y4;
  out[5] = y1;
  out[6] = a31;
  out[7] = a32;
  out[8] = 1;
}
var isLE, cap, EXP, LOG, mul, inv, MAX_IMAGE_SIDE, MAX_ARENA_BYTES, validateSize, FAIL, ECI_ENCODINGS, ECI_DECODERS, NUMERIC_LENGTH_BITS, ALPHANUMERIC_LENGTH_BITS, BYTE_LENGTH_BITS, Payload, dist2, distance, checkVersion, adjugate, ptMul, makePattern, LUMA8, LUMA10, LUMA12, RGB, RGBA, FORMATS, inputFormat, validateOpts, validateImage, copyWords, copyTriples, copyLuma, packQuad, bit, ratio, run, cross, vertical, refinePattern, refineTriple, fitPattern, mapPoint, crossPitch, finderPitch, edgePitch, growFinders, copyPattern, swapSet, siftDown, evalLow, scanRows, snapSize, runDecode, nextTick, runDecodeAsync, _QRScanner;
var init_decode = __esm({
  "node_modules/qr/decode.js"() {
    "use strict";
    init_qr();
    isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
    cap = (value, min, max) => {
      let result = value;
      if (max !== void 0)
        result = Math.min(result, max);
      if (min !== void 0)
        result = Math.max(result, min);
      return result;
    };
    ({ exp: EXP, log: LOG } = GF256);
    mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
    inv = (a) => EXP[255 - LOG[a]];
    MAX_IMAGE_SIDE = 4096;
    MAX_ARENA_BYTES = 64 * 1024 * 1024;
    validateSize = (size, name) => {
      if (!Number.isSafeInteger(size.width) || !Number.isSafeInteger(size.height))
        throw new TypeError(`${name} expected safe integer width and height`);
      if (size.width <= 0 || size.height <= 0)
        throw new RangeError(`${name} expected positive width and height`);
      if (size.width > MAX_IMAGE_SIDE || size.height > MAX_IMAGE_SIDE)
        throw new RangeError(`${name} expected width and height <= ${MAX_IMAGE_SIDE}, got ${size.width}x${size.height}`);
      return size.width * size.height;
    };
    FAIL = Object.freeze({
      data: Object.freeze(new Error("data")),
      dimension: Object.freeze(new Error("dimension")),
      finder: Object.freeze(new Error("finder")),
      format: Object.freeze(new Error("format")),
      alignment: Object.freeze(new Error("alignment")),
      rs: Object.freeze(new Error("rs")),
      timing: Object.freeze(new Error("timing")),
      version: Object.freeze(new Error("version"))
    });
    ECI_ENCODINGS = {
      1: "iso-8859-1",
      2: "ibm437",
      3: "iso-8859-1",
      4: "iso-8859-2",
      5: "iso-8859-3",
      6: "iso-8859-4",
      7: "iso-8859-5",
      8: "iso-8859-6",
      9: "iso-8859-7",
      10: "iso-8859-8",
      11: "iso-8859-9",
      13: "iso-8859-11",
      15: "iso-8859-13",
      16: "iso-8859-14",
      17: "iso-8859-15",
      18: "iso-8859-16",
      20: "shift-jis",
      21: "windows-1250",
      22: "windows-1251",
      23: "windows-1252",
      24: "windows-1256",
      25: "utf-16be",
      26: "utf-8",
      28: "big5",
      29: "gbk",
      30: "euc-kr"
    };
    ECI_DECODERS = {};
    for (const [id, name] of Object.entries(ECI_ENCODINGS)) {
      try {
        ECI_DECODERS[+id] = new TextDecoder(name);
      } catch {
        ECI_DECODERS[+id] = void 0;
      }
    }
    NUMERIC_LENGTH_BITS = Uint8Array.of(10, 12, 14);
    ALPHANUMERIC_LENGTH_BITS = Uint8Array.of(9, 11, 13);
    BYTE_LENGTH_BITS = Uint8Array.of(8, 16, 16);
    Payload = {
      create() {
        const bytes = new Uint8Array(0);
        const views = [];
        let state;
        const read = (bits) => {
          const start = state.position;
          if (start + bits > state.dataLen * 8)
            return -1;
          const data = state.data;
          const byte = start >> 3;
          const window2 = data[byte] << 16 | data[byte + 1] << 8 | data[byte + 2];
          state.position = start + bits;
          return window2 >> 24 - (start & 7) - bits & (1 << bits) - 1;
        };
        state = { position: 0, data: new Uint8Array(0), dataLen: 0, bytes, read, views };
        return state;
      },
      decode(state, data, dataLen, version2, deferText = false) {
        state.position = 0;
        state.data = data;
        state.dataLen = dataLen;
        const read = state.read;
        const cls = version2 < 10 ? 0 : version2 < 27 ? 1 : 2;
        let eci = 26;
        let res = "";
        const parts = deferText ? [] : void 0;
        while (state.position + 4 <= dataLen * 8) {
          const mode = read(4);
          if (!mode)
            break;
          if (mode === 7) {
            const b0 = read(8);
            if (b0 < 0)
              return FAIL.data;
            if ((b0 & 128) === 0)
              eci = b0;
            else {
              const len = (b0 & 192) === 128 ? 8 : 16;
              const value = read(len);
              if (value < 0)
                return FAIL.data;
              eci = (b0 & (len === 8 ? 63 : 31)) << len;
              eci |= value;
            }
            continue;
          }
          if (mode === 1) {
            let length = read(NUMERIC_LENGTH_BITS[cls]);
            if (length < 0)
              return FAIL.data;
            for (; length >= 3; length -= 3) {
              const value = read(10);
              if (value < 0 || value >= 1e3)
                return FAIL.data;
              res += String(value).padStart(3, "0");
            }
            if (length) {
              const value = read(length === 2 ? 7 : 4);
              if (value < 0 || value >= 10 ** length)
                return FAIL.data;
              res += String(value).padStart(length, "0");
            }
          } else if (mode === 2) {
            let length = read(ALPHANUMERIC_LENGTH_BITS[cls]);
            if (length < 0)
              return FAIL.data;
            for (; length >= 2; length -= 2) {
              const value = read(11);
              if (value < 0 || value >= 45 * 45)
                return FAIL.data;
              res += ALPHANUMERIC[value / 45 | 0] + ALPHANUMERIC[value % 45];
            }
            if (length) {
              const value = read(6);
              if (value < 0 || value >= 45)
                return FAIL.data;
              res += ALPHANUMERIC[value];
            }
          } else if (mode === 4) {
            const length = read(BYTE_LENGTH_BITS[cls]);
            if (length < 0 || state.position + 8 * length > dataLen * 8)
              return FAIL.data;
            if (parts) {
              const segment = new Uint8Array(length);
              for (let i = 0; i < length; i++)
                segment[i] = read(8);
              if (res)
                parts.push(res);
              parts.push([segment, eci]);
              res = "";
            } else {
              const encoding = ECI_ENCODINGS[eci];
              if (!encoding)
                return FAIL.data;
              if (state.bytes.length < dataLen) {
                state.bytes = new Uint8Array(dataLen);
                state.views.length = 0;
              }
              const view = state.views[length] ?? (state.views[length] = new Uint8Array(state.bytes.buffer, 0, length));
              const decoder = ECI_DECODERS[eci] || new TextDecoder(encoding);
              for (let i = 0; i < length; i++)
                state.bytes[i] = read(8);
              res += decoder.decode(view);
            }
          } else
            return FAIL.data;
        }
        if (!parts)
          return res;
        if (res)
          parts.push(res);
        return parts;
      },
      finish(decoded, textDecoder) {
        if (typeof decoded === "string")
          return decoded;
        if (!textDecoder)
          throw new Error("text decoder");
        let res = "";
        for (const part of decoded)
          res += typeof part === "string" ? part : textDecoder(part[0], part[1]);
        return res;
      }
    };
    dist2 = (pts, a, b) => (pts[a] - pts[b]) ** 2 + (pts[a + 1] - pts[b + 1]) ** 2;
    distance = (first, second) => Math.hypot(second.x - first.x, second.y - first.y);
    checkVersion = (m, size) => {
      const ver = (size - 17) / 4;
      if (ver < 7)
        return true;
      let v1 = 0;
      let v2 = 0;
      for (let i = 0; i < 18; i++) {
        const x = size - 11 + i % 3;
        const y = i / 3 | 0;
        v1 |= m[y * size + x] << i;
        v2 |= m[x * size + y] << i;
      }
      const expected = versionBits(ver);
      const d1 = popcnt(expected ^ v1);
      const d2 = popcnt(expected ^ v2);
      return d1 <= 3 || d2 <= 3;
    };
    adjugate = (o, m) => {
      for (let i = 0; i < 9; i++) {
        const r = i / 3 | 0;
        const c = i % 3;
        const r1 = (c + 1) % 3 * 3;
        const r2 = (c + 2) % 3 * 3;
        const c1 = (r + 1) % 3;
        const c2 = (r + 2) % 3;
        o[i] = m[r1 + c1] * m[r2 + c2] - m[r1 + c2] * m[r2 + c1];
      }
    };
    ptMul = (o, a, b) => {
      for (let r = 0; r < 9; r += 3) {
        const a0 = a[r];
        const a1 = a[r + 1];
        const a2 = a[r + 2];
        for (let c = 0; c < 3; c++)
          o[r + c] = a0 * b[c] + a1 * b[c + 3] + a2 * b[c + 6];
      }
    };
    makePattern = () => ({ x: 0.1, y: 0.1, ms: 0.1 });
    LUMA8 = { step: 1, bits: 8 };
    LUMA10 = { step: 2, bits: 10 };
    LUMA12 = { step: 2, bits: 12 };
    RGB = { step: 3, bits: 8 };
    RGBA = { step: 4, bits: 8 };
    FORMATS = {
      RGB,
      RGBA,
      RGBX: RGBA,
      BGRA: RGBA,
      BGRX: RGBA,
      I420: LUMA8,
      I420A: LUMA8,
      I422: LUMA8,
      I444: LUMA8,
      NV12: LUMA8,
      I420P10: LUMA10,
      I420P12: LUMA12
    };
    inputFormat = (format) => FORMATS[format];
    validateOpts = (opts) => {
      if (opts === null || typeof opts !== "object" || Array.isArray(opts))
        throw new TypeError(`"opts" expected object, got type=${typeof opts}`);
      if (opts.format !== void 0 && !inputFormat(opts.format))
        throw new TypeError(`invalid opts.format=${opts.format} (${typeof opts.format})`);
      if (opts.effort !== void 0 && opts.effort !== Infinity && (!Number.isSafeInteger(opts.effort) || opts.effort < 1))
        throw new TypeError(`invalid opts.effort=${opts.effort} (${typeof opts.effort})`);
      if (opts.timeLimit !== void 0 && opts.timeLimit !== Infinity && (typeof opts.timeLimit !== "number" || !Number.isFinite(opts.timeLimit) || opts.timeLimit < 0))
        throw new TypeError(`invalid opts.timeLimit=${opts.timeLimit} (${typeof opts.timeLimit})`);
      if (opts.nativeLimit !== void 0 && opts.nativeLimit !== Infinity && (typeof opts.nativeLimit !== "number" || !Number.isFinite(opts.nativeLimit) || opts.nativeLimit < 0))
        throw new TypeError(`invalid opts.nativeLimit=${opts.nativeLimit} (${typeof opts.nativeLimit})`);
      for (const name of ["textDecoder", "pointsOnDetect", "imageOnResult", "imageOnBitmap"])
        if (opts[name] !== void 0 && typeof opts[name] !== "function")
          throw new TypeError(`invalid opts.${name}=${opts[name]} (${typeof opts[name]})`);
    };
    validateImage = (img, named, layout, capacity2) => {
      const px = validateSize(img, '"img"');
      if (capacity2 && (img.width > capacity2.width || img.height > capacity2.height))
        throw new RangeError(`"img" expected dimensions <= ${capacity2.width}x${capacity2.height}, got ${img.width}x${img.height}`);
      const data = img.data;
      if (!(data instanceof Uint8Array || data instanceof Uint8ClampedArray))
        throw new TypeError(`"img.data" expected Uint8Array or Uint8ClampedArray, got ${typeof data}`);
      const bytes = data;
      let format;
      if (named !== void 0) {
        format = inputFormat(named);
        if (!format)
          throw new TypeError(`invalid opts.format=${named} (${typeof named})`);
        if (layout) {
          const { offset, stride } = layout;
          const row = format.step * img.width;
          const end = offset + (img.height - 1) * stride + row;
          if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(stride) || offset < 0 || stride < row || end > bytes.length)
            throw new RangeError(`"img.data" expected valid offset/stride for format=${named}, got offset=${offset}, stride=${stride}, length=${bytes.length}`);
        } else {
          const expected = format.step * px;
          const planar = format.step <= 2;
          if (planar && bytes.length < expected || !planar && bytes.length !== expected)
            throw new RangeError(`"img.data" expected ${planar ? "at least " : ""}${expected} bytes for format=${named}, got ${bytes.length}`);
        }
      } else if (bytes.length === 3 * px)
        format = RGB;
      else if (bytes.length === 4 * px)
        format = RGBA;
      else
        throw new RangeError(`"img.data" expected ${3 * px} or ${4 * px} bytes without opts.format, got ${bytes.length}`);
      return format;
    };
    copyWords = (out, data, byteStart, n) => {
      const words = new Int32Array(data.buffer, byteStart, n);
      let i = 0;
      for (; i + 3 < n; i += 4) {
        const p = words[i];
        const q = words[i + 1];
        const r = words[i + 2];
        const s = words[i + 3];
        out[i] = (p & 255) + (p >>> 7 & 510) + (p >>> 16 & 255) >> 2;
        out[i + 1] = (q & 255) + (q >>> 7 & 510) + (q >>> 16 & 255) >> 2;
        out[i + 2] = (r & 255) + (r >>> 7 & 510) + (r >>> 16 & 255) >> 2;
        out[i + 3] = (s & 255) + (s >>> 7 & 510) + (s >>> 16 & 255) >> 2;
      }
      for (; i < n; i++) {
        const p = words[i];
        out[i] = (p & 255) + (p >>> 7 & 510) + (p >>> 16 & 255) >> 2;
      }
    };
    copyTriples = (out, data, byteStart, n) => {
      const words = new Int32Array(data.buffer, byteStart, 3 * n >> 2);
      let i = 0;
      let w = 0;
      for (; i + 3 < n; i += 4, w += 3) {
        const a = words[w];
        const b = words[w + 1];
        const c = words[w + 2];
        out[i] = (a & 255) + (a >>> 7 & 510) + (a >>> 16 & 255) >> 2;
        out[i + 1] = (a >>> 24) + ((b & 255) << 1) + (b >>> 8 & 255) >> 2;
        out[i + 2] = (b >>> 16 & 255) + (b >>> 23 & 510) + (c & 255) >> 2;
        out[i + 3] = (c >>> 8 & 255) + (c >>> 15 & 510) + (c >>> 24) >> 2;
      }
      for (let src = byteStart - data.byteOffset + i * 3; i < n; i++, src += 3)
        out[i] = data[src] + 2 * data[src + 1] + data[src + 2] >> 2;
    };
    copyLuma = (out, maxSize, img, named, layout) => {
      const { step, bits } = validateImage(img, named, layout, maxSize);
      const { width, height, data } = img;
      const stride = layout?.stride || width * step;
      const offset = layout?.offset || 0;
      if (data === out && !offset && stride === width && step === 1)
        return;
      if (step === 4 && isLE && stride === width * 4 && (data.byteOffset + offset & 3) === 0) {
        copyWords(out, data, data.byteOffset + offset, width * height);
        return;
      }
      if (step === 3 && isLE && stride === width * 3 && (data.byteOffset + offset & 3) === 0) {
        copyTriples(out, data, data.byteOffset + offset, width * height);
        return;
      }
      if (step === 1 && stride === width) {
        out.set(data.subarray(offset, offset + width * height));
        return;
      }
      for (let y = 0; y < height; y++) {
        let src = offset + y * stride;
        let dst = y * width;
        if (step === 1)
          out.set(data.subarray(src, src + width), dst);
        else if (step === 2)
          for (let x = 0; x < width; x++) {
            out[dst++] = (data[src] | data[src + 1] << 8) >>> bits - 8;
            src += step;
          }
        else
          for (let x = 0; x < width; x++) {
            out[dst++] = data[src] + 2 * data[src + 1] + data[src + 2] >> 2;
            src += step;
          }
      }
    };
    packQuad = (quad, x0, y0, x1, y1, x2, y2, x3, y3) => {
      quad[0] = x0;
      quad[1] = y0;
      quad[2] = x1;
      quad[3] = y1;
      quad[4] = x2;
      quad[5] = y2;
      quad[6] = x3;
      quad[7] = y3;
    };
    bit = (layer, x, y) => {
      if (x < 0 || y < 0 || x >= layer.width || y >= layer.height)
        return -1;
      return layer.bitmap[y * layer.words + (x >>> 5)] >>> (x & 31) & 1;
    };
    ratio = (a, b, c, d, e) => {
      const total = a + b + c + d + e;
      if (total < 7)
        return 0;
      const lo = total;
      const hi = 3 * total;
      return lo < 14 * a && 14 * a < hi && lo < 14 * b && 14 * b < hi && hi < 14 * c && 14 * c < 9 * total && lo < 14 * d && 14 * d < hi && lo < 14 * e && 14 * e < hi ? total / 7 : 0;
    };
    run = (layer, x, y, dx, dy, color, cap2) => {
      let n = 0;
      if (dy) {
        if (x < 0 || x >= layer.width)
          return 0;
        const bitmap = layer.bitmap;
        const words = layer.words;
        const height = layer.height;
        const mask = 1 << (x & 31);
        const want = color ? mask : 0;
        let pos = y * words + (x >>> 5);
        while (y >= 0 && y < height && (bitmap[pos] & mask) === want && n <= cap2) {
          n++;
          y += dy;
          pos += dy * words;
        }
        return n;
      }
      if (y < 0 || y >= layer.height)
        return 0;
      const row = y * layer.words;
      while (x >= 0 && x < layer.width && n <= cap2) {
        const shift = x & 31;
        const stops = color ? ~layer.bitmap[row + (x >>> 5)] : layer.bitmap[row + (x >>> 5)];
        const w = dx > 0 ? stops >> shift : stops << 31 - shift;
        const span = dx > 0 ? Math.min(32 - shift, layer.width - x) : shift + 1;
        const first = !w ? 32 : dx > 0 ? 31 - Math.clz32(w & -w) : Math.clz32(w);
        const len = Math.min(first, span);
        n += len;
        x += dx * len;
        if (first < span)
          break;
      }
      return Math.min(n, Math.floor(cap2) + 1);
    };
    cross = (layer, cx, cy, dx, dy, maxMs, inverted, measure = false) => {
      const center = +!inverted;
      const side = +inverted;
      let back = run(layer, cx, cy, -dx, -dy, center, Infinity);
      const forward = run(layer, cx + dx, cy + dy, dx, dy, center, Infinity);
      const r2 = back + forward;
      if (r2 < 2)
        return -1;
      const r1 = run(layer, cx - dx * back, cy - dy * back, -dx, -dy, side, maxMs);
      if (r1 >= r2)
        return -1;
      back += r1;
      const r0 = run(layer, cx - dx * back, cy - dy * back, -dx, -dy, center, maxMs);
      if (r0 >= r2)
        return -1;
      back += r0;
      const start = (dx ? cx : cy) - back;
      let ahead = 1 + forward;
      const r3 = run(layer, cx + dx * ahead, cy + dy * ahead, dx, dy, side, maxMs);
      if (r3 >= r2)
        return -1;
      ahead += r3;
      const r4 = run(layer, cx + dx * ahead, cy + dy * ahead, dx, dy, center, maxMs);
      if (!ratio(r0, r1, r2, r3, r4))
        return -1;
      return measure ? (r0 + r1 + r2 + r3 + r4) / 7 : start + 1 + r0 + r1 + r2 / 2;
    };
    vertical = (layer, pattern, inverted, measure = false) => {
      const limit = 3 * pattern.ms;
      return cross(layer, Math.round(pattern.x), Math.round(pattern.y), 0, 1, limit, inverted, measure);
    };
    refinePattern = (layer, pattern, inverted) => {
      const y = vertical(layer, pattern, inverted);
      if (y < 0)
        return -1;
      const limit = 3 * pattern.ms;
      const x = cross(layer, Math.round(pattern.x), Math.round(y), 1, 0, limit, inverted);
      if (x < 0)
        return -1;
      const movement = Math.abs(x - pattern.x) + Math.abs(y - pattern.y);
      pattern.x = x;
      pattern.y = y;
      return movement;
    };
    refineTriple = (layer, triple) => {
      const tl = refinePattern(layer, triple.tl, triple.inverted);
      if (tl < 0)
        return false;
      const tr = refinePattern(layer, triple.tr, triple.inverted);
      if (tr < 0)
        return false;
      const bl = refinePattern(layer, triple.bl, triple.inverted);
      return bl >= 0 && tl + tr + bl > 0;
    };
    fitPattern = (layer, pattern, inverted) => {
      const luma = layer.luma;
      const fit = (axis) => {
        const center = axis ? pattern.y : pattern.x;
        const other = axis ? pattern.x : pattern.y;
        const radius = Math.ceil(pattern.ms);
        const lo = Math.round(center) - radius;
        const hi = Math.round(center) + radius;
        let best = center;
        let bestScore = -Infinity;
        for (let candidate = lo; candidate <= hi; candidate++)
          for (let scale = 5; scale <= 15; scale += 2) {
            const pitch = pattern.ms * scale / 10;
            const crossRadius = Math.round(pitch / 2);
            const side = Math.ceil(3.5 * pitch);
            let dark2 = 0;
            let darkCount = 0;
            let light = 0;
            let lightCount = 0;
            for (let along = -side; along <= side; along++) {
              const module2 = Math.abs(along / pitch);
              const expectedDark = module2 < 1.5 || module2 >= 2.5;
              for (let across = -crossRadius; across <= crossRadius; across++) {
                const x = Math.round(axis ? other + across : candidate + along);
                const y = Math.round(axis ? candidate + along : other + across);
                if (x < 0 || y < 0 || x >= layer.width || y >= layer.height)
                  continue;
                const value = luma[y * layer.width + x];
                if (expectedDark) {
                  dark2 += value;
                  darkCount++;
                } else {
                  light += value;
                  lightCount++;
                }
              }
            }
            let score = light / lightCount - dark2 / darkCount;
            if (inverted)
              score = -score;
            if (score > bestScore) {
              best = candidate;
              bestScore = score;
            }
          }
        return best;
      };
      pattern.x = fit(0);
      pattern.y = fit(1);
    };
    mapPoint = (map, x, y) => {
      const den = map[6] * x + map[7] * y + map[8];
      return {
        x: (map[0] * x + map[1] * y + map[2]) / den,
        y: (map[3] * x + map[4] * y + map[5]) / den
      };
    };
    crossPitch = (layer, pattern, inverted) => {
      const pitch = vertical(layer, pattern, inverted, true);
      return pitch < 0 ? 0 : pitch;
    };
    finderPitch = (layer, pattern) => {
      const vertical2 = crossPitch(layer, pattern, false);
      return vertical2 ? Math.sqrt(pattern.ms * vertical2) : 0;
    };
    edgePitch = (layer, first, second, inverted) => {
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const length = distance(first, second);
      if (!length)
        return 0;
      const pitch = (pattern) => {
        const vertical2 = crossPitch(layer, pattern, inverted);
        if (!vertical2)
          return 0;
        return Math.sqrt((dx / length * pattern.ms) ** 2 + (dy / length * vertical2) ** 2);
      };
      const firstPitch = pitch(first);
      const secondPitch = pitch(second);
      return firstPitch && secondPitch ? (firstPitch + secondPitch) / 2 : 0;
    };
    growFinders = (layer) => {
      const centers = Math.ceil(layer.width / 7) * Math.ceil(layer.height / 7);
      const count = layer.inverted.length;
      if (count >= centers)
        throw new Error(`finder storage exhausted at ${layer.width}x${layer.height}`);
      const records = Math.min(centers, count * 2);
      const patterns = new Float64Array(records * 4);
      patterns.set(layer.patterns);
      const inverted = new Uint8Array(records);
      inverted.set(layer.inverted);
      layer.patterns = patterns;
      layer.inverted = inverted;
      return patterns;
    };
    copyPattern = (layer, index, out) => {
      const pos = index * 4;
      out.x = layer.patterns[pos];
      out.y = layer.patterns[pos + 1];
      out.ms = layer.patterns[pos + 2];
    };
    swapSet = (layer, a, b) => {
      const sets = layer.sets;
      const ap = a * 5;
      const bp = b * 5;
      for (let i = 0; i < 5; i++) {
        const value = sets[ap + i];
        sets[ap + i] = sets[bp + i];
        sets[bp + i] = value;
      }
    };
    siftDown = (layer, end) => {
      const sets = layer.sets;
      for (let index = 0; ; ) {
        const left = index * 2 + 1;
        if (left >= end)
          return;
        const right = left + 1;
        const child = right < end && sets[right * 5] > sets[left * 5] ? right : left;
        if (sets[index * 5] >= sets[child * 5])
          return;
        swapSet(layer, index, child);
        index = child;
      }
    };
    evalLow = (poly, offset, length, x) => {
      let value = 0;
      for (let i = length - 1; i >= 0; i--)
        value = mul(value, x) ^ poly[offset + i];
      return value;
    };
    scanRows = {
      // Downsample two source rows into one pyramid row with a 2x2 box filter.
      resize(src, dst, width, dstWidth, from, to) {
        if (isLE && (width & 3) === 0 && (dstWidth & 1) === 0 && (src.byteOffset & 3) === 0) {
          const words = new Int32Array(src.buffer, src.byteOffset, width * (to << 1) >> 2);
          const wordsPerRow = width >> 2;
          const pairs = dstWidth >> 1;
          for (let y = from; y < to; y++) {
            const w0 = (y << 1) * wordsPerRow;
            const w1 = w0 + wordsPerRow;
            let dstPos = y * dstWidth;
            for (let k = 0; k < pairs; k++) {
              const a = words[w0 + k];
              const b = words[w1 + k];
              const sum = (a & 16711935) + (b & 16711935) + (a >>> 8 & 16711935) + (b >>> 8 & 16711935);
              dst[dstPos] = (sum & 65535) + 2 >> 2;
              dst[dstPos + 1] = (sum >>> 16) + 2 >> 2;
              dstPos += 2;
            }
          }
          return;
        }
        for (let y = from; y < to; y++) {
          let srcPos = (y << 1) * width;
          let dstPos = y * dstWidth;
          for (let x = 0; x < dstWidth; x++) {
            dst[dstPos++] = src[srcPos] + src[srcPos + 1] + src[srcPos + width] + src[srcPos + width + 1] + 2 >> 2;
            srcPos += 2;
          }
        }
      },
      // Compute one local threshold per 8x8 block, including low-contrast predecessor propagation.
      blocks(layer, from, to) {
        const brightness = layer.luma;
        const block = 8;
        const bWidth = layer.blockWidth;
        const maxY = layer.height - block;
        const maxX = layer.width - block;
        const blocks = layer.blocks;
        for (let y = from; y < to; y++) {
          const yPos = cap(y * block, 0, maxY);
          for (let x = 0; x < bWidth; x++) {
            const xPos = cap(x * block, 0, maxX);
            let sum = 0;
            let min = 255;
            let max = 0;
            let pos = yPos * layer.width + xPos;
            for (let yy = 0; yy < block; yy++) {
              const p0 = brightness[pos];
              const p1 = brightness[pos + 1];
              const p2 = brightness[pos + 2];
              const p3 = brightness[pos + 3];
              const p4 = brightness[pos + 4];
              const p5 = brightness[pos + 5];
              const p6 = brightness[pos + 6];
              const p7 = brightness[pos + 7];
              sum += p0 + p1 + p2 + p3 + p4 + p5 + p6 + p7;
              if (p0 < min)
                min = p0;
              if (p1 < min)
                min = p1;
              if (p2 < min)
                min = p2;
              if (p3 < min)
                min = p3;
              if (p4 < min)
                min = p4;
              if (p5 < min)
                min = p5;
              if (p6 < min)
                min = p6;
              if (p7 < min)
                min = p7;
              if (p0 > max)
                max = p0;
              if (p1 > max)
                max = p1;
              if (p2 > max)
                max = p2;
              if (p3 > max)
                max = p3;
              if (p4 > max)
                max = p4;
              if (p5 > max)
                max = p5;
              if (p6 > max)
                max = p6;
              if (p7 > max)
                max = p7;
              pos += layer.width;
            }
            let average = Math.floor(sum / block ** 2);
            if (max - min <= 24) {
              average = min / 2;
              if (y > 0 && x > 0) {
                const top = blocks[(y - 1) * bWidth + x];
                const left = blocks[y * bWidth + x - 1];
                const topLeft = blocks[(y - 1) * bWidth + x - 1];
                const previous = (2 * top + left + topLeft) / 4;
                if (min < previous)
                  average = previous;
              }
            }
            blocks[bWidth * y + x] = average >>> 0;
          }
        }
      },
      // Smooth block thresholds and write their 8x8 binary pixels into the packed bitmap.
      bitmap(layer, from, to) {
        const brightness = layer.luma;
        const block = 8;
        const bWidth = layer.blockWidth;
        const bHeight = layer.blockHeight;
        const maxY = layer.height - block;
        const maxX = layer.width - block;
        const blocks = layer.blocks;
        const lumaWords = (layer.width & 3) === 0 ? layer.lumaWords : void 0;
        for (let y = from; y < to; y++) {
          const yPos = cap(y * block, 0, maxY);
          const top = cap(y, 2, bHeight - 3);
          const row = bWidth * (top - 2);
          let c0 = blocks[row] + blocks[row + bWidth] + blocks[row + 2 * bWidth];
          c0 += blocks[row + 3 * bWidth] + blocks[row + 4 * bWidth];
          let c1 = blocks[row + 1] + blocks[row + 1 + bWidth] + blocks[row + 1 + 2 * bWidth];
          c1 += blocks[row + 1 + 3 * bWidth] + blocks[row + 1 + 4 * bWidth];
          let c2 = blocks[row + 2] + blocks[row + 2 + bWidth] + blocks[row + 2 + 2 * bWidth];
          c2 += blocks[row + 2 + 3 * bWidth] + blocks[row + 2 + 4 * bWidth];
          let c3 = blocks[row + 3] + blocks[row + 3 + bWidth] + blocks[row + 3 + 2 * bWidth];
          c3 += blocks[row + 3 + 3 * bWidth] + blocks[row + 3 + 4 * bWidth];
          let c4 = blocks[row + 4] + blocks[row + 4 + bWidth] + blocks[row + 4 + 2 * bWidth];
          c4 += blocks[row + 4 + 3 * bWidth] + blocks[row + 4 + 4 * bWidth];
          let sum = c0 + c1 + c2 + c3 + c4;
          for (let x = 0; x < bWidth; x++) {
            const xPos = cap(x * block, 0, maxX);
            if (x > 2 && x <= bWidth - 3) {
              const col = row + x + 2;
              c0 = c1;
              c1 = c2;
              c2 = c3;
              c3 = c4;
              c4 = blocks[col] + blocks[col + bWidth] + blocks[col + 2 * bWidth];
              c4 += blocks[col + 3 * bWidth] + blocks[col + 4 * bWidth];
              sum = c0 + c1 + c2 + c3 + c4;
            }
            const average = sum / 25;
            const cut = Math.floor(average);
            layer.cuts[y * bWidth + x] = cut;
            let pos = yPos * layer.width + xPos;
            const shift = xPos & 31;
            let word = yPos * layer.words + (xPos >>> 5);
            const lowMask = 255 << shift;
            const swar = lumaWords !== void 0 && (pos & 3) === 0 && cut >= 0;
            const lanes = cut + 256 << 16 | cut + 256;
            for (let yy = 0; yy < block; yy++) {
              let value = 0;
              if (swar) {
                const w0 = lumaWords[pos >> 2];
                const w1 = lumaWords[(pos >> 2) + 1];
                const a = lanes - (w0 & 16711935);
                const b = lanes - (w0 >>> 8 & 16711935);
                const c = lanes - (w1 & 16711935);
                const d = lanes - (w1 >>> 8 & 16711935);
                value = a >>> 8 & 1 | b >>> 7 & 2 | a >>> 22 & 4 | b >>> 21 & 8 | c >>> 4 & 16 | d >>> 3 & 32 | c >>> 18 & 64 | d >>> 17 & 128;
              } else {
                for (let xx = 0; xx < block; xx++)
                  value |= +(brightness[pos + xx] <= average) << xx;
              }
              layer.bitmap[word] = layer.bitmap[word] & ~lowMask | value << shift;
              if (shift > 24) {
                const highMask = (1 << shift - 24) - 1;
                layer.bitmap[word + 1] = layer.bitmap[word + 1] & ~highMask | value >>> 32 - shift;
              }
              pos += layer.width;
              word += layer.words;
            }
          }
        }
      },
      // Find and merge horizontally seeded finder crosses in every second row.
      find(layer, from, to) {
        const width = layer.width;
        const words = layer.words;
        const bitmap = layer.bitmap;
        for (let y = from; y < to; y += 2) {
          let r0 = 0;
          let r1 = 0;
          let r2 = 0;
          let r3 = 0;
          let r4 = 0;
          let runs = 0;
          let at = y * words;
          let word = bitmap[at];
          let shift = 0;
          let previous = (word & 1) === 1;
          for (let x = 0; x < width; ) {
            let length = 0;
            for (; ; ) {
              const stops = previous ? ~word : word;
              const w = stops >> shift;
              const span = Math.min(32 - shift, width - x);
              const first = !w ? 32 : 31 - Math.clz32(w & -w);
              const len = Math.min(first, span);
              length += len;
              x += len;
              shift += len;
              if (first < span || x >= width)
                break;
              word = bitmap[++at];
              shift = 0;
            }
            r0 = r1;
            r1 = r2;
            r2 = r3;
            r3 = r4;
            r4 = length;
            runs++;
            const black = previous;
            previous = !previous;
            candidate: {
              if ((runs | 0) < 5 || r2 <= r1 || r2 <= r3)
                break candidate;
              const inverted = !black;
              const ms = ratio(r0, r1, r2, r3, r4);
              if (!ms)
                break candidate;
              const start = (x | 0) - r0 - r1 - r2 - r3 - r4;
              const cx = Math.round(start + r0 + r1 + r2 / 2);
              const limit = ms * 3;
              const cy = cross(layer, cx, y | 0, 0, 1, limit, inverted);
              if (cy < 0)
                break candidate;
              const refinedX = cross(layer, cx, Math.round(cy), 1, 0, limit, inverted);
              if (refinedX < 0)
                break candidate;
              let patterns = layer.patterns;
              const polarity = +inverted;
              for (let i = 0; i < layer.patternCount; i++) {
                const pos2 = i * 4;
                if ((layer.inverted[i] & 1) !== polarity || // Merge observations within two modules of the same finder center.
                Math.abs(patterns[pos2] - refinedX) >= 2 * ms || Math.abs(patterns[pos2 + 1] - cy) >= 2 * ms)
                  continue;
                const count = patterns[pos2 + 3] + 1;
                patterns[pos2] = (patterns[pos2] * patterns[pos2 + 3] + refinedX) / count;
                patterns[pos2 + 1] = (patterns[pos2 + 1] * patterns[pos2 + 3] + cy) / count;
                patterns[pos2 + 2] = (patterns[pos2 + 2] * patterns[pos2 + 3] + ms) / count;
                patterns[pos2 + 3] = count;
                break candidate;
              }
              const index = layer.patternCount++;
              const pos = index * 4;
              if (pos + 3 >= patterns.length)
                patterns = growFinders(layer);
              patterns[pos] = refinedX;
              patterns[pos + 1] = cy;
              patterns[pos + 2] = ms;
              patterns[pos + 3] = 1;
              layer.inverted[index] = polarity;
            }
          }
        }
      }
    };
    snapSize = (estimate) => Math.round((estimate - 17) / 4) * 4 + 17 | 0;
    runDecode = (walk) => {
      let step = walk.next();
      while (!step.done)
        step = walk.next(0);
      return step.value;
    };
    nextTick = () => {
      const host = globalThis;
      if (typeof host.scheduler?.yield === "function")
        return host.scheduler.yield();
      return new Promise((resolve) => host.setTimeout(resolve, 0));
    };
    runDecodeAsync = async (walk, timeLimit) => {
      const tick = Math.min(timeLimit, 8);
      let started = Date.now();
      try {
        let step = walk.next();
        for (; ; ) {
          if (step.done)
            return step.value;
          let waited = 0;
          if (Date.now() - started >= tick) {
            const waiting = Date.now();
            await nextTick();
            waited = Date.now() - waiting;
            started = Date.now();
          }
          step = walk.next(waited);
        }
      } catch (error) {
        walk.return(void 0);
        throw error;
      }
    };
    _QRScanner = class {
      layers;
      opts;
      width;
      height;
      luma;
      // Version-sized scratch, grown by reserve() to the largest symbol attempted.
      grid = new Uint8Array(0);
      tmp8 = new Uint8Array(0);
      codewords = new Uint8Array(0);
      tmp32 = new Uint32Array(4 * 16 * 3 + 16);
      tmp64 = new Float64Array(7 * 7 * 2 + (7 * 7 - 3) * 4);
      remainder = new Int32Array(8);
      payload = Payload.create();
      image;
      input;
      inFlight = false;
      staged = false;
      resized = false;
      // Finder selection and projection reuse the same typed temporaries by phase. Three homographies
      // stay separate because decode fallbacks retain them across a failed payload attempt.
      triple = {
        tl: makePattern(),
        tr: makePattern(),
        bl: makePattern(),
        inverted: false,
        tlIndex: 0,
        trIndex: 0,
        blIndex: 0
      };
      blocked = 0;
      effort;
      timeLimit;
      /** Native-layer search gate (see DecodeOpts.nativeLimit); settable between frames. */
      nativeLimit;
      retryStart = 0;
      retries = 0;
      points;
      // Homography phases do not overlap: `map` holds the active result while `from` and `to` are
      // scratch; `to` doubles as the fine-plane map until the next homography build.
      map = new Float64Array(9);
      from = new Float64Array(9);
      to = new Float64Array(9);
      alignPoint = { x: 0.1, y: 0.1 };
      finePlane = {
        d: new Uint8Array(0),
        cut: new Int16Array(0),
        W: 0,
        H: 0,
        bw: 0,
        sh: 0
      };
      invertedProjection = false;
      decodedSize = 0;
      beginOperation() {
        if (this.inFlight)
          throw new Error("scanner operation already in flight");
        this.inFlight = true;
      }
      endOperation() {
        this.inFlight = false;
      }
      constructor(init) {
        validateOpts(init);
        const maxPixels = validateSize(init.maxSize, '"maxSize"');
        const maxSize = Object.freeze({ ...init.maxSize });
        const stride = init.stride === void 0 ? 1 : init.stride;
        if (!Number.isSafeInteger(stride) || stride < 1)
          throw new RangeError(`"stride" expected positive safe integer, got ${stride}`);
        const bytes = maxPixels * stride;
        if (!Number.isSafeInteger(bytes) || bytes > MAX_ARENA_BYTES)
          throw new RangeError(`input arena expected <= ${MAX_ARENA_BYTES} bytes, got ${maxPixels}*${stride}`);
        this.effort = init.effort === void 0 ? 1 : init.effort;
        this.timeLimit = init.timeLimit === void 0 ? 1e3 / 60 : init.timeLimit;
        this.nativeLimit = init.nativeLimit === void 0 ? Infinity : init.nativeLimit;
        this.opts = Object.freeze({
          ...init,
          effort: this.effort,
          maxSize,
          timeLimit: this.timeLimit
        });
        this.width = 0;
        this.height = 0;
        this.luma = new Uint8Array(bytes);
        this.image = { data: this.luma, height: 0, width: 0 };
        this.input = { data: this.luma, height: 0, width: 0 };
        const layers = [];
        let width = maxSize.width;
        let height = maxSize.height;
        for (let i = 0; i < 4; i++) {
          if (i && Math.min(width, height) < 64)
            break;
          const blockWidth = Math.ceil(width / 8);
          const blockHeight = Math.ceil(height / 8);
          const centers = Math.min(64, Math.ceil(width / 7) * Math.ceil(height / 7));
          const luma = i ? new Uint8Array(width * height) : this.luma;
          const blocks = new Uint8Array(blockWidth * blockHeight);
          const cuts = new Int16Array(blockWidth * blockHeight);
          const fine = i ? { luma: this.image, r: i } : void 0;
          layers.push({
            bitmap: new Int32Array(Math.ceil(width / 32) * height),
            blockHeight: 0,
            blockWidth: 0,
            blocks,
            cuts,
            height: 0,
            luma,
            lumaWords: isLE ? new Int32Array(luma.buffer, luma.byteOffset, luma.length >> 2) : void 0,
            patternCount: 0,
            patterns: new Float64Array(centers * 4),
            used: false,
            width: 0,
            words: 0,
            plane: {
              d: luma,
              cut: cuts,
              W: width,
              H: height,
              bw: Math.ceil(width / 8),
              sh: Math.log2(8)
            },
            context: {
              opts: this.opts,
              scale: 1 << i,
              ox: 0,
              oy: 0,
              fine
            },
            search: false,
            found: false,
            inverted: new Uint8Array(centers),
            setCount: 0,
            setCursor: 0,
            sets: new Float64Array(256 * 5),
            setsReady: false,
            pickSum: -1,
            pickLo: 0,
            pickHi: 0
          });
          width >>= 1;
          height >>= 1;
        }
        this.layers = layers;
      }
      // Decode corrected bytes through the shared QR payload/ECI parser; Awasm overrides this hook.
      decodePayload(data, dataLen, version2) {
        const decoded = Payload.decode(this.payload, data, dataLen, version2, !!this.opts.textDecoder);
        return decoded instanceof Error ? decoded : Payload.finish(decoded, this.opts.textDecoder);
      }
      // Compose the square-to-output and input-to-square homographies from `from` and `to`.
      mapQuad(out) {
        squareToQuad(out, this.to);
        squareToQuad(this.to, this.from);
        adjugate(this.from, this.to);
        ptMul(out, out, this.from);
      }
      // Build the module-to-plane map from the finder-center square (BR is the alignment inset).
      mapFinderQuad(out, size, t, brX, brY) {
        const c = 3.5;
        packQuad(this.from, c, c, size - c, c, size - 6.5, size - 6.5, c, size - c);
        packQuad(this.to, t.tl.x, t.tl.y, t.tr.x, t.tr.y, brX, brY, t.bl.x, t.bl.y);
        this.mapQuad(out);
      }
      // Grow the module grid, function map and codeword scratch to one symbol size: a scanner
      // that only ever meets small symbols never pays for Version 40.
      reserve(size) {
        if (this.grid.length >= size * size)
          return;
        this.grid = new Uint8Array(size * size);
        this.tmp8 = new Uint8Array(size * size);
        this.codewords = new Uint8Array(BYTES[(size - 17) / 4 - 1]);
      }
      // Fill the reusable alignment-position prefix for one QR version and return its length.
      setAlignments(ver) {
        if (ver === 1)
          return 0;
        const last = 17 + 4 * ver - 7;
        const count = Math.ceil((last - 6) / 28);
        let interval = Math.floor((last - 6) / count);
        if (interval & 1)
          interval++;
        else if ((last - 6) % count * 2 >= count)
          interval += 2;
        const positions = this.tmp8;
        positions[0] = 6;
        for (let i = 1; i < count; i++)
          positions[i] = last - (count - i) * interval;
        positions[count] = last;
        return count + 1;
      }
      /** Convert one source image into the preallocated native luma layer. */
      addImage(img, format = this.opts.format) {
        this.beginOperation();
        try {
          copyLuma(this.luma, this.opts.maxSize, img, format);
          this.stage(img);
        } finally {
          this.endOperation();
        }
      }
      // Reset every per-image field after copied or direct-written pixels become active.
      stage({ width, height }) {
        this.width = width;
        this.image.width = width;
        this.height = height;
        this.image.height = height;
        let aw = width;
        let ah = height;
        for (let i = 0; i < this.layers.length; i++) {
          const layer = this.layers[i];
          const used = !i || Math.min(aw, ah) >= 64;
          layer.used = used;
          layer.search = used && (i > 0 || Math.min(aw, ah) <= this.nativeLimit || Math.min(aw, ah) < 128);
          layer.width = used ? aw : 0;
          layer.height = used ? ah : 0;
          layer.words = used ? Math.ceil(aw / 32) : 0;
          layer.blockWidth = used ? Math.ceil(aw / 8) : 0;
          layer.blockHeight = used ? Math.ceil(ah / 8) : 0;
          layer.patternCount = 0;
          layer.plane.W = layer.width;
          layer.plane.H = layer.height;
          layer.plane.bw = layer.blockWidth;
          layer.context.ox = 0;
          layer.context.oy = 0;
          layer.found = false;
          layer.setCount = 0;
          layer.setCursor = 0;
          layer.setsReady = false;
          layer.pickSum = -1;
          aw >>= 1;
          ah >>= 1;
        }
        this.staged = true;
        this.resized = false;
        this.blocked = 0;
        this.retryStart = 0;
        this.retries = 0;
      }
      clean() {
        this.beginOperation();
        try {
          this.payload.position = 0;
          this.payload.bytes.fill(0);
          for (const v of Object.values(this))
            if (ArrayBuffer.isView(v))
              v.fill(0);
          for (const layer of this.layers) {
            for (const v of Object.values(layer))
              if (ArrayBuffer.isView(v) && v !== layer.lumaWords && (v !== layer.luma || v !== this.luma))
                v.fill(0);
            layer.blockHeight = 0;
            layer.blockWidth = 0;
            layer.height = 0;
            layer.width = 0;
            layer.words = 0;
            layer.patternCount = 0;
            layer.setCount = 0;
            layer.setCursor = 0;
            layer.used = false;
            layer.search = false;
            layer.found = false;
            layer.setsReady = false;
          }
          this.width = 0;
          this.image.width = 0;
          this.height = 0;
          this.image.height = 0;
          this.staged = false;
          this.resized = false;
          this.blocked = 0;
          this.points = void 0;
        } finally {
          this.endOperation();
        }
      }
      /** Process pixels that an integration wrote directly into {@link luma}. */
      processImage(size, format = "I420", layout = { offset: 0, stride: size.width * (inputFormat(format)?.step || 0) }) {
        this.beginOperation();
        try {
          this.input.width = size.width;
          this.input.height = size.height;
          copyLuma(this.luma, this.opts.maxSize, this.input, format, layout);
          this.stage(size);
        } finally {
          this.endOperation();
        }
      }
      // Project a module center, then classify its source pixel against the owning threshold block.
      read(s, map, mx, my) {
        const point = mapPoint(map, mx, my);
        const px = Math.floor(point.x);
        const py = Math.floor(point.y);
        if (px < 0 || py < 0 || px >= s.W || py >= s.H)
          return 0;
        const dark2 = s.d[py * s.W + px] <= s.cut[(py >> s.sh) * s.bw + (px >> s.sh)];
        return dark2 !== this.invertedProjection ? 1 : 0;
      }
      // Recover the fourth corner of a projective finder square from its three local pitches.
      perspective(t, p0, p1, p2) {
        const { tl, tr, bl } = t;
        const wx = Math.cbrt(p0 / p1) ** 2;
        const wy = Math.cbrt(p0 / p2) ** 2;
        const cornerDen = wx + wy - 1;
        if (!cornerDen)
          return false;
        const brX = (wx * tr.x + wy * bl.x - tl.x) / cornerDen;
        const brY = (wx * tr.y + wy * bl.y - tl.y) / cornerDen;
        const dx3 = tl.x - tr.x + brX - bl.x;
        const dy3 = tl.y - tr.y + brY - bl.y;
        if ((dx3 || dy3) && !((tr.x - brX) * (bl.y - brY) - (bl.x - brX) * (tr.y - brY)))
          return false;
        packQuad(this.to, tl.x, tl.y, tr.x, tr.y, brX, brY, bl.x, bl.y);
        squareToQuad(this.map, this.to);
        return true;
      }
      // Best 5x5-template placement on a 7x7 offset lattice around (bx,by): offsets are sx*mul
      // (grid: half-module steps, ties broken toward the smallest offset; perspective: unit
      // steps — the c6 doubled pixel offsets -6..6 step 2 pre-divided — first best wins).
      searchAlign(s, map, scale, side, bx, by, mul2, tie) {
        let bestX = 0;
        let bestY = 0;
        let bestErrors = tie ? Infinity : 5 + 1;
        for (let sy = -3; sy <= 3; sy++)
          for (let sx = -3; sx <= 3; sx++) {
            const dx = sx * mul2;
            const dy = sy * mul2;
            const cap2 = bestErrors + +tie;
            let errors = 0;
            for (let y = -2; y <= 2 && errors < cap2; y++)
              for (let x = -2; x <= 2; x++) {
                const dark2 = !!this.read(s, map, scale + (bx + dx + x) / side, scale + (by + dy + y) / side);
                const edge = Math.abs(x) === 2 || Math.abs(y) === 2;
                if (dark2 !== (edge || x === 0 && y === 0) && ++errors >= cap2)
                  break;
              }
            if (errors > bestErrors || !tie && errors === bestErrors)
              continue;
            if (errors === bestErrors && dx * dx + dy * dy >= bestX * bestX + bestY * bestY)
              continue;
            bestX = dx;
            bestY = dy;
            bestErrors = errors;
          }
        if (bestErrors > 5)
          return false;
        const p = mapPoint(map, scale + (bx + bestX) / side, scale + (by + bestY) / side);
        this.alignPoint.x = p.x;
        this.alignPoint.y = p.y;
        return true;
      }
      // Test whether a finder lies inside an affine QR region already decoded on any pyramid layer.
      excluded(layer, index) {
        if (!this.blocked)
          return false;
        const scale = layer.context.scale;
        const offset = (scale - 1) / 2;
        const pos = 4 * index;
        const x = scale * layer.patterns[pos] + offset;
        const y = scale * layer.patterns[pos + 1] + offset;
        for (const source of this.layers) {
          if (!source.found)
            continue;
          const sourceScale = source.context.scale;
          const sourceOffset = (sourceScale - 1) / 2;
          const s = source.patterns;
          for (let i = 0; i < source.patternCount; i++) {
            const state = source.inverted[i];
            if (!(state & 2))
              continue;
            if (!(state & 4))
              continue;
            const tl = 4 * i;
            const tr = 4 * s[tl + 2];
            const bl = 4 * s[tl + 3];
            const ux = sourceScale * (s[tr] - s[tl]);
            const uy = sourceScale * (s[tr + 1] - s[tl + 1]);
            const vx = sourceScale * (s[bl] - s[tl]);
            const vy = sourceScale * (s[bl + 1] - s[tl + 1]);
            const determinant = ux * vy - uy * vx;
            const dx = x - (sourceScale * s[tl] + sourceOffset);
            const dy = y - (sourceScale * s[tl + 1] + sourceOffset);
            const across = (dx * vy - dy * vx) / determinant;
            const down = (dy * ux - dx * uy) / determinant;
            const padding = s[tr + 2];
            if (across >= -padding && across <= 1 + padding && down >= -padding && down <= 1 + padding)
              return true;
          }
        }
        return false;
      }
      // Mark this layer's finders that fall inside any already decoded QR region.
      exclude(layer) {
        for (let i = 0; i < layer.patternCount; i++) {
          if (layer.inverted[i] & 2 || !this.excluded(layer, i))
            continue;
          layer.inverted[i] |= 2;
          this.blocked++;
        }
      }
      // Bounded candidate retention is identical for mandatory and retry selection; they differ only
      // in their rank expression and capacity. Equal ranks keep the earlier slot.
      retain(index, rank, count, capacity2, offset = 0) {
        const ranks = this.tmp64;
        if (count < capacity2) {
          this.tmp32[count] = index;
          ranks[offset + count] = rank;
          return count + 1;
        }
        let worst = 0;
        for (let i = 1; i < count; i++)
          if (ranks[offset + worst] < ranks[offset + i])
            worst = i;
        if (rank >= ranks[offset + worst])
          return count;
        this.tmp32[worst] = index;
        ranks[offset + worst] = rank;
        return count;
      }
      // Assign three finder records to TL/TR/BL by longest side, then enforce clockwise orientation.
      makeTriple(layer, i0, i1, i2) {
        const pts = layer.patterns;
        const p0 = i0 * 4;
        const p1 = i1 * 4;
        const p2 = i2 * 4;
        const d01 = dist2(pts, p0, p1);
        const d12 = dist2(pts, p1, p2);
        const d02 = dist2(pts, p0, p2);
        let tl = i2;
        let bl = i0;
        let tr = i1;
        if (d12 >= d01 && d12 >= d02) {
          tl = i0;
          bl = i1;
          tr = i2;
        } else if (d02 >= d12 && d02 >= d01) {
          tl = i1;
          bl = i0;
          tr = i2;
        }
        copyPattern(layer, tl, this.triple.tl);
        copyPattern(layer, bl, this.triple.bl);
        copyPattern(layer, tr, this.triple.tr);
        const { tl: topLeft, tr: topRight, bl: bottomLeft } = this.triple;
        if ((topRight.x - topLeft.x) * (bottomLeft.y - topLeft.y) - (topRight.y - topLeft.y) * (bottomLeft.x - topLeft.x) < 0) {
          const index = tr;
          tr = bl;
          bl = index;
          copyPattern(layer, tr, topRight);
          copyPattern(layer, bl, bottomLeft);
        }
        this.triple.tlIndex = tl;
        this.triple.trIndex = tr;
        this.triple.blIndex = bl;
        return this.triple;
      }
      // Best triple of one polarity for the mandatory attempt, into tmp64[polarity * 4..] as
      // (i0, i1, i2, relative error). Raw error rejects square cross-symbol mixes in dense grids;
      // sparse scenes use relative error minus row confidence to reject small data pseudo-squares.
      pickPolarity(layer, polarity) {
        const pts = layer.patterns;
        const candidates = this.tmp32;
        let confirmed = 0;
        for (let i = 0; i < layer.patternCount; i++) {
          const state2 = layer.inverted[i];
          if ((state2 & 1) !== polarity || state2 & 2)
            continue;
          if (pts[i * 4 + 3] >= 2)
            confirmed++;
        }
        const minimum = confirmed >= 3 ? 2 : 1;
        let count = 0;
        for (let i = 0; i < layer.patternCount; i++) {
          const state2 = layer.inverted[i];
          if ((state2 & 1) !== polarity || state2 & 2)
            continue;
          const confidence = pts[i * 4 + 3];
          if (confidence < minimum)
            continue;
          count = this.retain(i, -confidence, count, 16, 8);
        }
        if (count < 3)
          return false;
        const found = this.tmp32;
        found.fill(0, 16);
        const lowerIndex = this.layers.indexOf(layer);
        for (let upperIndex = lowerIndex + 1; upperIndex < this.layers.length; upperIndex++) {
          const upper = this.layers[upperIndex];
          if (!upper.used || !upper.found)
            continue;
          const scale = upper.context.scale / layer.context.scale;
          const offset = (scale - 1) / 2;
          for (let slot = 0; slot < count; slot++) {
            const at = 4 * candidates[slot];
            const ms = pts[at + 2];
            let b0 = -1;
            let b1 = -1;
            let b2 = -1;
            let d0 = Infinity;
            let d1 = Infinity;
            let d2 = Infinity;
            for (let i = 0; i < upper.patternCount; i++) {
              if ((upper.inverted[i] & 1) !== polarity)
                continue;
              if (upper.inverted[i] & 2)
                continue;
              const pos = 4 * i;
              const mappedMs = scale * upper.patterns[pos + 2];
              const smallest = Math.min(ms, mappedMs);
              const largest = Math.max(ms, mappedMs);
              if (largest > 2 * smallest)
                continue;
              const dx = scale * upper.patterns[pos] + offset - pts[at];
              const dy = scale * upper.patterns[pos + 1] + offset - pts[at + 1];
              const distance2 = dx * dx + dy * dy;
              if (distance2 >= 4 * largest ** 2 || distance2 >= d2)
                continue;
              if (distance2 < d0) {
                b2 = b1;
                d2 = d1;
                b1 = b0;
                d1 = d0;
                b0 = i;
                d0 = distance2;
              } else if (distance2 < d1) {
                b2 = b1;
                d2 = d1;
                b1 = i;
                d1 = distance2;
              } else {
                b2 = i;
                d2 = distance2;
              }
            }
            const base2 = 16 + (upperIndex * 16 + slot) * 3;
            found[base2] = b0 + 1;
            found[base2 + 1] = b1 + 1;
            found[base2 + 2] = b2 + 1;
          }
        }
        const moduleRatioMax = count === 3 ? 1.8 : 1.4;
        let best0 = -1;
        let best1 = -1;
        let best2 = -1;
        let bestScale = 0;
        let bestScore = Infinity;
        let bestConfidence = 0;
        let rankedScore = Infinity;
        let rankedConfidence = 0;
        let ranked0 = -1;
        let ranked1 = -1;
        let ranked2 = -1;
        let rankedRelative = Infinity;
        for (let i = 0; i < count - 2; i++) {
          const i0 = candidates[i];
          const p0 = i0 * 4;
          for (let j = i + 1; j < count - 1; j++) {
            const i1 = candidates[j];
            const p1 = i1 * 4;
            const d01 = dist2(pts, p0, p1);
            for (let k = j + 1; k < count; k++) {
              const i2 = candidates[k];
              const p2 = i2 * 4;
              const minMs = Math.min(pts[p0 + 2], pts[p1 + 2], pts[p2 + 2]);
              const maxMs = Math.max(pts[p0 + 2], pts[p1 + 2], pts[p2 + 2]);
              const nativeConfidence = Math.min(pts[p0 + 3], pts[p1 + 3], pts[p2 + 3]);
              if (maxMs > moduleRatioMax * minMs && // The measured sparse ambiguity has eight eligible centers.
              (count !== 8 || nativeConfidence < 4)) {
                let matched = false;
                upper: for (let upperIndex = lowerIndex + 1; upperIndex < this.layers.length; upperIndex++) {
                  let first = 0;
                  let second = 0;
                  for (let role = 0; role < 3; role++) {
                    const slot = role ? role === 1 ? j : k : i;
                    const base2 = 16 + (upperIndex * 16 + slot) * 3;
                    let selected = 0;
                    for (let rank = 0; rank < 3; rank++) {
                      const candidate = found[base2 + rank];
                      if (!candidate || candidate === first || candidate === second)
                        continue;
                      selected = candidate;
                      break;
                    }
                    if (!selected)
                      continue upper;
                    if (!role)
                      first = selected;
                    else if (role === 1)
                      second = selected;
                  }
                  matched = true;
                  break;
                }
                if (!matched)
                  continue;
              }
              const d12 = dist2(pts, p1, p2);
              const d02 = dist2(pts, p0, p2);
              const a = Math.min(d01, d12, d02);
              const c = Math.max(d01, d12, d02);
              const b = d01 + d12 + d02 - a - c;
              const geometry = Math.abs(c - 2 * b) + Math.abs(c - 2 * a);
              const confidence = pts[p0 + 3] + pts[p1 + 3] + pts[p2 + 3];
              if (geometry < bestScore) {
                bestScore = geometry;
                bestScale = c;
                bestConfidence = confidence;
                best0 = i0;
                best1 = i1;
                best2 = i2;
              }
              if (count > 8)
                continue;
              const score = geometry / c - 0.01 * confidence;
              if (score >= rankedScore)
                continue;
              rankedScore = score;
              rankedConfidence = confidence;
              rankedRelative = geometry / c;
              ranked0 = i0;
              ranked1 = i1;
              ranked2 = i2;
            }
          }
        }
        if (best0 < 0)
          return false;
        let relative = bestScore / bestScale;
        if (count <= 7 && // 0.08..0.12 isolates the measured ambiguous-triplet band.
        relative >= 0.08 && relative <= 0.12 || count > 7 && count <= 8 && rankedConfidence >= 2 * bestConfidence && rankedConfidence <= 4 * bestConfidence) {
          best0 = ranked0;
          best1 = ranked1;
          best2 = ranked2;
          relative = rankedRelative;
        }
        const base = polarity * 4;
        const state = this.tmp64;
        state[base] = best0;
        state[base + 1] = best1;
        state[base + 2] = best2;
        state[base + 3] = relative;
        return true;
      }
      // Reject wrong triples/dimensions from their alternating timing tracks before full sampling.
      timing(s, map, size) {
        let gh = 0;
        let gv = 0;
        let n = 0;
        const N = size - 2 * 8;
        const track = 6 + 0.5;
        for (let i = 8; i < size - 8; i++) {
          const c = i + 0.5;
          const e = 1 - (i & 1);
          if (this.read(s, map, c, track) === e)
            gh++;
          if (this.read(s, map, track, c) === e)
            gv++;
          n++;
          if (100 * (gh + gv + 2 * (N - n)) < 150 * N && gh !== n && gv !== n)
            return false;
        }
        return 100 * (gh + gv) >= 150 * N || gh === N || gv === N;
      }
      // Search a window around the expected bottom-right alignment pattern center for a dark run
      // of ~1 module flanked by light, cross-checked vertically. Alignment detection is finder
      // detection with a [1] pattern instead of 1:1:3:1:1, so it shares run(); keep the layer explicit
      // because this search reads the native bitmap even when projection later samples a fine plane.
      findBasicAlign(layer, ex, ey, ms) {
        const R = Math.max(Math.round(5 * ms), 8);
        let found = false;
        let bestD = Infinity;
        const yLo = Math.max(1, Math.round(ey - R));
        const yHi = Math.min(layer.height - 2, Math.round(ey + R));
        const xLo = Math.max(1, Math.round(ex - R));
        const xHi = Math.min(layer.width - 2, Math.round(ex + R));
        const dark2 = +!this.invertedProjection;
        const capV = Math.ceil(3 * ms) - 1;
        for (let y = yLo; y <= yHi; y++) {
          let x = xLo;
          if (bit(layer, x - 1, y) === dark2)
            x += run(layer, x, y, 1, 0, dark2, Infinity);
          while (x <= xHi) {
            x += run(layer, x, y, 1, 0, 1 - dark2, Infinity);
            if (x > xHi)
              break;
            const w = run(layer, x, y, 1, 0, dark2, xHi + 1 - x);
            const cx = x + w / 2;
            const cxi = Math.round(cx);
            x += w + 1;
            if (w < 0.4 * ms || w > 2.5 * ms)
              continue;
            const up = run(layer, cxi, y - 1, 0, -1, dark2, capV);
            const down = run(layer, cxi, y + 1, 0, 1, dark2, capV);
            const h = up + down + 1;
            if (h < 0.4 * ms || h > 2.5 * ms)
              continue;
            const cy = y - up + h / 2;
            const dist = (cx - ex) * (cx - ex) + (cy - ey) * (cy - ey);
            if (dist < bestD) {
              bestD = dist;
              found = true;
              this.alignPoint.x = cx;
              this.alignPoint.y = cy;
            }
          }
        }
        return found;
      }
      // Map detected geometry into caller coordinates and cache the one terminal callback payload.
      report(t, br, aligners, ms, size, ctx) {
        if (!ctx.opts.pointsOnDetect)
          return;
        const { tl, tr, bl } = t;
        const { scale, ox, oy } = ctx;
        const pt = (point, moduleSize) => {
          const mapped = {
            x: point.x * scale + ox,
            y: point.y * scale + oy
          };
          if (moduleSize !== void 0)
            mapped.moduleSize = moduleSize * scale;
          return mapped;
        };
        const map = this.map;
        this.mapFinderQuad(map, size, t, br.x, br.y);
        const project = (x, y) => pt(mapPoint(map, x, y));
        const quad = (left, top, right, bottom) => [
          project(left, top),
          project(right, top),
          project(right, bottom),
          project(left, bottom)
        ];
        const marker = (point, moduleSize, x, y, radius) => {
          const center = pt(point, moduleSize);
          const expected = project(x, y);
          const corners = quad(x - radius, y - radius, x + radius, y + radius);
          const dx = center.x - expected.x;
          const dy = center.y - expected.y;
          if (dx || dy)
            for (const corner of corners) {
              corner.x += dx;
              corner.y += dy;
            }
          return { ...center, corners };
        };
        const c = 3.5;
        const pad = 1;
        const bounds = quad(0, 0, size, size);
        const xs = bounds.map((point) => point.x);
        const ys = bounds.map((point) => point.y);
        const minX = Math.min(...xs);
        const minY = Math.min(...ys);
        this.points = {
          tl: marker(tl, tl.ms, c, c, c),
          tr: marker(tr, tr.ms, size - c, c, c),
          br: project(size - c, size - c),
          bl: marker(bl, bl.ms, c, size - c, c),
          aligners: aligners.map(({ point, x, y }) => marker(point, ms, x, y, 5 / 2)),
          bounds,
          outline: quad(-pad, -pad, size + pad, size + pad),
          boundingBox: {
            x: minX,
            y: minY,
            width: Math.max(...xs) - minX,
            height: Math.max(...ys) - minY
          }
        };
      }
      // Retarget a coarse-layer homography and threshold grid to its native-resolution luma.
      upgrade(p, map, ctx) {
        const fine = ctx.fine;
        if (!fine)
          return 0;
        const sc = 1 << fine.r;
        const off = (sc - 1) / 2;
        const scaled = this.to;
        for (let i = 0; i < 6; i++)
          scaled[i] = sc * map[i] + off * map[6 + i % 3];
        scaled[6] = map[6];
        scaled[7] = map[7];
        scaled[8] = map[8];
        const plane = this.finePlane;
        const sh = p.sh + fine.r;
        plane.d = fine.luma.data;
        plane.cut = p.cut;
        plane.W = Math.min(fine.luma.width, p.bw << sh);
        plane.H = Math.min(fine.luma.height, (p.cut.length / p.bw | 0) << sh);
        plane.bw = p.bw;
        plane.sh = sh;
        return sc;
      }
      // Parse format/function bits, deinterleave and correct codewords, then decode the payload.
      // A mirror image locates like any symbol, since finders and timing are symmetric, and
      // fails only at the format and data bits, so a failed read is retried on the transposed
      // grid, which is the upright symbol. The symbology expects a reader to read mirror images;
      // a camera plane can arrive mirrored with no metadata saying so.
      decodeGrid(size) {
        const result = this.decodeOriented(size);
        if (!(result instanceof Error))
          return result;
        const grid = this.grid;
        for (let y = 1; y < size; y++)
          for (let x = 0; x < y; x++) {
            const a = y * size + x;
            const b = x * size + y;
            const t = grid[a];
            grid[a] = grid[b];
            grid[b] = t;
          }
        const mirrored = this.decodeOriented(size);
        return mirrored instanceof Error ? result : mirrored;
      }
      decodeOriented(size) {
        let decoded = FAIL.format;
        if (!checkVersion(this.grid, size))
          decoded = FAIL.version;
        else {
          const m = this.grid;
          let f1 = 0;
          let f2 = 0;
          for (let i = 0; i < 15; i++) {
            const b1 = i < 6 ? m[i * size + 8] : i < 8 ? m[(i + 1) * size + 8] : i === 8 ? m[8 * size + 7] : m[8 * size + 14 - i];
            const b2 = i < 8 ? m[8 * size + size - 1 - i] : m[(size - 15 + i) * size + 8];
            f1 |= b1 << i;
            f2 |= b2 << i;
          }
          let aEcc = -1;
          let bEcc = -1;
          let aMask = 0;
          let bMask = 0;
          let aDistance = 0;
          let bDistance = 0;
          for (let ecc = 0; ecc < ECC_LEVELS.length; ecc++)
            for (let mask = 0; mask < 8; mask++) {
              const bits = formatBits(ECC_LEVELS[ecc], mask);
              const d1 = popcnt(bits ^ f1);
              const d2 = popcnt(bits ^ f2);
              if (d1 <= 3) {
                aEcc = ecc;
                aMask = mask;
                aDistance = d1;
              }
              if (d2 <= 3) {
                bEcc = ecc;
                bMask = mask;
                bDistance = d2;
              }
            }
          const same = aEcc === bEcc && aMask === bMask;
          const firstB = bEcc >= 0 && (aEcc < 0 || !same && bDistance < aDistance);
          const aFormat = aEcc < 0 ? -1 : aEcc << 3 | aMask;
          const bFormat = bEcc < 0 ? -1 : bEcc << 3 | bMask;
          const first = firstB ? bFormat : aFormat;
          const second = firstB ? aFormat : bEcc >= 0 && !same ? bFormat : -1;
          for (let formatValue = first; formatValue >= 0; ) {
            format: {
              const eccIndex = formatValue >> 3;
              const mask = formatValue & 7;
              const ver = (size - 17) / 4;
              const fun = this.tmp8;
              fun.fill(0, 0, size * size);
              for (let finder = 0; finder < 3; finder++) {
                const fx = finder === 1 ? size - 7 : 0;
                const fy = finder === 2 ? size - 7 : 0;
                for (let dy = -1; dy < 8; dy++)
                  for (let dx = -1; dx < 8; dx++) {
                    const x = fx + dx;
                    const y2 = fy + dy;
                    if (x >= 0 && y2 >= 0 && x < size && y2 < size)
                      fun[y2 * size + x] = 1;
                  }
              }
              const count = this.setAlignments(ver);
              const align = this.tmp8;
              for (let yi = 0; yi < count; yi++)
                for (let xi = 0; xi < count; xi++) {
                  const ax = align[xi];
                  const ay = align[yi];
                  if (fun[ay * size + ax])
                    continue;
                  for (let dy = -2; dy <= 2; dy++)
                    for (let dx = -2; dx <= 2; dx++)
                      fun[(ay + dy) * size + ax + dx] = 1;
                }
              for (let i = 0; i < size; i++) {
                fun[6 * size + i] = 1;
                fun[i * size + 6] = 1;
              }
              for (let i = 0; i <= 8; i++) {
                fun[i * size + 8] = 1;
                fun[8 * size + i] = 1;
                if (i < 8) {
                  fun[8 * size + size - 1 - i] = 1;
                  fun[(size - 1 - i) * size + 8] = 1;
                }
              }
              if (ver >= 7)
                for (let i = 0; i < 18; i++) {
                  const x = size - 11 + i % 3;
                  const y2 = i / 3 | 0;
                  fun[y2 * size + x] = 1;
                  fun[x * size + y2] = 1;
                }
              const bytes = this.codewords;
              const total = BYTES[ver - 1];
              const limit = 8 * total;
              const grid = this.grid;
              let bit2 = 0;
              let acc = 0;
              let dir = -1;
              let y = size - 1;
              for (let xOffset = size - 1; xOffset > 0; xOffset -= 2) {
                if (xOffset === 6)
                  xOffset = 6 - 1;
                let mask0 = 0;
                let mask1 = 0;
                for (let i = 0; i < 12; i++) {
                  mask0 |= (maskBits(xOffset, i) >> mask & 1) << i;
                  mask1 |= (maskBits(xOffset - 1, i) >> mask & 1) << i;
                }
                let ym = y % 12;
                for (; ; ) {
                  const row = y * size;
                  for (let j = 0; j < 2; j++) {
                    const x = xOffset - j;
                    if (fun[row + x])
                      continue;
                    if (bit2 < limit) {
                      acc = acc << 1 | grid[row + x] ^ (j ? mask1 : mask0) >> ym & 1;
                      if ((bit2 & 7) === 7) {
                        bytes[bit2 >> 3] = acc;
                        acc = 0;
                      }
                    }
                    bit2++;
                  }
                  if (y + dir < 0 || y + dir >= size)
                    break;
                  y += dir;
                  ym += dir;
                  if (ym < 0)
                    ym = 11;
                  else if (ym === 12)
                    ym = 0;
                }
                dir = -dir;
              }
              const ecc = ECC_LEVELS[eccIndex];
              const words = WORDS_PER_BLOCK[ecc][ver - 1];
              const blocks = ECC_BLOCKS[ecc][ver - 1];
              const shortLen = Math.floor(total / blocks) - words;
              const shortBlocks = blocks - total % blocks;
              const syndromes = 0;
              const sigma = words;
              const previous = 2 * words + 1;
              const next = 3 * words + 2;
              const blockBase = 4 * words + 3;
              const blockLen = shortLen + words;
              const blockBytes = fun;
              let pos = 0;
              for (let ecc2 = 0; ecc2 < 2; ecc2++)
                for (let i = 0; i < (ecc2 ? words : shortLen + 1); i++)
                  for (let block = 0; block < blocks; block++) {
                    const length = blockLen + +(block >= shortBlocks);
                    if (!ecc2 && i >= length - words)
                      continue;
                    const offset = blockBase + block * blockLen + Math.max(0, block - shortBlocks);
                    blockBytes[offset + (ecc2 ? length - words : 0) + i] = bytes[pos++];
                  }
              const dataLen = total - words * blocks;
              const data = bytes;
              pos = 0;
              for (let block = 0; block < blocks; block++) {
                const offset = blockBase + block * blockLen + Math.max(0, block - shortBlocks);
                const length = blockLen + +(block >= shortBlocks);
                let corrected = false;
                correct: {
                  const products = rsCached(words).mul32;
                  const rem = this.remainder;
                  const stride = words + 3 >> 2;
                  const last = stride - 1;
                  rem.fill(0, 0, stride);
                  for (let i = 0; i < length; i++) {
                    const base = (blockBytes[offset + i] ^ rem[0] & 255) * stride;
                    for (let j = 0; j < last; j++)
                      rem[j] = (rem[j] >>> 8 | rem[j + 1] << 24) ^ products[base + j];
                    rem[last] = rem[last] >>> 8 ^ products[base + last];
                  }
                  let dirty = 0;
                  for (let j = 0; j < stride; j++)
                    dirty |= rem[j];
                  if (!dirty) {
                    corrected = true;
                    break correct;
                  }
                  for (let k = 0; k < words; k++)
                    fun[next + k] = rem[k >> 2] >> (k & 3) * 8 & 255;
                  for (let i = 0; i < words; i++) {
                    let value = 0;
                    for (let k = 0; k < words; k++)
                      value = mul(value, EXP[i]) ^ fun[next + k];
                    fun[syndromes + i] = mul(value, EXP[255 - i * words % 255]);
                  }
                  fun.fill(0, sigma, sigma + words + 1);
                  fun.fill(0, previous, previous + words + 1);
                  fun[sigma] = 1;
                  fun[previous] = 1;
                  let sigmaLength = 1;
                  let previousLength = 1;
                  let degree = 0;
                  let shift = 1;
                  let discrepancy = 1;
                  for (let n = 0; n < words; n++) {
                    let delta = fun[syndromes + n];
                    for (let i = 1; i <= degree; i++)
                      delta ^= mul(fun[sigma + i], fun[syndromes + n - i]);
                    if (!delta) {
                      shift++;
                      continue;
                    }
                    const coefficient = mul(delta, inv(discrepancy));
                    const nextLength = Math.max(sigmaLength, previousLength + shift);
                    for (let i = 0; i < nextLength; i++)
                      fun[next + i] = (i < sigmaLength ? fun[sigma + i] : 0) ^ (i >= shift && i - shift < previousLength ? mul(coefficient, fun[previous + i - shift]) : 0);
                    if (2 * degree <= n) {
                      fun.copyWithin(previous, sigma, sigma + sigmaLength);
                      previousLength = sigmaLength;
                      degree = n + 1 - degree;
                      discrepancy = delta;
                      shift = 1;
                    } else
                      shift++;
                    fun.copyWithin(sigma, next, next + nextLength);
                    sigmaLength = nextLength;
                  }
                  while (sigmaLength > 1 && !fun[sigma + sigmaLength - 1])
                    sigmaLength--;
                  const errors = sigmaLength - 1;
                  if (!errors || 2 * errors > words)
                    break correct;
                  const omega = previous;
                  fun.fill(0, omega, omega + words);
                  for (let i = 0; i < sigmaLength; i++)
                    for (let j = 0; i + j < words; j++)
                      fun[omega + i + j] ^= mul(fun[sigma + i], fun[syndromes + j]);
                  const locations = next;
                  let locationCount = 0;
                  for (let i = 1; i < 256 && locationCount < errors; i++)
                    if (!evalLow(fun, sigma, sigmaLength, i))
                      fun[locations + locationCount++] = inv(i);
                  if (locationCount !== errors)
                    break correct;
                  for (let i = 0; i < locationCount; i++) {
                    const location = fun[locations + i];
                    const blockPos = length - 1 - LOG[location];
                    if (blockPos < 0)
                      break correct;
                    const inverse = inv(location);
                    let denominator = 1;
                    for (let j = 0; j < locationCount; j++)
                      if (i !== j)
                        denominator = mul(denominator, 1 ^ mul(fun[locations + j], inverse));
                    blockBytes[offset + blockPos] ^= mul(evalLow(fun, omega, words, inverse), inv(denominator));
                  }
                  corrected = true;
                }
                if (!corrected) {
                  decoded = FAIL.rs;
                  break format;
                }
                const end = offset + length - words;
                for (let i = offset; i < end; i++)
                  data[pos++] = blockBytes[i];
              }
              decoded = this.decodePayload(data, dataLen, ver);
            }
            if (!(decoded instanceof Error))
              break;
            formatValue = formatValue === first ? second : -1;
          }
        }
        return decoded;
      }
      // Project one global symbol or one alignment-lattice tile directly into
      // the scanner-owned maximum-version grid; adjacent tile regions never overlap.
      projectQuad(s, map, size, left, right, top, bottom) {
        const { W, H, d, cut, sh, bw } = s;
        const grid = this.grid;
        const inverted = this.invertedProjection;
        const m0 = map[0];
        const m1 = map[1];
        const m2 = map[2];
        const m3 = map[3];
        const m4 = map[4];
        const m5 = map[5];
        const m6 = map[6];
        const m7 = map[7];
        const m8 = map[8];
        for (let y = top; y < bottom; y++) {
          const my = y + 0.5;
          const rx = m1 * my;
          const ry = m4 * my;
          const rd = m7 * my;
          for (let x = left; x < right; x++) {
            const mx = x + 0.5;
            const den = m6 * mx + rd + m8;
            const px = Math.floor((m0 * mx + rx + m2) / den);
            const py = Math.floor((m3 * mx + ry + m5) / den);
            let value = 0;
            if (px >= 0 && py >= 0 && px < W && py < H) {
              const dark2 = d[py * W + px] <= cut[(py >> sh) * bw + (px >> sh)];
              value = dark2 !== inverted ? 1 : 0;
            }
            grid[y * size + x] = value;
          }
        }
      }
      // Timing prefilter + global grid projection against one plane.
      projectMap(s, map, size) {
        const ok = this.timing(s, map, size);
        if (ok)
          this.projectQuad(s, map, size, 0, size, 0, size);
        return ok ? this.decodeGrid(size) : FAIL.timing;
      }
      // Sample only timing and redundant version bits to gate expensive Version 7+ tiled projection.
      confirm(s, map, size) {
        let ok = this.timing(s, map, size);
        if (ok) {
          for (let i = 0; i < 18; i++) {
            const x = size - 11 + i % 3;
            const y = i / 3 | 0;
            this.grid[y * size + x] = this.read(s, map, x + 0.5, y + 0.5);
            this.grid[x * size + y] = this.read(s, map, y + 0.5, x + 0.5);
          }
          ok = checkVersion(this.grid, size);
        }
        return ok;
      }
      // One path for both polarities: inverted sampling flips read() and the aligner's dark color;
      // perspective state is cleared after every value-returning projection path.
      projectWith(layer, triple, pitch) {
        const inverted = triple.inverted;
        this.invertedProjection = inverted;
        const p = layer.plane;
        const t = triple;
        const ctx = layer.context;
        let failed = FAIL.dimension;
        project: {
          const { tl, tr, bl } = t;
          const ms = (tl.ms + tr.ms + bl.ms) / 3;
          const minMs = Math.min(tl.ms, tr.ms, bl.ms);
          const maxMs = Math.max(tl.ms, tr.ms, bl.ms);
          const ax = tr.x - tl.x;
          const ay = tr.y - tl.y;
          const bx = bl.x - tl.x;
          const by = bl.y - tl.y;
          const area = Math.abs(ax * by - ay * bx);
          const span = Math.max(Math.abs(ay), Math.abs(by));
          const medianMs = tl.ms + tr.ms + bl.ms - minMs - maxMs;
          const medianEst = span > 0 && medianMs > 0 ? area / (span * medianMs) + 7 : Infinity;
          const length = distance(tl, tr);
          const est = pitch ? length / pitch + 7 : (
            // 1.105, 10/9, 1.125, and 1.15 were tested; 10/9 is the best gain plateau.
            maxMs > 10 / 9 * minMs ? length * 2 / (tl.ms + tr.ms) + 7 : medianEst
          );
          const snapped = snapSize(est);
          const meanEst = span > 0 && ms > 0 ? area / (span * ms) + 7 : Infinity;
          const mean = snapSize(meanEst);
          for (let i = 0; i < 4; i++) {
            const size = i === 0 ? snapped : i === 1 ? mean : i === 2 ? snapped - 4 : snapped + 4;
            const estimate = i === 1 ? meanEst : est;
            if (i > 0 && size === snapped || i > 1 && size === mean)
              continue;
            if (size < 21 || size > 177 || // Reject estimates more than six modules from their snapped QR size.
            Math.abs(size - estimate) > 6)
              continue;
            this.decodedSize = size;
            this.reserve(size);
            const f = 1 - (3.5 - 0.5) / (size - 7);
            const brEstX = tl.x + (tr.x - tl.x + bl.x - tl.x) * f;
            const brEstY = tl.y + (tr.y - tl.y + bl.y - tl.y) * f;
            let found = false;
            if (size >= 21 + 4) {
              if (inverted || !this.perspective(t, t.tl.ms, t.tr.ms, t.bl.ms))
                found = this.findBasicAlign(layer, brEstX, brEstY, ms);
              else {
                const ax2 = tr.x + bl.x - 2 * tl.x;
                const ay2 = tr.y + bl.y - 2 * tl.y;
                const scale = (ax2 * (brEstX - tl.x) + ay2 * (brEstY - tl.y)) / (ax2 * ax2 + ay2 * ay2);
                const map = this.map;
                const predictedDen = (map[6] + map[7]) * scale + map[8];
                const dx = ((map[0] + map[1]) * scale + map[2]) / predictedDen - brEstX;
                const dy = ((map[3] + map[4]) * scale + map[5]) / predictedDen - brEstY;
                if (dx * dx + dy * dy <= 9 * ms * ms)
                  found = this.findBasicAlign(layer, brEstX, brEstY, ms);
                else {
                  const tlMs = finderPitch(layer, tl);
                  const trMs = finderPitch(layer, tr);
                  const blMs = finderPitch(layer, bl);
                  if (tlMs && trMs && blMs && this.perspective(t, tlMs, trMs, blMs)) {
                    const side = (3.5 - 0.5) / (1 - scale);
                    found = this.searchAlign(p, map, scale, side, 0, 0, 1, false);
                  }
                }
              }
            }
            failed = FAIL.alignment;
            const attempts = found ? 2 : 1;
            for (let attempt = 0; attempt < attempts; attempt++) {
              const align = !attempt && found;
              const brX = align ? this.alignPoint.x : brEstX;
              const brY = align ? this.alignPoint.y : brEstY;
              const brPoint = ctx.opts.pointsOnDetect ? { x: brX, y: brY } : void 0;
              if (ctx.opts.pointsOnDetect) {
                const inset = size - 6.5;
                const aligners = align ? [{ point: this.alignPoint, x: inset, y: inset }] : [];
                this.report(t, brPoint, aligners, ms, size, ctx);
              }
              const map = this.map;
              this.mapFinderQuad(map, size, t, brX, brY);
              const version2 = (size - 17) / 4;
              if (version2 < 7) {
                failed = this.projectMap(p, map, size);
                if (!(failed instanceof Error))
                  break project;
                if (this.upgrade(p, map, ctx)) {
                  failed = this.projectMap(this.finePlane, this.to, size);
                  if (!(failed instanceof Error))
                    break project;
                }
              } else {
                const fine = this.upgrade(p, map, ctx);
                const sp = fine ? this.finePlane : p;
                const sm = fine ? this.to : map;
                let confirmed = this.confirm(sp, sm, size);
                if (!confirmed && fine)
                  confirmed = this.confirm(p, map, size);
                if (confirmed) {
                  tiles: {
                    const tileFine = sp === this.finePlane;
                    const sc = tileFine ? fine : 1;
                    const off = (sc - 1) / 2;
                    const count = this.setAlignments(version2);
                    const positions = this.tmp8;
                    const nodes = this.tmp64;
                    const located = this.tmp64;
                    const last = positions[count - 1];
                    const c = 0.5;
                    let locatedCount = 0;
                    let tileBrX = 0;
                    let tileBrY = 0;
                    let hasTileBr = false;
                    for (let yi = 0; yi < count; yi++)
                      for (let xi = 0; xi < count; xi++) {
                        const x = positions[xi];
                        const y = positions[yi];
                        const overlapsFinder = x === 6 && (y === 6 || y === last) || x === last && y === 6;
                        const node = (yi * count + xi) * 2;
                        if (!overlapsFinder && this.searchAlign(sp, sm, c, 1, x, y, c, true)) {
                          const pos = 7 * 7 * 2 + locatedCount * 4;
                          located[pos] = this.alignPoint.x;
                          located[pos + 1] = this.alignPoint.y;
                          located[pos + 2] = x + c;
                          located[pos + 3] = y + c;
                          locatedCount++;
                          if (x === last && y === last) {
                            hasTileBr = true;
                            tileBrX = this.alignPoint.x;
                            tileBrY = this.alignPoint.y;
                          }
                          nodes[node] = this.alignPoint.x;
                          nodes[node + 1] = this.alignPoint.y;
                        } else {
                          const q = mapPoint(sm, x + c, y + c);
                          nodes[node] = q.x;
                          nodes[node + 1] = q.y;
                        }
                      }
                    if (!locatedCount) {
                      failed = FAIL.alignment;
                      break tiles;
                    }
                    for (let yi = 0; yi < count - 1; yi++)
                      for (let xi = 0; xi < count - 1; xi++) {
                        const left = positions[xi];
                        const right = positions[xi + 1];
                        const top = positions[yi];
                        const bottom = positions[yi + 1];
                        const tlNode = (yi * count + xi) * 2;
                        const trNode = tlNode + 2;
                        const blNode = ((yi + 1) * count + xi) * 2;
                        const brNode = blNode + 2;
                        const tile = this.map;
                        packQuad(this.from, left + c, top + c, right + c, top + c, right + c, bottom + c, left + c, bottom + c);
                        packQuad(this.to, nodes[tlNode], nodes[tlNode + 1], nodes[trNode], nodes[trNode + 1], nodes[brNode], nodes[brNode + 1], nodes[blNode], nodes[blNode + 1]);
                        this.mapQuad(tile);
                        this.projectQuad(sp, tile, size, xi ? left : 0, xi === count - 2 ? size : right, yi ? top : 0, yi === count - 2 ? size : bottom);
                      }
                    if (ctx.opts.pointsOnDetect) {
                      const reportAligners = [];
                      for (let i2 = 0; i2 < locatedCount; i2++) {
                        const pos = 7 * 7 * 2 + i2 * 4;
                        reportAligners.push({
                          point: { x: (located[pos] - off) / sc, y: (located[pos + 1] - off) / sc },
                          x: located[pos + 2],
                          y: located[pos + 3]
                        });
                      }
                      this.report(t, hasTileBr ? { x: (tileBrX - off) / sc, y: (tileBrY - off) / sc } : brPoint, reportAligners, ms, size, ctx);
                    }
                    failed = this.decodeGrid(size);
                  }
                  if (!(failed instanceof Error)) {
                    break project;
                  }
                  failed = this.projectMap(sp, sm, size);
                  if (!(failed instanceof Error))
                    break project;
                  if (fine) {
                    failed = this.projectMap(p, map, size);
                    if (!(failed instanceof Error))
                      break project;
                  }
                } else
                  failed = FAIL.version;
              }
            }
          }
        }
        this.invertedProjection = false;
        return failed;
      }
      // Lazily build pyramid stages, then try one mandatory and any budgeted retry triples.
      *scan(cooperative) {
        if (!this.staged)
          throw new Error("expected addImage before decode");
        const layers = this.layers;
        this.points = void 0;
        let failed = FAIL.finder;
        if (!this.resized) {
          for (let i = 1; i < layers.length; i++) {
            const layer = layers[i];
            if (!layer.used)
              break;
            const src = layers[i - 1].luma;
            const dst = layer.luma;
            const width = layers[i - 1].width;
            const rows = cooperative ? 64 : layer.height;
            for (let y = 0; y < layer.height; y += rows) {
              scanRows.resize(src, dst, width, layer.width, y, Math.min(layer.height, y + rows));
              if (cooperative && y + rows < layer.height)
                this.retryStart += yield;
            }
          }
          this.resized = true;
        }
        walk: for (let mandatory = true; ; mandatory = false) {
          let attempted = false;
          for (let i = layers.length - 1; i >= 0; i--) {
            if (!mandatory && (!this.retries || this.timeLimit !== Infinity && Date.now() - this.retryStart >= this.timeLimit))
              break walk;
            const layer = layers[i];
            if (!layer.used || !layer.search)
              continue;
            if (!layer.found) {
              const bHeight = layer.blockHeight;
              const blockRows = cooperative ? 16 : bHeight;
              for (let y = 0; y < bHeight; y += blockRows) {
                scanRows.blocks(layer, y, Math.min(bHeight, y + blockRows));
                if (cooperative && y + blockRows < bHeight)
                  this.retryStart += yield;
              }
              const matrix = layer.bitmap;
              matrix.fill(0, 0, layer.words * layer.height);
              for (let y = 0; y < bHeight; y += blockRows) {
                scanRows.bitmap(layer, y, Math.min(bHeight, y + blockRows));
                if (cooperative && y + blockRows < bHeight)
                  this.retryStart += yield;
              }
              if (this.opts.imageOnBitmap)
                this.opts.imageOnBitmap(darkToImage(layer.width, layer.height, (x, y) => bit(layer, x, y)));
              layer.patternCount = 0;
              const finderRows = cooperative ? 32 : layer.height;
              for (let y = 0; y < layer.height; y += finderRows) {
                scanRows.find(layer, y, Math.min(layer.height, y + finderRows));
                if (cooperative && y + finderRows < layer.height)
                  this.retryStart += yield;
              }
              layer.found = true;
            }
            let triple;
            if (mandatory) {
              this.exclude(layer);
              const ordinary = this.pickPolarity(layer, 0);
              const inverted = this.pickPolarity(layer, 1);
              if (ordinary || inverted) {
                const state = this.tmp64;
                const pts = layer.patterns;
                let polarity = 0;
                if (inverted) {
                  const ordConfidence = ordinary ? pts[state[0] * 4 + 3] + pts[state[1] * 4 + 3] + pts[state[2] * 4 + 3] : 0;
                  const invConfidence = pts[state[4] * 4 + 3] + pts[state[5] * 4 + 3] + pts[state[6] * 4 + 3];
                  if (!ordinary || (state[7] + 0.1) * ordConfidence < (state[3] + 0.1) * invConfidence)
                    polarity = 1;
                }
                const base = polarity * 4;
                const w0 = state[base] | 0;
                const w1 = state[base + 1] | 0;
                const w2 = state[base + 2] | 0;
                layer.pickSum = w0 + w1 + w2;
                layer.pickLo = Math.min(w0, w1, w2);
                layer.pickHi = Math.max(w0, w1, w2);
                triple = this.makeTriple(layer, w0, w1, w2);
                triple.inverted = polarity === 1;
              }
            } else {
              schedule: {
                if (layer.setsReady)
                  break schedule;
                layer.setsReady = true;
                layer.setCount = 0;
                layer.setCursor = 0;
                let eligible = 0;
                for (let i2 = 0; i2 < layer.patternCount; i2++) {
                  if (layer.inverted[i2] & 2)
                    continue;
                  eligible++;
                }
                if (eligible < 3)
                  break schedule;
                const pts = layer.patterns;
                const neighbors = this.tmp32;
                const useFilters = eligible > 5;
                for (let i2 = 0; i2 < layer.patternCount - 2; i2++) {
                  if (cooperative && i2 && !(i2 & 7))
                    this.retryStart += yield;
                  const state = layer.inverted[i2];
                  if (state & 2)
                    continue;
                  const inverted = !!(state & 1);
                  const p0 = i2 * 4;
                  const maxDistance = pts[p0 + 2] * 177 * 1.5;
                  const maxDistance2 = maxDistance * maxDistance;
                  let count = 0;
                  for (let index = i2 + 1; index < layer.patternCount; index++) {
                    const otherState = layer.inverted[index];
                    if (otherState & 2 || !!(otherState & 1) !== inverted)
                      continue;
                    const pos = index * 4;
                    const smallest = Math.min(pts[p0 + 2], pts[pos + 2]);
                    const largest = Math.max(pts[p0 + 2], pts[pos + 2]);
                    if (useFilters && // The 2.4 ratio preserves upper-layer-confirmed perspective triples.
                    largest > 2.4 * smallest + 2 / 7)
                      continue;
                    const dx = pts[p0] - pts[pos];
                    const dy = pts[p0 + 1] - pts[pos + 1];
                    const distance2 = dx * dx + dy * dy;
                    if (distance2 > maxDistance2)
                      continue;
                    const rank = distance2 / pts[pos + 3];
                    count = this.retain(index, rank, count, 15);
                  }
                  for (let u = 0; u < count - 1; u++) {
                    const i1 = neighbors[u];
                    const p1 = i1 * 4;
                    const d01 = dist2(pts, p0, p1);
                    for (let v = u + 1; v < count; v++) {
                      const i22 = neighbors[v];
                      const p2 = i22 * 4;
                      const d12 = dist2(pts, p1, p2);
                      const d02 = dist2(pts, p0, p2);
                      const a = Math.min(d01, d12, d02);
                      const c = Math.max(d01, d12, d02);
                      const b = d01 + d12 + d02 - a - c;
                      if (!a || !b || useFilters && (a > 4 * b || b > 4 * a))
                        continue;
                      const da = Math.sqrt(a);
                      const db = Math.sqrt(b);
                      const moduleCount = (da + db) / (2 * ((pts[p0 + 2] + pts[p1 + 2] + pts[p2 + 2]) / 3)) + 7;
                      if (
                        // Center-line pitch can overestimate small finders; allow 0.8..1.5 scaling.
                        moduleCount < 21 * 0.8 || moduleCount > 177 * 1.5
                      )
                        continue;
                      const cosine = (a + b - c) / (2 * Math.sqrt(a * b));
                      if (useFilters && Math.abs(cosine) > 0.5)
                        continue;
                      const confidence = pts[p0 + 3] + pts[p1 + 3] + pts[p2 + 3];
                      const score = (da + db + Math.abs(da - db)) / confidence;
                      retain: {
                        const sets2 = layer.sets;
                        let index = layer.setCount;
                        if (index < 256)
                          layer.setCount++;
                        else {
                          if (score >= sets2[0])
                            break retain;
                          index = 0;
                        }
                        const pos = index * 5;
                        sets2[pos] = score;
                        sets2[pos + 1] = +inverted;
                        sets2[pos + 2] = i2;
                        sets2[pos + 3] = i1;
                        sets2[pos + 4] = i22;
                        while (index) {
                          const parent = index - 1 >> 1;
                          if (sets2[parent * 5] >= sets2[index * 5])
                            break retain;
                          swapSet(layer, parent, index);
                          index = parent;
                        }
                        siftDown(layer, layer.setCount);
                      }
                    }
                  }
                }
                for (let end = layer.setCount - 1; end > 0; end--) {
                  swapSet(layer, 0, end);
                  siftDown(layer, end);
                }
              }
              const sets = layer.sets;
              while (layer.setCursor < layer.setCount) {
                const pos = layer.setCursor++ * 5;
                const i0 = sets[pos + 2] | 0;
                const i1 = sets[pos + 3] | 0;
                const i2 = sets[pos + 4] | 0;
                if (layer.inverted[i0] & 2 || layer.inverted[i1] & 2 || layer.inverted[i2] & 2)
                  continue;
                if (i0 + i1 + i2 === layer.pickSum && Math.min(i0, i1, i2) === layer.pickLo && Math.max(i0, i1, i2) === layer.pickHi)
                  continue;
                triple = this.makeTriple(layer, i0, i1, i2);
                triple.inverted = !!sets[pos + 1];
                break;
              }
            }
            if (!triple) {
              if (cooperative)
                this.retryStart += yield;
              continue;
            }
            if (!mandatory && this.retries !== Infinity)
              this.retries--;
            attempted = true;
            let pitch = !this.blocked && Math.abs(triple.tr.y - triple.tl.y) > Math.abs(triple.tr.x - triple.tl.x) ? edgePitch(layer, triple.tl, triple.tr, triple.inverted) : 0;
            const fit = !!(pitch && distance(triple.tl, triple.tr) / pitch + 7 >= 21 + (7 - 1) * 4);
            if (fit) {
              fitPattern(layer, triple.tl, triple.inverted);
              fitPattern(layer, triple.tr, triple.inverted);
              fitPattern(layer, triple.bl, triple.inverted);
              refineTriple(layer, triple);
              pitch = edgePitch(layer, triple.tl, triple.tr, triple.inverted);
            }
            let done = this.projectWith(layer, triple, pitch);
            if (done instanceof Error && !fit && refineTriple(layer, triple))
              done = this.projectWith(layer, triple, pitch);
            const opts = layer.context.opts;
            const result = done;
            if (!(done instanceof Error)) {
              if (opts.imageOnResult)
                opts.imageOnResult(darkToImage(this.decodedSize, this.decodedSize, (x, y) => this.grid[y * this.decodedSize + x]));
              const padding = 3.5 / (this.decodedSize - 7);
              const p = layer.patterns;
              const tl = 4 * triple.tlIndex;
              const tr = 4 * triple.trIndex;
              const bl = 4 * triple.blIndex;
              p[tl] = triple.tl.x;
              p[tl + 1] = triple.tl.y;
              p[tl + 2] = triple.trIndex;
              p[tl + 3] = triple.blIndex;
              p[tr] = triple.tr.x;
              p[tr + 1] = triple.tr.y;
              p[tr + 2] = padding;
              p[bl] = triple.bl.x;
              p[bl + 1] = triple.bl.y;
              if (!(layer.inverted[triple.tlIndex] & 2))
                this.blocked++;
              if (!(layer.inverted[triple.trIndex] & 2))
                this.blocked++;
              if (!(layer.inverted[triple.blIndex] & 2))
                this.blocked++;
              layer.inverted[triple.tlIndex] |= 2 | 4;
              layer.inverted[triple.trIndex] |= 2 | 8;
              layer.inverted[triple.blIndex] |= 2 | 8;
              for (const source of layers) {
                if (!source.found)
                  continue;
                this.exclude(source);
              }
              if (this.points)
                this.opts.pointsOnDetect?.(this.points, result);
            }
            if (!(result instanceof Error))
              return result;
            failed = result;
            if (cooperative)
              this.retryStart += yield;
          }
          if (!mandatory && !attempted)
            break;
        }
        if (this.points)
          this.opts.pointsOnDetect?.(this.points, failed);
        return failed;
      }
      // Re-run the scan after each success for decode-all while sharing one retry deadline/budget.
      *walk(cooperative, all) {
        this.retryStart = Date.now();
        this.retries = this.effort === Infinity ? Infinity : this.effort - 1;
        const results = [];
        for (; ; ) {
          const result = yield* this.scan(cooperative);
          results.push(result);
          if (!all)
            return results;
          if (result instanceof Error)
            return results;
          if (cooperative)
            this.retryStart += yield;
        }
      }
      decode(all = false) {
        this.beginOperation();
        try {
          return runDecode(this.walk(false, all));
        } finally {
          this.endOperation();
        }
      }
      async decodeAsync(all = false) {
        this.beginOperation();
        try {
          return await runDecodeAsync(this.walk(true, all), this.timeLimit);
        } finally {
          this.endOperation();
        }
      }
    };
  }
});

// node_modules/qr/dom.js
var dom_exports = {};
__export(dom_exports, {
  QRCamera: () => QRCamera,
  QRCanvas: () => QRCanvas,
  frameLoop: () => frameLoop,
  getSize: () => getSize,
  gifToPng: () => gifToPng,
  rearCamera: () => rearCamera,
  selfieCamera: () => selfieCamera,
  svgToPng: () => svgToPng
});
async function openCamera(player, facingMode, opts = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      // Ask for screen resolution
      height: { ideal: window.screen.height },
      width: { ideal: window.screen.width },
      facingMode
    }
  });
  return new QRCamera(player, stream, opts);
}
async function rearCamera(player, opts = {}) {
  return openCamera(player, "environment", opts);
}
async function selfieCamera(player, opts = {}) {
  return openCamera(player, "user", opts);
}
function frameLoop(cb, video) {
  const useVideo = !!video && typeof video.requestVideoFrameCallback === "function" && typeof video.cancelVideoFrameCallback === "function";
  const request = () => useVideo ? video.requestVideoFrameCallback(loop) : requestAnimationFrame(loop);
  const cancel = (id) => useVideo ? video.cancelVideoFrameCallback(id) : cancelAnimationFrame(id);
  let active = true;
  let handle = void 0;
  function loop(ts) {
    cb(ts);
    if (active)
      handle = request();
  }
  handle = request();
  return () => {
    if (!active)
      return;
    active = false;
    if (handle !== void 0)
      cancel(handle);
    handle = void 0;
  };
}
function svgToPng(svgData, width, height) {
  return new Promise((resolve, reject) => {
    if (!(Number.isSafeInteger(width) && Number.isSafeInteger(height) && width > 0 && height > 0 && width < 8192 && height < 8192))
      return reject(new Error("invalid width and height: " + width + " " + height));
    const domparser = new DOMParser();
    const doc = domparser.parseFromString(svgData, "image/svg+xml");
    const svgElement = doc.documentElement;
    svgElement.setAttribute("width", String(width));
    svgElement.setAttribute("height", String(height));
    const rect = doc.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("width", "100%");
    rect.setAttribute("height", "100%");
    rect.setAttribute("fill", "white");
    svgElement.insertBefore(rect, svgElement.firstChild);
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(doc);
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx)
        return reject(new Error("was not able to create 2d context"));
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/png");
      resolve(dataUrl);
    };
    img.onerror = reject;
    img.src = "data:image/svg+xml," + encodeURIComponent(source);
  });
}
async function gifToPng(gifBytes) {
  const blob = new Blob([gifBytes], { type: "image/gif" });
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("bitmaprenderer", { alpha: false });
    if (!ctx)
      throw new Error("was not able to create bitmaprenderer context");
    ctx.transferFromImageBitmap(bitmap);
    return await canvas.convertToBlob({ type: "image/png" });
  } finally {
    bitmap.close();
  }
}
var Y8, UV8, P420, P420_16, P_RGBA, PLANES, framePlanes, getSize, setCanvasSize, getCanvasContext, clearCanvas, traceQuad, fillQuad, toward, traceRoundedQuad, OVERLAY_SWITCH_FRAMES, sameOverlay, sameOverlays, copyOverlays, QRCanvas, QRCamera;
var init_dom = __esm({
  "node_modules/qr/dom.js"() {
    "use strict";
    init_decode();
    Y8 = [0, 0, 1];
    UV8 = [1, 1, 1];
    P420 = [Y8, UV8, UV8];
    P420_16 = [
      [0, 0, 2],
      [1, 1, 2],
      [1, 1, 2]
    ];
    P_RGBA = [[0, 0, 4]];
    PLANES = {
      RGB: [[0, 0, 3]],
      RGBA: P_RGBA,
      RGBX: P_RGBA,
      BGRA: P_RGBA,
      BGRX: P_RGBA,
      I420: P420,
      I420P10: P420_16,
      I420P12: P420_16,
      I420A: [Y8, UV8, UV8, Y8],
      I422: [Y8, [1, 0, 1], [1, 0, 1]],
      I444: [Y8, Y8, Y8],
      NV12: [Y8, [1, 1, 2]]
    };
    framePlanes = (format) => PLANES[format];
    getSize = (elm) => {
      const css = getComputedStyle(elm);
      const width = Math.floor(+css.width.split("px")[0]);
      const height = Math.floor(+css.height.split("px")[0]);
      return { width, height };
    };
    setCanvasSize = (canvas, height, width) => {
      if (canvas.height !== height)
        canvas.height = height;
      if (canvas.width !== width)
        canvas.width = width;
    };
    getCanvasContext = (canvas) => {
      const context = canvas.getContext("2d");
      if (context === null)
        throw new Error("Cannot get canvas context");
      return { canvas, context };
    };
    clearCanvas = ({ canvas, context }) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
    traceQuad = (context, points) => {
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++)
        context.lineTo(points[i].x, points[i].y);
      context.closePath();
    };
    fillQuad = (context, points) => {
      traceQuad(context, points);
      context.fill();
    };
    toward = (from, to, distance2) => {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const scale = Math.min(0.5, distance2 / Math.hypot(dx, dy));
      return { x: from.x + scale * dx, y: from.y + scale * dy };
    };
    traceRoundedQuad = (context, points, radius) => {
      const starts = points.map((point, i) => toward(point, points[(i + 1) % 4], radius));
      const ends = points.map((point, i) => toward(point, points[(i + 3) % 4], radius));
      context.beginPath();
      context.moveTo(starts[0].x, starts[0].y);
      for (let i = 1; i <= points.length; i++) {
        const pos = i % 4;
        context.lineTo(ends[pos].x, ends[pos].y);
        context.quadraticCurveTo(points[pos].x, points[pos].y, starts[pos].x, starts[pos].y);
      }
      context.closePath();
    };
    OVERLAY_SWITCH_FRAMES = 3;
    sameOverlay = (left, right) => {
      const OVERLAY_MATCH_SIDE = 0.5;
      if (!left)
        return false;
      const a = left.boundingBox;
      const b = right.boundingBox;
      const side = Math.max(a.width, a.height, b.width, b.height);
      const dx = a.x + a.width / 2 - b.x - b.width / 2;
      const dy = a.y + a.height / 2 - b.y - b.height / 2;
      return dx * dx + dy * dy <= (OVERLAY_MATCH_SIDE * side) ** 2;
    };
    sameOverlays = (left, right) => {
      if (left.length !== right.length)
        return false;
      for (let i = 0; i < left.length; i++) {
        let match = i;
        while (match < right.length && !sameOverlay(left[i], right[match]))
          match++;
        if (match === right.length)
          return false;
        if (match !== i) {
          const point = right[i];
          right[i] = right[match];
          right[match] = point;
        }
      }
      return true;
    };
    copyOverlays = (target, source) => {
      target.length = source.length;
      for (let i = 0; i < source.length; i++)
        target[i] = source[i];
    };
    QRCanvas = class {
      opts;
      reader;
      lastDetect = 0;
      scanner;
      pending;
      task;
      cleanPending = false;
      generation = 0;
      bitmapDrawn = false;
      overlayDrawn = false;
      overlayMatches = 0;
      overlayCandidate;
      overlayPoints;
      overlayBatch = [];
      overlayBatchFailed;
      overlaySet = [];
      overlayCandidates = [];
      overlaySetMatches = 0;
      overlayFailed;
      overlayFailedCandidate;
      overlayFailedCandidateSet = false;
      overlayFailedMatches = 0;
      overlayDeadline = 0;
      overlayTimer;
      rotate = false;
      sourceHeight = 0;
      sourceX = 0;
      sourceY = 0;
      inputWidth = 0;
      inputHeight = 0;
      frameSource;
      frames = 0;
      main;
      overlay;
      resultQR;
      bitmap;
      constructor(elements = {}, opts = {}, _scanner = _QRScanner) {
        const { overlay, resultQR, bitmap } = elements;
        this.opts = {
          resultBlockSize: 8,
          overlayMainColor: "green",
          overlayFinderColor: "blue",
          overlayAlignerColor: "yellow",
          overlaySideColor: "black",
          overlayTimeout: 500,
          cropToSquare: true,
          decodeAll: false,
          async: false,
          nativeEvery: 1,
          drawFailed: false,
          ...opts
        };
        this.main = getCanvasContext(document.createElement("canvas"));
        if (overlay)
          this.overlay = getCanvasContext(overlay);
        if (resultQR) {
          this.resultQR = getCanvasContext(resultQR);
          this.resultQR.context.imageSmoothingEnabled = false;
        }
        if (bitmap)
          this.bitmap = getCanvasContext(bitmap);
        const decoder = {
          maxSize: { width: 3840, height: 3840 },
          stride: 4,
          textDecoder: this.opts.textDecoder
        };
        if (this.opts.effort !== void 0)
          decoder.effort = this.opts.effort;
        if (this.opts.timeLimit !== void 0)
          decoder.timeLimit = this.opts.timeLimit;
        if (this.opts.nativeLimit !== void 0)
          decoder.nativeLimit = this.opts.nativeLimit;
        if (this.overlay)
          decoder.pointsOnDetect = (points, result) => {
            if (Date.now() - this.lastDetect > this.opts.overlayTimeout) {
              this.overlayPoints = void 0;
              this.overlayCandidate = void 0;
              this.overlaySet.length = 0;
              this.overlayCandidates.length = 0;
              this.overlaySetMatches = 0;
              this.overlayFailed = void 0;
              this.overlayFailedCandidate = void 0;
              this.overlayFailedCandidateSet = false;
              this.overlayFailedMatches = 0;
              this.overlayMatches = 0;
            }
            if (this.rotate || this.sourceX || this.sourceY) {
              const move = (point) => {
                const x = point.x + this.sourceX;
                const y = point.y + this.sourceY;
                if (this.rotate) {
                  point.x = this.sourceHeight - 1 - y;
                  point.y = x;
                } else {
                  point.x = x;
                  point.y = y;
                }
              };
              for (const point of [points.tl, points.tr, points.br, points.bl, ...points.aligners]) {
                move(point);
              }
              for (const marker of [points.tl, points.tr, points.bl, ...points.aligners])
                for (const point of marker.corners)
                  move(point);
              for (const point of [...points.bounds, ...points.outline])
                move(point);
              const box = points.boundingBox;
              const xs = points.bounds.map((point) => point.x);
              const ys = points.bounds.map((point) => point.y);
              box.x = Math.min(...xs);
              box.y = Math.min(...ys);
              box.width = Math.max(...xs) - box.x;
              box.height = Math.max(...ys) - box.y;
            }
            if (result instanceof Error && !this.opts.drawFailed)
              return;
            if (this.opts.decodeAll) {
              if (result instanceof Error)
                this.overlayBatchFailed = points;
              else
                this.overlayBatch.push(points);
              return;
            }
            if (!this.overlayPoints || sameOverlay(this.overlayPoints, points)) {
              this.overlayPoints = points;
              this.overlayCandidate = void 0;
              this.overlayMatches = 0;
            } else {
              if (sameOverlay(this.overlayCandidate, points))
                this.overlayMatches++;
              else {
                this.overlayCandidate = points;
                this.overlayMatches = 1;
              }
              if (this.overlayMatches < OVERLAY_SWITCH_FRAMES)
                return;
              this.overlayPoints = points;
              this.overlayCandidate = void 0;
              this.overlayMatches = 0;
            }
            this.drawOverlay(points, this.overlayDrawn, result instanceof Error);
            this.overlayDrawn = true;
            const now = Date.now();
            this.lastDetect = now;
            this.overlayDeadline = now + this.opts.overlayTimeout;
          };
        if (this.resultQR)
          decoder.imageOnResult = (img) => this.drawResultQr(img);
        if (this.bitmap)
          decoder.imageOnBitmap = (img) => {
            if (this.bitmapDrawn)
              return;
            this.bitmapDrawn = true;
            this.drawBitmap(img);
          };
        this.scanner = new _scanner(decoder);
        this.reader = {
          busy: () => !!this.pending,
          clean: () => {
            this.generation++;
            this.task?.abort();
            this.task = void 0;
            if (this.pending)
              this.cleanPending = true;
            else
              this.scanner.clean();
          },
          crop: this.opts.cropToSquare,
          luma: this.scanner.luma,
          frame: this.opts.onVideoFrame,
          source: (source) => {
            if (source === this.frameSource)
              return;
            this.frameSource = source;
            if (this.opts.onFrameSource)
              this.opts.onFrameSource(source);
          },
          read: (frame) => {
            this.rotate = frame.rotate;
            this.sourceHeight = frame.sourceHeight;
            this.sourceX = frame.sourceX;
            this.sourceY = frame.sourceY;
            this.inputWidth = frame.size.width;
            this.inputHeight = frame.size.height;
            if (this.overlay)
              setCanvasSize(this.overlay.canvas, frame.height, frame.width);
            return this.decode(void 0, frame.format, frame.layout, frame.size);
          }
        };
      }
      drawOverlayBatch() {
        if (!this.overlayBatch.length && !this.overlayBatchFailed)
          return;
        let redraw = false;
        if (!this.overlaySet.length && this.overlayBatch.length || sameOverlays(this.overlaySet, this.overlayBatch)) {
          copyOverlays(this.overlaySet, this.overlayBatch);
          this.overlayCandidates.length = 0;
          this.overlaySetMatches = 0;
          redraw = !!this.overlaySet.length;
        } else {
          if (sameOverlays(this.overlayCandidates, this.overlayBatch))
            this.overlaySetMatches++;
          else {
            copyOverlays(this.overlayCandidates, this.overlayBatch);
            this.overlaySetMatches = 1;
          }
          if (this.overlaySetMatches === OVERLAY_SWITCH_FRAMES) {
            copyOverlays(this.overlaySet, this.overlayBatch);
            this.overlayCandidates.length = 0;
            this.overlaySetMatches = 0;
            redraw = true;
          }
        }
        const failed = this.overlayBatchFailed;
        if (!this.overlayFailed && failed) {
          this.overlayFailed = failed;
          this.overlayFailedCandidateSet = false;
          this.overlayFailedMatches = 0;
          redraw = true;
        } else if (this.overlayFailed && failed && sameOverlay(this.overlayFailed, failed)) {
          this.overlayFailed = failed;
          this.overlayFailedCandidateSet = false;
          this.overlayFailedMatches = 0;
          redraw = true;
        } else if (this.overlayFailed || failed) {
          if (this.overlayFailedCandidateSet && (!this.overlayFailedCandidate && !failed || !!this.overlayFailedCandidate && !!failed && sameOverlay(this.overlayFailedCandidate, failed)))
            this.overlayFailedMatches++;
          else {
            this.overlayFailedCandidate = failed;
            this.overlayFailedCandidateSet = true;
            this.overlayFailedMatches = 1;
          }
          if (this.overlayFailedMatches === OVERLAY_SWITCH_FRAMES) {
            this.overlayFailed = failed;
            this.overlayFailedCandidate = void 0;
            this.overlayFailedCandidateSet = false;
            this.overlayFailedMatches = 0;
            redraw = true;
          }
        }
        if (!redraw)
          return;
        this.overlayDrawn = false;
        for (let i = 0; i < this.overlaySet.length; i++) {
          this.drawOverlay(this.overlaySet[i], this.overlayDrawn, false);
          this.overlayDrawn = true;
        }
        if (this.overlayFailed) {
          this.drawOverlay(this.overlayFailed, this.overlayDrawn, true);
          this.overlayDrawn = true;
        }
        const now = Date.now();
        this.lastDetect = now;
        this.overlayDeadline = now + this.opts.overlayTimeout;
      }
      expireOverlay() {
        const remaining = this.overlayDeadline - Date.now();
        if (remaining > 0) {
          this.overlayTimer = setTimeout(() => this.expireOverlay(), remaining);
          return;
        }
        this.overlayTimer = void 0;
        this.overlayDeadline = 0;
        this.overlayDrawn = false;
        this.overlayMatches = 0;
        this.overlayCandidate = void 0;
        this.overlayPoints = void 0;
        this.overlaySet.length = 0;
        this.overlayCandidates.length = 0;
        this.overlaySetMatches = 0;
        this.overlayFailed = void 0;
        this.overlayFailedCandidate = void 0;
        this.overlayFailedCandidateSet = false;
        this.overlayFailedMatches = 0;
        this.drawOverlay();
      }
      drawBitmap({ data, height, width }) {
        if (!this.bitmap)
          return;
        let out;
        if (this.rotate) {
          out = new Uint8ClampedArray(data.length);
          for (let y = 0; y < height; y++)
            for (let x = 0; x < width; x++) {
              const src = 4 * (y * width + x);
              const dst = 4 * (x * height + height - 1 - y);
              out[dst] = data[src];
              out[dst + 1] = data[src + 1];
              out[dst + 2] = data[src + 2];
              out[dst + 3] = data[src + 3];
            }
          const size = width;
          width = height;
          height = size;
        } else
          out = Uint8ClampedArray.from(data);
        setCanvasSize(this.bitmap.canvas, height, width);
        const imgData = new ImageData(out, width, height);
        this.bitmap.context.putImageData(imgData, 0, 0);
      }
      drawResultQr({ data, height, width }) {
        if (!this.resultQR)
          return;
        const blockSize = this.opts.resultBlockSize;
        setCanvasSize(this.resultQR.canvas, height, width);
        const imgData = new ImageData(Uint8ClampedArray.from(data), width, height);
        this.resultQR.context.putImageData(imgData, 0, 0);
        this.resultQR.canvas.style = `image-rendering: pixelated; width: ${blockSize * width}px; height: ${blockSize * height}px`;
      }
      drawOverlay(points, append = false, failed = false) {
        if (!this.overlay)
          return;
        const ctx = this.overlay.context;
        const height = this.overlay.canvas.height;
        const width = this.overlay.canvas.width;
        if (!append) {
          if (this.opts.cropToSquare && height !== width) {
            let cropWidth = this.inputWidth || Math.min(height, width);
            let cropHeight = this.inputHeight || Math.min(height, width);
            let x = this.inputWidth ? this.sourceX : Math.floor((width - cropWidth) / 2);
            let y = this.inputHeight ? this.sourceY : Math.floor((height - cropHeight) / 2);
            if (this.rotate && this.inputWidth) {
              const nextX = this.sourceHeight - y - cropHeight;
              const nextY = x;
              const nextWidth = cropHeight;
              cropHeight = cropWidth;
              x = nextX;
              y = nextY;
              cropWidth = nextWidth;
            }
            ctx.clearRect(x, y, cropWidth, cropHeight);
            ctx.fillStyle = this.opts.overlaySideColor;
            const right = x + cropWidth;
            const bottom = y + cropHeight;
            if (y)
              ctx.fillRect(0, 0, width, y);
            if (bottom < height)
              ctx.fillRect(0, bottom, width, height - bottom);
            if (x)
              ctx.fillRect(0, y, x, cropHeight);
            if (right < width)
              ctx.fillRect(right, y, width - right, cropHeight);
          } else {
            ctx.clearRect(0, 0, width, height);
          }
        }
        if (points) {
          const { tl, tr, br, bl } = points;
          ctx.fillStyle = failed ? "red" : this.opts.overlayMainColor;
          fillQuad(ctx, [tl, tr, br, bl]);
          const moduleSize = (tl.moduleSize + tr.moduleSize + bl.moduleSize) / 3;
          ctx.strokeStyle = this.opts.overlayAlignerColor;
          ctx.lineWidth = moduleSize / 2;
          traceRoundedQuad(ctx, points.outline, 9);
          ctx.stroke();
          ctx.fillStyle = this.opts.overlayFinderColor;
          for (const finder of [tl, tr, bl])
            fillQuad(ctx, finder.corners);
          ctx.fillStyle = this.opts.overlayAlignerColor;
          for (const aligner of points.aligners)
            fillQuad(ctx, aligner.corners);
        }
      }
      finish(res) {
        let failures;
        if (res && this.opts.decodeAll) {
          failures = res;
          for (const result of res)
            if (typeof result === "string")
              return res;
        } else if (res && typeof res[0] === "string")
          return res[0];
        if (this.overlay && Date.now() - this.lastDetect > this.opts.overlayTimeout)
          this.drawOverlay();
        return failures;
      }
      endDecode() {
        if (this.opts.decodeAll)
          this.drawOverlayBatch();
        if (this.overlayDeadline && this.overlayTimer === void 0)
          this.overlayTimer = setTimeout(() => this.expireOverlay(), this.opts.overlayTimeout);
      }
      decode(image, format, layout, size) {
        if (this.pending)
          return;
        this.frames++;
        if (this.opts.nativeLimit !== void 0) {
          const every = this.opts.nativeEvery;
          this.scanner.nativeLimit = every > 1 && this.frames % every === 0 ? Infinity : this.opts.nativeLimit;
        }
        this.bitmapDrawn = false;
        this.overlayDrawn = false;
        this.overlayBatch.length = 0;
        this.overlayBatchFailed = void 0;
        try {
          if (image)
            this.scanner.addImage(image, format);
          else if (size && format && layout)
            this.scanner.processImage(size, format, layout);
          else
            throw new Error("expected image or scanner-owned frame");
        } catch {
          this.endDecode();
          return this.finish();
        }
        if (!this.opts.async) {
          let res;
          try {
            res = this.scanner.decode(this.opts.decodeAll);
          } catch {
          } finally {
            this.endDecode();
          }
          return this.finish(res);
        }
        const decode = this.scanner.decodeAsync;
        if (!decode) {
          this.endDecode();
          return this.finish();
        }
        const generation = this.generation;
        const host = globalThis;
        const task = typeof host.TaskController === "function" && typeof host.scheduler?.postTask === "function" ? new host.TaskController() : void 0;
        this.task = task;
        const work = task ? host.scheduler.postTask(() => decode.call(this.scanner, this.opts.decodeAll), {
          signal: task.signal
        }) : decode.call(this.scanner, this.opts.decodeAll);
        const pending = work.then((res) => {
          if (generation !== this.generation)
            return;
          this.endDecode();
          return this.finish(res);
        }, () => {
          if (generation !== this.generation)
            return;
          this.endDecode();
          return this.finish();
        }).finally(() => {
          if (this.pending === pending)
            this.pending = void 0;
          if (this.task === task)
            this.task = void 0;
          if (this.cleanPending) {
            this.cleanPending = false;
            this.scanner.clean();
          }
        });
        this.pending = pending;
        return pending;
      }
      drawImage(image, height, width) {
        this.rotate = false;
        this.sourceHeight = height;
        const side = Math.min(width, height);
        const cropped = this.opts.cropToSquare && width !== height;
        const inputWidth = cropped ? side : width;
        const inputHeight = cropped ? side : height;
        this.sourceX = cropped ? width - side >> 1 : 0;
        this.sourceY = cropped ? height - side >> 1 : 0;
        this.inputWidth = inputWidth;
        this.inputHeight = inputHeight;
        setCanvasSize(this.main.canvas, inputHeight, inputWidth);
        if (this.overlay)
          setCanvasSize(this.overlay.canvas, height, width);
        const { context } = this.main;
        context.drawImage(image, -this.sourceX, -this.sourceY, width, height);
        const data = context.getImageData(0, 0, inputWidth, inputHeight);
        return this.decode(data);
      }
      clear() {
        this.reader.clean();
        this.sourceX = this.sourceY = 0;
        this.inputWidth = this.inputHeight = 0;
        if (this.overlayTimer !== void 0)
          clearTimeout(this.overlayTimer);
        this.overlayTimer = void 0;
        this.overlayDeadline = 0;
        this.overlayDrawn = false;
        this.overlayMatches = 0;
        this.overlayCandidate = void 0;
        this.overlayPoints = void 0;
        this.overlayBatch.length = 0;
        this.overlayBatchFailed = void 0;
        this.overlaySet.length = 0;
        this.overlayCandidates.length = 0;
        this.overlaySetMatches = 0;
        this.overlayFailed = void 0;
        this.overlayFailedCandidate = void 0;
        this.overlayFailedCandidateSet = false;
        this.overlayFailedMatches = 0;
        clearCanvas(this.main);
        if (this.overlay)
          clearCanvas(this.overlay);
        if (this.resultQR)
          clearCanvas(this.resultQR);
        if (this.bitmap)
          clearCanvas(this.bitmap);
      }
    };
    QRCamera = class {
      stream;
      player;
      opts;
      reader;
      planes = [
        { offset: 0, stride: 0 },
        { offset: 0, stride: 0 },
        { offset: 0, stride: 0 },
        { offset: 0, stride: 0 }
      ];
      layouts = [
        [this.planes[0]],
        [this.planes[0], this.planes[1]],
        [this.planes[0], this.planes[1], this.planes[2]],
        [this.planes[0], this.planes[1], this.planes[2], this.planes[3]]
      ];
      rect = { x: 0, y: 0, width: 0, height: 0 };
      nativeCopy = { rect: this.rect };
      convertedCopy = { format: "RGBA", rect: this.rect };
      scanned = {
        format: "I420",
        layout: { offset: 0, stride: 0 },
        rotate: false,
        size: { width: 0, height: 0 },
        sourceHeight: 0,
        sourceX: 0,
        sourceY: 0,
        width: 0,
        height: 0
      };
      videoFrame;
      nativeOnly = false;
      reported = false;
      reading = false;
      source = 0;
      constructor(player, streamOrOpts = {}, init = {}) {
        this.player = player;
        const stream = "getTracks" in streamOrOpts ? streamOrOpts : void 0;
        const opts = stream ? init : streamOrOpts;
        this.opts = { format: "auto", ...opts };
        this.validateFormat(this.opts.format);
        if (stream)
          this.setStream(stream);
      }
      validateFormat(format) {
        if (format === "auto" || format === "canvas")
          return;
        if (format !== "RGB" && framePlanes(format))
          return;
        throw new TypeError(`invalid opts.format=${format} (${typeof format})`);
      }
      /** Select native auto-detection, forced canvas, or one VideoFrame output format. */
      setFormat(format) {
        this.validateFormat(format);
        if (format === this.opts.format)
          return;
        this.opts.format = format;
        this.source++;
        this.videoFrame = void 0;
        this.nativeOnly = false;
        this.reported = false;
        this.resetFrame();
      }
      resetFrame() {
        this.scanned.layout.offset = 0;
        this.scanned.layout.stride = 0;
        this.scanned.rotate = false;
        this.scanned.size.width = 0;
        this.scanned.size.height = 0;
        this.scanned.sourceHeight = 0;
        this.scanned.sourceX = 0;
        this.scanned.sourceY = 0;
        this.scanned.width = 0;
        this.scanned.height = 0;
      }
      cleanFrame() {
        if (this.reader)
          this.reader.clean();
        this.reader = void 0;
        this.resetFrame();
      }
      setLayout(copy, format, width, height) {
        const planes = framePlanes(format);
        if (!planes)
          throw new Error(`Unsupported VideoFrame format=${format}`);
        let offset = 0;
        for (let i = 0; i < planes.length; i++) {
          const [xShift, yShift, bytes] = planes[i];
          const planeWidth = width + (1 << xShift) - 1 >> xShift;
          const planeHeight = height + (1 << yShift) - 1 >> yShift;
          const plane = this.planes[i];
          plane.offset = offset;
          plane.stride = planeWidth * bytes;
          offset += plane.stride * planeHeight;
        }
        copy.layout = this.layouts[planes.length - 1];
        return offset;
      }
      async scan(frame, reader, rotate) {
        const visible = frame.visibleRect;
        const width = visible?.width || frame.displayWidth;
        const height = visible?.height || frame.displayHeight;
        if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0 || width !== frame.displayWidth || height !== frame.displayHeight)
          throw new Error("Unsupported VideoFrame dimensions");
        const selected = this.opts.format === "auto" || this.nativeOnly ? frame.format : this.opts.format;
        if (!selected || selected === "canvas")
          throw new Error(`Unsupported VideoFrame format=${selected}`);
        const planes = framePlanes(selected);
        if (!planes)
          throw new Error(`Unsupported VideoFrame format=${selected}`);
        let sourceWidth = width;
        let sourceHeight = height;
        let sourceX = 0;
        let sourceY = 0;
        if (reader.crop && width !== height) {
          let side = Math.min(width, height);
          let xShift = 0;
          let yShift = 0;
          for (const plane of planes) {
            xShift = Math.max(xShift, plane[0]);
            yShift = Math.max(yShift, plane[1]);
          }
          side -= side % (1 << Math.max(xShift, yShift));
          sourceWidth = sourceHeight = side;
          sourceX = width - side >> 1;
          sourceY = height - side >> 1;
          const alignX = 1 << xShift;
          const alignY = 1 << yShift;
          sourceX -= sourceX % alignX;
          sourceY -= sourceY % alignY;
        }
        this.rect.x = (visible?.x || 0) + sourceX;
        this.rect.y = (visible?.y || 0) + sourceY;
        this.rect.width = sourceWidth;
        this.rect.height = sourceHeight;
        const copy = selected === frame.format ? this.nativeCopy : this.convertedCopy;
        if (copy === this.convertedCopy)
          copy.format = selected;
        const required = this.setLayout(copy, selected, sourceWidth, sourceHeight);
        const size = frame.allocationSize(copy);
        if (!Number.isSafeInteger(size) || size < required || size > reader.luma.length)
          throw new Error(`Invalid VideoFrame allocation size=${size}, expected ${required}..${reader.luma.length}`);
        const [layout] = await frame.copyTo(reader.luma, copy);
        if (!layout)
          throw new Error("Missing VideoFrame plane layout");
        const presentWidth = rotate ? height : width;
        const presentHeight = rotate ? width : height;
        const scanned = this.scanned;
        scanned.format = selected;
        scanned.layout.offset = layout.offset;
        scanned.layout.stride = layout.stride;
        scanned.rotate = rotate;
        scanned.size.width = sourceWidth;
        scanned.size.height = sourceHeight;
        scanned.sourceHeight = height;
        scanned.sourceX = sourceX;
        scanned.sourceY = sourceY;
        scanned.width = presentWidth;
        scanned.height = presentHeight;
        return scanned;
      }
      setStream(stream) {
        this.stream = stream;
        this.source++;
        this.videoFrame = void 0;
        this.nativeOnly = false;
        this.reported = false;
        this.cleanFrame();
        const { player } = this;
        player.setAttribute("autoplay", "");
        player.setAttribute("muted", "");
        player.setAttribute("playsinline", "");
        player.muted = true;
        player.srcObject = stream;
      }
      /**
       * Returns list of cameras
       * NOTE: available only after first getUserMedia request, so cannot be additional method
       */
      async listDevices() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices)
          throw new Error("Media Devices not supported");
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter((device) => device.kind === "videoinput").map((i) => ({
          deviceId: i.deviceId,
          label: i.label || `Camera ${i.deviceId}`
        }));
      }
      /**
       * Change stream to different camera
       * @param deviceId - devideId from '.listDevices'
       */
      async setDevice(deviceId) {
        this.stop();
        const source = this.source;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: deviceId } }
        });
        if (source !== this.source) {
          for (const track of stream.getTracks())
            track.stop();
          return;
        }
        this.setStream(stream);
      }
      draw(canvas, fullSize) {
        const { player } = this;
        if (player.readyState < 2 || !player.videoWidth || !player.videoHeight)
          return;
        canvas["reader"].source("canvas");
        if (fullSize)
          return canvas.drawImage(player, player.videoHeight, player.videoWidth);
        const size = getSize(player);
        return canvas.drawImage(player, size.height, size.width);
      }
      async readFrame(canvas, fullSize = false) {
        const reader = canvas["reader"];
        this.reader = reader;
        if (!fullSize || this.opts.format === "canvas" || this.videoFrame === false)
          return this.draw(canvas, fullSize);
        if (typeof VideoFrame !== "function") {
          this.videoFrame = false;
          return this.draw(canvas, fullSize);
        }
        if (this.player.readyState < 2)
          return;
        if (this.reading || reader.busy())
          return;
        this.reading = true;
        const source = this.source;
        let frame;
        try {
          frame = new VideoFrame(this.player);
        } catch {
          this.videoFrame = false;
          this.reading = false;
          return this.draw(canvas, fullSize);
        }
        try {
          if (!this.reported && reader.frame) {
            this.reported = true;
            reader.frame(frame);
          }
          const presented = frame;
          const { videoWidth, videoHeight } = this.player;
          const aligned = frame.displayWidth === videoWidth && frame.displayHeight === videoHeight;
          const rotate = frame.displayWidth === videoHeight && frame.displayHeight === videoWidth;
          if (videoWidth > 0 && videoHeight > 0 && !aligned && !rotate || presented.rotation || presented.flip)
            return this.draw(canvas, fullSize);
          let scanned;
          try {
            scanned = await this.scan(frame, reader, rotate);
          } catch (error) {
            const converted = !this.nativeOnly && this.opts.format !== "auto" && this.opts.format !== frame.format;
            if (!converted)
              throw error;
            this.nativeOnly = true;
            this.resetFrame();
            scanned = await this.scan(frame, reader, rotate);
          }
          if (source !== this.source) {
            this.resetFrame();
            return;
          }
          if (this.player.videoWidth !== videoWidth || this.player.videoHeight !== videoHeight)
            return;
          this.videoFrame = true;
          reader.source("VideoFrame");
          return reader.read(scanned);
        } catch {
          this.resetFrame();
          if (source !== this.source)
            return;
          this.videoFrame = false;
          return this.draw(canvas, fullSize);
        } finally {
          frame.close();
          this.reading = false;
        }
      }
      stop() {
        this.source++;
        this.videoFrame = void 0;
        this.nativeOnly = false;
        this.reported = false;
        this.cleanFrame();
        if (this.stream)
          for (const track of this.stream.getTracks())
            track.stop();
        this.stream = void 0;
      }
    };
  }
});

// src/index.ts
var index_exports = {};
__export(index_exports, {
  AddressBadge: () => AddressBadge,
  AddressInput: () => AddressInput,
  AllowanceTable: () => AllowanceTable,
  ApproveAndCallButton: () => ApproveAndCallButton,
  ChainGuard: () => ChainGuard,
  CryptoCheckout: () => CryptoCheckout,
  DelegateVotes: () => DelegateVotes,
  GasFeePreview: () => GasFeePreview,
  MerkleClaim: () => MerkleClaim,
  ProposalCard: () => ProposalCard,
  RecipientCheck: () => RecipientCheck,
  SignContentButton: () => SignContentButton,
  SignedContent: () => SignedContent,
  SiweButton: () => SiweButton,
  SplitPaymentDrawer: () => SplitPaymentDrawer,
  SubscribeButton: () => SubscribeButton,
  SupporterWall: () => SupporterWall,
  TicketPass: () => TicketPass,
  TicketScanner: () => TicketScanner,
  TipDrawer: () => TipDrawer,
  TokenAmountInput: () => TokenAmountInput,
  TokenGate: () => TokenGate,
  TxPreview: () => TxPreview,
  TxStatus: () => TxStatus,
  VaultCard: () => VaultCard,
  VestingSchedule: () => VestingSchedule,
  WithdrawalTracker: () => WithdrawalTracker,
  findLookalike: () => findLookalike,
  formatSiweMessage: () => formatSiweMessage,
  getPaymentUri: () => getPaymentUri,
  getRememberedRecipients: () => getRememberedRecipients,
  getSplitBps: () => getSplitBps,
  getWalletErrorMessage: () => getWalletErrorMessage,
  rememberRecipient: () => rememberRecipient,
  splitAmount: () => splitAmount,
  usdToTokenAmount: () => usdToTokenAmount
});
module.exports = __toCommonJS(index_exports);

// src/components/Tip.tsx
var React5 = __toESM(require("react"));
var import_wagmi = require("wagmi");
var import_viem2 = require("viem");

// src/components/ui/drawer.tsx
var React = __toESM(require("react"));
var import_vaul = require("vaul");

// lib/utils.ts
var import_clsx = require("clsx");
var import_tailwind_merge = require("tailwind-merge");
function cn(...inputs) {
  return (0, import_tailwind_merge.twMerge)((0, import_clsx.clsx)(inputs));
}

// src/components/ui/drawer.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var Drawer = ({
  shouldScaleBackground = true,
  ...props
}) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Root,
  {
    shouldScaleBackground,
    ...props
  }
);
Drawer.displayName = "Drawer";
var DrawerTrigger = import_vaul.Drawer.Trigger;
var DrawerPortal = import_vaul.Drawer.Portal;
var DrawerClose = import_vaul.Drawer.Close;
var DrawerOverlay = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Overlay,
  {
    ref,
    className: cn("fixed inset-0 z-50 bg-black/80", className),
    ...props
  }
));
DrawerOverlay.displayName = import_vaul.Drawer.Overlay.displayName;
var DrawerContent = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerPortal, { children: [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerOverlay, {}),
  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    import_vaul.Drawer.Content,
    {
      ref,
      className: cn(
        "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[10px] border bg-background",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" }),
        children
      ]
    }
  )
] }));
DrawerContent.displayName = "DrawerContent";
var DrawerHeader = ({
  className,
  ...props
}) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  "div",
  {
    className: cn("grid gap-1.5 p-4 text-center sm:text-left", className),
    ...props
  }
);
DrawerHeader.displayName = "DrawerHeader";
var DrawerFooter = ({
  className,
  ...props
}) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  "div",
  {
    className: cn("mt-auto flex flex-col gap-2 p-4", className),
    ...props
  }
);
DrawerFooter.displayName = "DrawerFooter";
var DrawerTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Title,
  {
    ref,
    className: cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    ),
    ...props
  }
));
DrawerTitle.displayName = import_vaul.Drawer.Title.displayName;
var DrawerDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
DrawerDescription.displayName = import_vaul.Drawer.Description.displayName;

// src/components/ui/input.tsx
var React2 = __toESM(require("react"));
var import_jsx_runtime2 = require("react/jsx-runtime");
var Input = React2.forwardRef(
  ({ className, type, ...props }, ref) => {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "input",
      {
        type,
        className: cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        ),
        ref,
        ...props
      }
    );
  }
);
Input.displayName = "Input";

// public/logos/polygon_logo.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function PolygonLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "svg",
    {
      width: "360",
      height: "360",
      viewBox: "0 0 360 360",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { width: "360", height: "360", rx: "180", fill: "#6C00F6" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "path",
          {
            d: "M218.804 99.5819L168.572 128.432V218.473L140.856 234.539L112.97 218.46V186.313L140.856 170.39L158.786 180.788V154.779L140.699 144.511L90.4795 173.687V231.399L140.869 260.418L191.088 231.399V141.371L218.974 125.291L246.846 141.371V173.374L218.974 189.597L200.887 179.107V204.986L218.804 215.319L269.519 186.47V128.432L218.804 99.5819Z",
            fill: "white"
          }
        )
      ]
    }
  );
}

// public/logos/optimism_logo.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function OptimismLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
    "svg",
    {
      width: "500",
      height: "500",
      viewBox: "0 0 500 500",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "250", cy: "250", r: "250", fill: "#FF0420" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "path",
          {
            d: "M177.133 316.446C162.247 316.446 150.051 312.943 140.544 305.938C131.162 298.808 126.471 288.676 126.471 275.541C126.471 272.789 126.784 269.411 127.409 265.408C129.036 256.402 131.35 245.581 134.352 232.947C142.858 198.547 164.812 181.347 200.213 181.347C209.845 181.347 218.476 182.973 226.107 186.225C233.738 189.352 239.742 194.106 244.12 200.486C248.498 206.74 250.688 214.246 250.688 223.002C250.688 225.629 250.375 228.944 249.749 232.947C247.873 244.08 245.621 254.901 242.994 265.408C238.616 282.546 231.048 295.368 220.29 303.874C209.532 312.255 195.147 316.446 177.133 316.446ZM179.76 289.426C186.766 289.426 192.707 287.362 197.586 283.234C202.59 279.106 206.155 272.789 208.281 264.283C211.158 252.524 213.348 242.266 214.849 233.51C215.349 230.883 215.599 228.194 215.599 225.441C215.599 214.058 209.657 208.366 197.774 208.366C190.768 208.366 184.764 210.43 179.76 214.558C174.882 218.687 171.379 225.004 169.253 233.51C167.001 241.891 164.749 252.149 162.498 264.283C161.997 266.784 161.747 269.411 161.747 272.163C161.747 283.672 167.752 289.426 179.76 289.426Z",
            fill: "white"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "path",
          {
            d: "M259.303 314.57C257.927 314.57 256.863 314.132 256.113 313.256C255.487 312.255 255.3 311.13 255.55 309.879L281.444 187.914C281.694 186.538 282.382 185.412 283.508 184.536C284.634 183.661 285.822 183.223 287.073 183.223H336.985C350.87 183.223 362.003 186.1 370.384 191.854C378.891 197.609 383.144 205.927 383.144 216.81C383.144 219.937 382.769 223.19 382.018 226.567C378.891 240.953 372.574 251.586 363.067 258.466C353.685 265.346 340.8 268.786 324.413 268.786H299.082L290.451 309.879C290.2 311.255 289.512 312.38 288.387 313.256C287.261 314.132 286.072 314.57 284.822 314.57H259.303ZM325.727 242.892C330.98 242.892 335.546 241.453 339.424 238.576C343.427 235.699 346.054 231.571 347.305 226.192C347.68 224.065 347.868 222.189 347.868 220.563C347.868 216.935 346.805 214.183 344.678 212.307C342.551 210.305 338.924 209.305 333.795 209.305H311.278L304.148 242.892H325.727Z",
            fill: "white"
          }
        )
      ]
    }
  );
}

// public/logos/base_logo.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function BaseLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    "svg",
    {
      width: "146",
      height: "146",
      viewBox: "0 0 146 146",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("circle", { cx: "73", cy: "73", r: "73", fill: "#0052FF" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "path",
          {
            d: "M73.323 123.729C101.617 123.729 124.553 100.832 124.553 72.5875C124.553 44.343 101.617 21.4463 73.323 21.4463C46.4795 21.4463 24.4581 42.0558 22.271 68.2887H89.9859V76.8864H22.271C24.4581 103.119 46.4795 123.729 73.323 123.729Z",
            fill: "white"
          }
        )
      ]
    }
  );
}

// public/logos/ethereum_logo.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function EthereumLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "svg",
    {
      width: "500",
      height: "500",
      viewBox: "-120 -30 500 500",
      version: "1.1",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "g",
        {
          stroke: "none",
          strokeWidth: "1",
          fill: "none",
          fillRule: "evenodd",
          children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("g", { fillRule: "nonzero", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#343434",
                points: "127.56 0 125.09 9.14 125.09 279.64 127.56 281.87 255.12 210.98"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#8C8C8C",
                points: "127.56 0 0 210.98 127.56 281.87 127.56 150.86"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#3C3C3B",
                points: "127.56 302.71 126.14 304.32 126.14 414.35 127.56 417 255.19 237.89"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#8C8C8C",
                points: "127.56 417 127.56 302.71 0 237.89"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#141414",
                points: "127.56 281.87 255.12 210.98 127.56 150.86"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#393939",
                points: "0 210.98 127.56 281.87 127.56 150.86"
              }
            )
          ] })
        }
      )
    }
  );
}

// src/components/ui/select.tsx
var React3 = __toESM(require("react"));
var SelectPrimitive = __toESM(require("@radix-ui/react-select"));
var import_lucide_react = require("lucide-react");
var import_jsx_runtime7 = require("react/jsx-runtime");
var Select = SelectPrimitive.Root;
var SelectValue = SelectPrimitive.Value;
var SelectTrigger = React3.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  SelectPrimitive.Trigger,
  {
    ref,
    className: cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.ChevronDown, { className: "h-4 w-4 opacity-50" }) })
    ]
  }
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;
var SelectScrollUpButton = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn(
      "flex cursor-default items-center justify-center py-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.ChevronUp, { className: "h-4 w-4" })
  }
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;
var SelectScrollDownButton = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn(
      "flex cursor-default items-center justify-center py-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.ChevronDown, { className: "h-4 w-4" })
  }
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
var SelectContent = React3.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.Portal, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  SelectPrimitive.Content,
  {
    ref,
    className: cn(
      "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
      className
    ),
    position,
    ...props,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectScrollUpButton, {}),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        SelectPrimitive.Viewport,
        {
          className: cn(
            "p-1",
            position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
          ),
          children
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectScrollDownButton, {})
    ]
  }
) }));
SelectContent.displayName = SelectPrimitive.Content.displayName;
var SelectLabel = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("py-1.5 pl-8 pr-2 text-sm font-semibold", className),
    ...props
  }
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;
var SelectItem = React3.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    ),
    ...props,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.Check, { className: "h-4 w-4" }) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.ItemText, { children })
    ]
  }
));
SelectItem.displayName = SelectPrimitive.Item.displayName;
var SelectSeparator = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-muted", className),
    ...props
  }
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

// src/components/ui/button.tsx
var React4 = __toESM(require("react"));
var import_react_slot = require("@radix-ui/react-slot");
var import_class_variance_authority = require("class-variance-authority");
var import_jsx_runtime8 = require("react/jsx-runtime");
var buttonVariants = (0, import_class_variance_authority.cva)(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
var Button = React4.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? import_react_slot.Slot : "button";
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      Comp,
      {
        className: cn(buttonVariants({ variant, size, className })),
        ref,
        ...props
      }
    );
  }
);
Button.displayName = "Button";

// src/currencies.ts
var import_viem = require("viem");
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
function parseAmount(amount, decimals) {
  const match = /^(\d*)\.?(\d*)$/.exec(amount.trim());
  if (!match || match[2].length > decimals) return void 0;
  const value = (0, import_viem.parseUnits)(`${match[1] || "0"}.${match[2] || "0"}`, decimals);
  return value > 0n ? value : void 0;
}

// src/components/Tip.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var transferAbi = (0, import_viem2.parseAbi)(["function transfer(address to, uint256 amount)"]);
var chainLogos = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo
};
var chainShadows = {
  1: "shadow-gray-600",
  10: "shadow-red-600",
  137: "shadow-violet-600",
  8453: "shadow-blue-600"
};
function getErrorMessage(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
function TipDrawer({
  tipJarAddress,
  title = "Send a tip!",
  description = "Show your appreciation with a tip.",
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  trigger,
  className
}) {
  const amountId = React5.useId();
  const [amount, setAmount] = React5.useState("");
  const [currencyId, setCurrencyId] = React5.useState("");
  const [isSending, setIsSending] = React5.useState(false);
  const [error, setError] = React5.useState("");
  const [tip, setTip] = React5.useState();
  const { address: account, chainId: walletChainId } = (0, import_wagmi.useAccount)();
  const currentChainId = (0, import_wagmi.useChainId)();
  const configChains = (0, import_wagmi.useChains)();
  const { switchChainAsync } = (0, import_wagmi.useSwitchChain)();
  const { sendTransactionAsync } = (0, import_wagmi.useSendTransaction)();
  const { writeContractAsync } = (0, import_wagmi.useWriteContract)();
  const receipt = (0, import_wagmi.useWaitForTransactionReceipt)({
    hash: tip?.hash,
    chainId: tip?.chainId,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false }
  });
  const chains = chainIds ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? []) : configChains;
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const value = currency && parseAmount(amount, currency.decimals);
  const isRecipientValid = (0, import_viem2.isAddress)(tipJarAddress) && tipJarAddress !== import_viem2.zeroAddress;
  const explorerUrl = configChains.find(({ id }) => id === tip?.chainId)?.blockExplorers?.default.url;
  let hint = "";
  if (!isRecipientValid) {
    hint = "Tips are unavailable: the recipient address is not valid.";
  } else if (!currencies.length) {
    hint = chain ? `There are no currencies to tip with on ${chain.name}.` : "Tips are unavailable: no supported chain is configured.";
  } else if (!account) {
    hint = "Connect your wallet to send a tip.";
  } else if (amount && currency && !value) {
    hint = `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  }
  const handleSwitchChain = async (id) => {
    setError("");
    try {
      await switchChainAsync({ chainId: id });
    } catch (error2) {
      setError(getErrorMessage(error2));
    }
  };
  const handleSend = async () => {
    if (!isRecipientValid || !chain || !currency || !value) return;
    const chainId = chain.id;
    setError("");
    setTip(void 0);
    setIsSending(true);
    try {
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
      const hash = currency.address ? await writeContractAsync({
        chainId,
        address: currency.address,
        abi: transferAbi,
        functionName: "transfer",
        args: [tipJarAddress, value]
      }) : await sendTransactionAsync({ chainId, to: tipJarAddress, value });
      setTip({ hash, chainId });
      setAmount("");
    } catch (error2) {
      setError(getErrorMessage(error2));
    } finally {
      setIsSending(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Drawer, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
      Button,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        className: cn("flex items-center gap-2", className),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(PointerIcon, { className: "h-5 w-5", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "Send Tip" })
        ]
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerTitle, { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerDescription, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { children: description }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos[id];
          const isSelected = id === chain?.id;
          return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
            Button,
            {
              type: "button",
              onClick: () => handleSwitchChain(id),
              disabled: isSending,
              size: "sm",
              "aria-pressed": isSelected,
              className: cn(
                "h-8 gap-2 border",
                isSelected && "border-primary bg-accent shadow-md",
                isSelected && chainShadows[id]
              ),
              variant: isSelected ? "outline" : "secondary",
              children: [
                Logo && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          Select,
          {
            value: currency?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isSending,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(SelectItem, { value: id, children: [
                name,
                " (",
                symbol,
                ")"
              ] }, id)) })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("label", { htmlFor: amountId, className: "text-sm font-medium", children: "Amount" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            Input,
            {
              id: amountId,
              placeholder: "Enter amount",
              value: amount,
              onChange: (event) => setAmount(event.target.value),
              disabled: isSending,
              inputMode: "decimal",
              autoComplete: "off"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "break-words text-red-600", children: error }),
          tip && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("p", { children: [
            receipt.isSuccess ? "Thanks for the tip! \u{1F680}" : receipt.isError ? "Your tip failed or could not be confirmed." : "Tip sent. Waiting for confirmation\u2026",
            " ",
            explorerUrl && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "a",
              {
                href: `${explorerUrl}/tx/${tip.hash}`,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "text-blue-500 underline",
                children: "View transaction"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(DrawerFooter, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          Button,
          {
            type: "button",
            onClick: handleSend,
            disabled: !isRecipientValid || !account || !value || isSending,
            children: isSending ? "Confirm in your wallet\u2026" : currency && value ? `Send ${(0, import_viem2.formatUnits)(value, currency.decimals)} ${currency.symbol}` : "Send"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerClose, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Button, { type: "button", variant: "outline", children: tip ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}
function PointerIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
    "svg",
    {
      ...props,
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M22 14a8 8 0 0 1-8 8" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M18 11v-1a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M14 10V9a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v1" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M10 9.5V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" })
      ]
    }
  );
}

// src/components/AddressBadge.tsx
var React6 = __toESM(require("react"));
var import_lucide_react2 = require("lucide-react");
var import_viem3 = require("viem");
var import_ens = require("viem/ens");
var import_wagmi2 = require("wagmi");
var import_jsx_runtime10 = require("react/jsx-runtime");
var sizeClasses = {
  sm: {
    container: "gap-1.5 px-2 py-1 text-xs",
    avatar: "h-4 w-4",
    icon: "h-3 w-3",
    action: "h-5 w-5"
  },
  md: {
    container: "gap-2 px-2.5 py-1.5 text-sm",
    avatar: "h-5 w-5",
    icon: "h-3.5 w-3.5",
    action: "h-6 w-6"
  },
  lg: {
    container: "gap-2.5 px-3 py-2 text-base",
    avatar: "h-6 w-6",
    icon: "h-4 w-4",
    action: "h-7 w-7"
  }
};
function truncateAddress(address, prefixLength, suffixLength) {
  if (address.length <= prefixLength + suffixLength + 1) return address;
  return `${address.slice(0, prefixLength)}\u2026${address.slice(-suffixLength)}`;
}
function safeNormalizeEns(name) {
  if (!name) return void 0;
  try {
    return (0, import_ens.normalize)(name);
  } catch {
    return name;
  }
}
function getIdenticonStyle(seed) {
  const hex = seed.replace(/^0x/i, "").padEnd(12, "0");
  const hue1 = parseInt(hex.slice(0, 4), 16) % 360;
  const hue2 = (hue1 + 60 + parseInt(hex.slice(4, 8), 16) % 120) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue1} 70% 55%), hsl(${hue2} 70% 45%))`
  };
}
function buildExplorerAddressUrl(explorerUrl, address) {
  if (!explorerUrl) return void 0;
  const trimmed = explorerUrl.replace(/\/+$/, "");
  if (trimmed.includes("/address/")) return trimmed;
  return `${trimmed}/address/${address}`;
}
function AddressBadge({
  address,
  chainId,
  ensChainId = 1,
  showEns = true,
  showAvatar = true,
  copyable = true,
  showExplorerLink = true,
  explorerUrl,
  prefixLength = 6,
  suffixLength = 4,
  full = false,
  size = "md",
  copiedDuration = 2e3,
  onCopy,
  className
}) {
  const [copied, setCopied] = React6.useState(false);
  const [avatarFailed, setAvatarFailed] = React6.useState(false);
  const copyTimerRef = React6.useRef(null);
  const validAddress = (0, import_viem3.isAddress)(address, { strict: false }) ? (0, import_viem3.getAddress)(address) : void 0;
  const displayAddress = validAddress ?? address;
  const currentChainId = (0, import_wagmi2.useChainId)();
  const chains = (0, import_wagmi2.useChains)();
  const targetChainId = chainId ?? currentChainId;
  const { data: ensName } = (0, import_wagmi2.useEnsName)({
    address: validAddress,
    chainId: ensChainId,
    query: { enabled: Boolean(showEns && validAddress) }
  });
  const normalizedEns = safeNormalizeEns(ensName);
  const { data: ensAvatar } = (0, import_wagmi2.useEnsAvatar)({
    name: normalizedEns,
    chainId: ensChainId,
    query: { enabled: Boolean(showAvatar && showEns && normalizedEns) }
  });
  React6.useEffect(() => {
    setAvatarFailed(false);
  }, [ensAvatar]);
  React6.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);
  const chainExplorerBase = chains.find(({ id }) => id === targetChainId)?.blockExplorers?.default?.url;
  const resolvedExplorerUrl = buildExplorerAddressUrl(
    explorerUrl ?? chainExplorerBase,
    displayAddress
  );
  const formattedAddress = full ? displayAddress : truncateAddress(displayAddress, prefixLength, suffixLength);
  const primaryLabel = showEns && ensName ? ensName : formattedAddress;
  const styles = sizeClasses[size];
  const handleCopy = async () => {
    if (!validAddress) return;
    try {
      let didCopy = false;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayAddress);
        didCopy = true;
      } else if (typeof document !== "undefined" && document.execCommand) {
        const textarea = document.createElement("textarea");
        textarea.value = displayAddress;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          didCopy = document.execCommand("copy");
        } finally {
          document.body.removeChild(textarea);
        }
      }
      if (!didCopy) {
        setCopied(false);
        return;
      }
      setCopied(true);
      onCopy?.(displayAddress);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, copiedDuration);
    } catch {
      setCopied(false);
    }
  };
  if (!validAddress) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      "span",
      {
        role: "status",
        className: cn(
          "inline-flex items-center rounded-md border border-red-300 bg-background font-medium text-red-600",
          styles.container,
          className
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "Invalid address" })
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
    "span",
    {
      className: cn(
        "inline-flex items-center rounded-md border border-input bg-background font-medium text-foreground",
        styles.container,
        className
      ),
      children: [
        showAvatar && (ensAvatar && !avatarFailed ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "img",
          {
            src: ensAvatar,
            alt: ensName ?? displayAddress,
            onError: () => setAvatarFailed(true),
            className: cn("shrink-0 rounded-full object-cover", styles.avatar)
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "span",
          {
            "aria-hidden": "true",
            style: getIdenticonStyle(displayAddress),
            className: cn("shrink-0 rounded-full", styles.avatar)
          }
        )),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "span",
          {
            className: cn("truncate", !(showEns && ensName) && "font-mono"),
            title: displayAddress,
            children: primaryLabel
          }
        ),
        copyable && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "button",
            {
              type: "button",
              onClick: handleCopy,
              "aria-label": copied ? "Copied address" : "Copy address",
              title: copied ? "Copied!" : "Copy address",
              className: cn(
                "inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                styles.action
              ),
              children: copied ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
                import_lucide_react2.Check,
                {
                  className: cn(styles.icon, "text-emerald-600"),
                  "aria-hidden": true
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react2.Copy, { className: styles.icon, "aria-hidden": true })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sr-only", "aria-live": "polite", children: copied ? "Address copied" : "" })
        ] }),
        showExplorerLink && resolvedExplorerUrl && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "a",
          {
            href: resolvedExplorerUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "View on block explorer",
            title: "View on block explorer",
            className: cn(
              "inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              styles.action
            ),
            children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react2.ExternalLink, { className: styles.icon, "aria-hidden": true })
          }
        )
      ]
    }
  );
}

// src/components/AddressInput.tsx
var React7 = __toESM(require("react"));
var import_lucide_react3 = require("lucide-react");
var import_viem4 = require("viem");
var import_ens2 = require("viem/ens");
var import_wagmi3 = require("wagmi");
var import_jsx_runtime11 = require("react/jsx-runtime");
function truncateAddress2(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
function getIdenticonStyle2(seed) {
  const hex = seed.replace(/^0x/i, "").padEnd(12, "0");
  const hue1 = parseInt(hex.slice(0, 4), 16) % 360;
  const hue2 = (hue1 + 60 + parseInt(hex.slice(4, 8), 16) % 120) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue1} 70% 55%), hsl(${hue2} 70% 45%))`
  };
}
function looksLikeEnsName(value) {
  if (!value || value.startsWith("0x") || value.startsWith("0X")) return false;
  if (/\s/.test(value)) return false;
  const parts = value.split(".");
  return parts.length >= 2 && parts.every((part) => part.length > 0);
}
function tryNormalizeEns(value) {
  try {
    return { normalized: (0, import_ens2.normalize)(value), invalid: false };
  } catch {
    return { normalized: void 0, invalid: true };
  }
}
function AddressInput({
  value,
  defaultValue = "",
  onChange,
  onResolve,
  ensChainId = 1,
  enableEns = true,
  strictChecksum = true,
  disallowZeroAddress = false,
  label,
  placeholder = "0x\u2026 or name.eth",
  disabled = false,
  id,
  name,
  error: externalError,
  className,
  inputClassName
}) {
  const generatedId = React7.useId();
  const inputId = id ?? generatedId;
  const statusId = `${inputId}-status`;
  const isControlled = value !== void 0;
  const [internalValue, setInternalValue] = React7.useState(defaultValue);
  const [avatarFailed, setAvatarFailed] = React7.useState(false);
  const rawValue = isControlled ? value : internalValue;
  const trimmed = rawValue.trim();
  let directAddress = null;
  let syncError = null;
  let ensLookupName;
  if (trimmed) {
    if (trimmed.startsWith("0x") || trimmed.startsWith("0X")) {
      if (!(0, import_viem4.isAddress)(trimmed, { strict: false })) {
        syncError = "Invalid Ethereum address.";
      } else if (strictChecksum && !(0, import_viem4.isAddress)(trimmed, { strict: true })) {
        syncError = "Invalid address checksum.";
      } else {
        const checksummed = (0, import_viem4.getAddress)(trimmed);
        if (disallowZeroAddress && checksummed === import_viem4.zeroAddress) {
          syncError = "Zero address is not allowed.";
        } else {
          directAddress = checksummed;
        }
      }
    } else if (looksLikeEnsName(trimmed)) {
      if (!enableEns) {
        syncError = "Invalid Ethereum address.";
      } else {
        const { normalized, invalid } = tryNormalizeEns(trimmed);
        if (invalid || !normalized) {
          syncError = "Invalid ENS name.";
        } else {
          ensLookupName = normalized;
        }
      }
    } else {
      syncError = "Enter a valid Ethereum address or ENS name.";
    }
  }
  const ensAddressQuery = (0, import_wagmi3.useEnsAddress)({
    name: ensLookupName,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && ensLookupName) }
  });
  const reverseEnsQuery = (0, import_wagmi3.useEnsName)({
    address: directAddress ?? void 0,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && directAddress) }
  });
  let resolvedAddress = directAddress;
  let asyncError = null;
  if (ensLookupName) {
    if (ensAddressQuery.isError) {
      asyncError = "Could not resolve ENS name.";
    } else if (ensAddressQuery.isSuccess) {
      if (!ensAddressQuery.data) {
        asyncError = "ENS name could not be resolved.";
      } else {
        const checksummed = (0, import_viem4.getAddress)(ensAddressQuery.data);
        if (disallowZeroAddress && checksummed === import_viem4.zeroAddress) {
          asyncError = "Zero address is not allowed.";
        } else {
          resolvedAddress = checksummed;
        }
      }
    }
  }
  const resolvedEnsName = ensLookupName ? resolvedAddress ? ensLookupName : null : reverseEnsQuery.data ?? null;
  const avatarQueryName = React7.useMemo(() => {
    if (!enableEns || !resolvedEnsName) return void 0;
    return tryNormalizeEns(resolvedEnsName).normalized;
  }, [enableEns, resolvedEnsName]);
  const ensAvatarQuery = (0, import_wagmi3.useEnsAvatar)({
    name: avatarQueryName,
    chainId: ensChainId,
    query: { enabled: Boolean(avatarQueryName) }
  });
  const resolvedAvatar = ensAvatarQuery.data ?? null;
  React7.useEffect(() => {
    setAvatarFailed(false);
  }, [resolvedAvatar]);
  const isResolving = Boolean(
    ensLookupName && (ensAddressQuery.isLoading || ensAddressQuery.isFetching) && !resolvedAddress && !asyncError
  );
  const displayError = externalError || syncError || asyncError;
  const onChangeRef = React7.useRef(onChange);
  onChangeRef.current = onChange;
  const onResolveRef = React7.useRef(onResolve);
  onResolveRef.current = onResolve;
  const hasMountedRef = React7.useRef(false);
  const lastEmittedChangeRef = React7.useRef("");
  const lastEmittedResolveRef = React7.useRef("");
  React7.useEffect(() => {
    const changeKey = `${resolvedAddress ?? ""}|${rawValue}`;
    const resolveKey = `${resolvedAddress ?? ""}|${resolvedEnsName ?? ""}|${resolvedAvatar ?? ""}|${trimmed}`;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastEmittedChangeRef.current = changeKey;
      if (resolvedAddress) {
        lastEmittedResolveRef.current = resolveKey;
        onResolveRef.current?.({
          address: resolvedAddress,
          ensName: resolvedEnsName,
          ensAvatar: resolvedAvatar,
          input: trimmed
        });
      }
      return;
    }
    if (changeKey !== lastEmittedChangeRef.current) {
      lastEmittedChangeRef.current = changeKey;
      onChangeRef.current?.(resolvedAddress, rawValue);
    }
    if (resolveKey !== lastEmittedResolveRef.current) {
      lastEmittedResolveRef.current = resolveKey;
      onResolveRef.current?.({
        address: resolvedAddress,
        ensName: resolvedEnsName,
        ensAvatar: resolvedAvatar,
        input: trimmed
      });
    }
  }, [resolvedAddress, resolvedEnsName, resolvedAvatar, rawValue, trimmed]);
  const handleInputChange = (event) => {
    const next = event.target.value;
    if (!isControlled) {
      setInternalValue(next);
    }
    if (isControlled) {
      const nextTrimmed = next.trim();
      let nextAddress = null;
      if (nextTrimmed && (nextTrimmed.startsWith("0x") || nextTrimmed.startsWith("0X")) && (0, import_viem4.isAddress)(nextTrimmed, { strict: strictChecksum })) {
        const checksummed = (0, import_viem4.getAddress)(nextTrimmed);
        if (!disallowZeroAddress || checksummed !== import_viem4.zeroAddress) {
          nextAddress = checksummed;
        }
      }
      lastEmittedChangeRef.current = `${nextAddress ?? ""}|${next}`;
      onChangeRef.current?.(nextAddress, next);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: cn("flex flex-col gap-2", className), children: [
    label && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("label", { htmlFor: inputId, className: "text-sm font-medium", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "relative flex items-center", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        Input,
        {
          id: inputId,
          name,
          value: rawValue,
          onChange: handleInputChange,
          placeholder,
          disabled,
          autoComplete: "off",
          spellCheck: false,
          "aria-invalid": Boolean(displayError),
          "aria-describedby": displayError || isResolving || resolvedAddress ? statusId : void 0,
          className: cn(
            "pr-9 font-mono",
            displayError && "border-red-500 focus-visible:ring-red-500",
            inputClassName
          )
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "pointer-events-none absolute right-3 flex items-center", children: isResolving ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        import_lucide_react3.Loader2,
        {
          className: "h-4 w-4 animate-spin text-muted-foreground",
          "aria-hidden": true
        }
      ) : displayError ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react3.AlertCircle, { className: "h-4 w-4 text-red-600", "aria-hidden": true }) : resolvedAddress ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react3.Check, { className: "h-4 w-4 text-emerald-600", "aria-hidden": true }) : null })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { id: statusId, className: "text-sm empty:hidden", "aria-live": "polite", children: displayError ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { role: "alert", className: "text-red-600", children: displayError }) : isResolving ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { className: "text-muted-foreground", children: "Resolving ENS name\u2026" }) : resolvedAddress ? /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "flex items-center gap-2 rounded-md border border-input bg-muted/40 px-2.5 py-1.5 text-xs", children: [
      resolvedAvatar && !avatarFailed ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        "img",
        {
          src: resolvedAvatar,
          alt: resolvedEnsName ?? resolvedAddress,
          onError: () => setAvatarFailed(true),
          className: "h-5 w-5 shrink-0 rounded-full object-cover"
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        "span",
        {
          "aria-hidden": "true",
          style: getIdenticonStyle2(resolvedAddress),
          className: "h-5 w-5 shrink-0 rounded-full"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "flex min-w-0 flex-col", children: [
        resolvedEnsName && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "truncate font-medium text-foreground", children: resolvedEnsName }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "span",
          {
            className: "truncate font-mono text-muted-foreground",
            title: resolvedAddress,
            children: truncateAddress2(resolvedAddress)
          }
        )
      ] })
    ] }) : null })
  ] });
}

// src/components/AllowanceTable.tsx
var React8 = __toESM(require("react"));
var import_wagmi4 = require("wagmi");
var import_actions = require("wagmi/actions");
var import_viem5 = require("viem");
var import_jsx_runtime12 = require("react/jsx-runtime");
var approveAbi = (0, import_viem5.parseAbi)([
  "function approve(address spender, uint256 amount)"
]);
var unlimitedThreshold = import_viem5.maxUint256 / 2n;
function getErrorMessage2(error) {
  const { shortMessage, message } = error ?? {};
  return shortMessage || message || "Something went wrong. Please try again.";
}
var shorten = (address) => `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
function AllowanceTable({ items, className }) {
  const [rows, setRows] = React8.useState({});
  const [capping, setCapping] = React8.useState();
  const [capAmount, setCapAmount] = React8.useState("");
  const config = (0, import_wagmi4.useConfig)();
  const { address: account, chainId: walletChainId } = (0, import_wagmi4.useAccount)();
  const currentChainId = (0, import_wagmi4.useChainId)();
  const { switchChainAsync } = (0, import_wagmi4.useSwitchChain)();
  const { writeContractAsync } = (0, import_wagmi4.useWriteContract)();
  const resolved = items.map((item) => ({
    ...item,
    chainId: item.chainId ?? currentChainId
  }));
  const keyOf = (item) => `${item.chainId}:${item.token}:${item.spender}`;
  const contracts = resolved.flatMap((item) => {
    const base = { chainId: item.chainId, address: item.token, abi: import_viem5.erc20Abi };
    return [
      {
        ...base,
        functionName: "allowance",
        args: [account, item.spender]
      },
      ...item.symbol === void 0 ? [{ ...base, functionName: "symbol" }] : [],
      ...item.decimals === void 0 ? [{ ...base, functionName: "decimals" }] : []
    ];
  });
  const reads = (0, import_wagmi4.useReadContracts)({
    contracts,
    query: { enabled: !!account && items.length > 0 }
  });
  let cursor = 0;
  const entries = resolved.map((item) => {
    const results = reads.data;
    const next = () => results?.[cursor++];
    const allowance = next();
    const symbol = item.symbol === void 0 ? next() : void 0;
    const decimals = item.decimals === void 0 ? next() : void 0;
    return {
      item,
      key: keyOf(item),
      allowance: allowance?.status === "success" ? allowance.result : void 0,
      symbol: item.symbol ?? (symbol?.status === "success" ? symbol.result : ""),
      decimals: item.decimals ?? (decimals?.status === "success" ? Number(decimals.result) : void 0),
      failed: allowance?.status === "failure"
    };
  });
  const setRow = (key, state) => setRows((rows2) => {
    const { [key]: _, ...rest } = rows2;
    return state ? { ...rest, [key]: state } : rest;
  });
  const sendApproval = async (item, key, value) => {
    setRow(key, { status: "pending" });
    try {
      if (walletChainId !== item.chainId) {
        await switchChainAsync({ chainId: item.chainId });
      }
      const hash = await writeContractAsync({
        chainId: item.chainId,
        address: item.token,
        abi: approveAbi,
        functionName: "approve",
        args: [item.spender, value]
      });
      const receipt = await (0, import_actions.waitForTransactionReceipt)(config, {
        chainId: item.chainId,
        hash
      });
      if (receipt.status !== "success") {
        throw new Error("The transaction failed.");
      }
      setRow(key, { status: "confirmed" });
      await reads.refetch();
    } catch (error) {
      setRow(key, { status: "error", error: getErrorMessage2(error) });
    }
  };
  if (!account) {
    return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: `text-sm text-muted-foreground ${className ?? ""}`.trim(), children: "Connect your wallet to see your token allowances." });
  }
  if (!items.length) {
    return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: `text-sm text-muted-foreground ${className ?? ""}`.trim(), children: "No allowances to show." });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("table", { className: "w-full text-sm", children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("tr", { className: "border-b text-left", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Spender" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Token" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Allowance" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Actions" })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("tbody", { children: entries.map(({ item, key, allowance, symbol, decimals, failed }) => {
      const row = rows[key];
      const isPending = row?.status === "pending";
      const isCapping = capping === key;
      const capValue = decimals === void 0 || !/^\d*\.?\d+$|^\d+\.?$/.test(capAmount.trim()) ? void 0 : (() => {
        const [whole, fraction = ""] = capAmount.trim().split(".");
        return fraction.length > decimals ? void 0 : (0, import_viem5.parseUnits)(
          `${whole || "0"}.${fraction || "0"}`,
          decimals
        );
      })();
      return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("tr", { className: "border-b align-top", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("td", { className: "p-2", children: item.spenderName ?? shorten(item.spender) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("td", { className: "p-2", children: symbol || shorten(item.token) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("td", { className: "p-2", children: allowance === void 0 || decimals === void 0 ? failed ? "Unavailable" : "Loading\u2026" : allowance >= unlimitedThreshold ? "Unlimited" : (0, import_viem5.formatUnits)(allowance, decimals) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("td", { className: "p-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
              Button,
              {
                type: "button",
                size: "sm",
                variant: "outline",
                onClick: () => sendApproval(item, key, 0n),
                disabled: isPending || !allowance,
                "aria-label": `Revoke ${item.spenderName ?? item.spender}`,
                children: "Revoke"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
              Button,
              {
                type: "button",
                size: "sm",
                variant: "secondary",
                onClick: () => {
                  setCapping(isCapping ? void 0 : key);
                  setCapAmount("");
                },
                disabled: isPending || decimals === void 0,
                "aria-label": `Cap ${item.spenderName ?? item.spender}`,
                children: "Cap"
              }
            ),
            isCapping && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(import_jsx_runtime12.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                Input,
                {
                  className: "h-8 w-28",
                  placeholder: "New cap",
                  "aria-label": "New cap",
                  inputMode: "decimal",
                  autoComplete: "off",
                  value: capAmount,
                  onChange: (event) => setCapAmount(event.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                Button,
                {
                  type: "button",
                  size: "sm",
                  onClick: () => {
                    if (capValue === void 0) return;
                    setCapping(void 0);
                    sendApproval(item, key, capValue);
                  },
                  disabled: isPending || capValue === void 0,
                  children: "Set cap"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "text-xs empty:hidden", "aria-live": "polite", children: [
            isPending && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "text-muted-foreground", children: "Waiting for confirmation\u2026" }),
            row?.status === "confirmed" && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { children: "Confirmed." }),
            row?.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "break-words text-red-600", children: row.error })
          ] })
        ] })
      ] }, key);
    }) })
  ] }) });
}

// src/components/ApproveAndCallButton.tsx
var React9 = __toESM(require("react"));
var import_wagmi5 = require("wagmi");
var import_actions2 = require("wagmi/actions");
var import_viem6 = require("viem");
var import_jsx_runtime13 = require("react/jsx-runtime");
var approveAbi2 = (0, import_viem6.parseAbi)([
  "function approve(address spender, uint256 amount)"
]);
var allowanceAbi = (0, import_viem6.parseAbi)([
  "function allowance(address owner, address spender) view returns (uint256)"
]);
function getErrorMessage3(error) {
  const { shortMessage, message } = error ?? {};
  return shortMessage || message || "Something went wrong. Please try again.";
}
function ApproveAndCallButton({
  token,
  spender,
  amount,
  approvalAmount,
  chainId: chainIdProp,
  call,
  onExecute,
  onApproved,
  onSuccess,
  onError,
  children = "Confirm",
  approveLabel = "Approve",
  disabled,
  className
}) {
  const [step, setStep] = React9.useState("idle");
  const [error, setError] = React9.useState("");
  const config = (0, import_wagmi5.useConfig)();
  const { address: account, chainId: walletChainId } = (0, import_wagmi5.useAccount)();
  const currentChainId = (0, import_wagmi5.useChainId)();
  const chainId = chainIdProp ?? currentChainId;
  const { switchChainAsync } = (0, import_wagmi5.useSwitchChain)();
  const { writeContractAsync } = (0, import_wagmi5.useWriteContract)();
  const allowance = (0, import_wagmi5.useReadContract)({
    chainId,
    address: token,
    abi: allowanceAbi,
    functionName: "allowance",
    args: account ? [account, spender] : void 0,
    query: { enabled: !!account }
  });
  const needsApproval = allowance.data === void 0 || allowance.data < amount;
  const isBusy = step !== "idle";
  const handleClick = async () => {
    if (!account) return;
    setError("");
    if (!call && !onExecute) {
      setError("Nothing to run: provide either call or onExecute.");
      return;
    }
    try {
      if (walletChainId !== chainId) {
        setStep("switching");
        await switchChainAsync({ chainId });
      }
      const fresh = await allowance.refetch();
      if (fresh.data === void 0 || fresh.data < amount) {
        setStep("approving");
        const value = approvalAmount !== void 0 && approvalAmount > amount ? approvalAmount : amount;
        const approvalHash = await writeContractAsync({
          chainId,
          address: token,
          abi: approveAbi2,
          functionName: "approve",
          args: [spender, value]
        });
        setStep("confirming");
        const receipt = await (0, import_actions2.waitForTransactionReceipt)(config, {
          chainId,
          hash: approvalHash
        });
        if (receipt.status !== "success") {
          throw new Error("The approval transaction failed.");
        }
        await allowance.refetch();
        onApproved?.(approvalHash);
      }
      setStep("executing");
      let hash;
      if (call) {
        hash = await writeContractAsync({
          chainId,
          ...call
        });
      } else {
        await onExecute?.();
      }
      onSuccess?.(hash);
    } catch (error2) {
      setError(getErrorMessage3(error2));
      onError?.(error2);
    } finally {
      setStep("idle");
    }
  };
  const label = step === "switching" ? "Switching network\u2026" : step === "approving" ? "Approve in your wallet\u2026" : step === "confirming" ? "Confirming approval\u2026" : step === "executing" ? "Confirm in your wallet\u2026" : needsApproval ? approveLabel : children;
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex flex-col gap-2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
      Button,
      {
        type: "button",
        onClick: handleClick,
        disabled: disabled || !account || isBusy || allowance.isLoading,
        className,
        children: label
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
      !account && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: "text-muted-foreground", children: "Connect your wallet to continue." }),
      error && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: "break-words text-red-600", children: error })
    ] })
  ] });
}

// src/components/ChainGuard.tsx
var React11 = __toESM(require("react"));
var import_lucide_react5 = require("lucide-react");
var import_wagmi7 = require("wagmi");

// src/components/TxStatus.tsx
var React10 = __toESM(require("react"));
var import_lucide_react4 = require("lucide-react");
var import_wagmi6 = require("wagmi");
var import_jsx_runtime14 = require("react/jsx-runtime");
function getWalletErrorMessage(error) {
  if (!error) return "Something went wrong. Please try again.";
  if (typeof error === "string") {
    return error.trim() || "Something went wrong. Please try again.";
  }
  const err2 = error;
  const cause = err2.cause && typeof err2.cause === "object" ? err2.cause : void 0;
  const code = err2.code ?? cause?.code;
  const name = err2.name ?? cause?.name ?? "";
  const combinedMessage = [
    err2.shortMessage,
    err2.message,
    cause?.shortMessage,
    cause?.message
  ].filter(Boolean).join(" ");
  if (code === 4001 || code === "ACTION_REJECTED" || name === "UserRejectedRequestError" || /user rejected|user denied|rejected the request/i.test(combinedMessage)) {
    return "Request was rejected in your wallet.";
  }
  if (name === "InsufficientFundsError" || /insufficient funds/i.test(combinedMessage)) {
    return "Insufficient funds for this transaction and gas fees.";
  }
  if (code === 4902 || name === "SwitchChainError" || /unrecognized chain|chain .* not added/i.test(combinedMessage)) {
    return "The requested network is not available in your wallet.";
  }
  if (/nonce too low/i.test(combinedMessage)) {
    return "Transaction nonce is too low. Please try again.";
  }
  if (/replacement transaction underpriced/i.test(combinedMessage)) {
    return "Replacement transaction fee is too low.";
  }
  if (err2.shortMessage) return err2.shortMessage;
  if (err2.message) return err2.message;
  return "Something went wrong. Please try again.";
}
function formatShortHash(hash) {
  if (hash.length <= 14) return hash;
  return `${hash.slice(0, 8)}\u2026${hash.slice(-6)}`;
}
function TxStatus({
  hash,
  chainId,
  confirmations,
  explorerUrl: customExplorerUrl,
  error: externalError,
  pendingMessage = "Transaction pending. Waiting for confirmation\u2026",
  confirmedMessage = "Transaction confirmed",
  revertedMessage = "Transaction reverted",
  onConfirmed,
  onError,
  className
}) {
  const currentChainId = (0, import_wagmi6.useChainId)();
  const chains = (0, import_wagmi6.useChains)();
  const resolvedChainId = chainId ?? currentChainId;
  const receipt = (0, import_wagmi6.useWaitForTransactionReceipt)({
    hash,
    chainId,
    confirmations,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false }
  });
  const confirmedNotifiedRef = React10.useRef(void 0);
  const errorNotifiedRef = React10.useRef(void 0);
  const isRevertedReceipt = receipt.data?.status === "reverted";
  const isConfirmed = Boolean(hash) && receipt.isSuccess && !isRevertedReceipt && Boolean(receipt.data);
  const isFailed = Boolean(externalError) || isRevertedReceipt || Boolean(hash) && receipt.isError;
  const isPending = Boolean(hash) && !isConfirmed && !isFailed;
  React10.useEffect(() => {
    if (isConfirmed && receipt.data && confirmedNotifiedRef.current !== receipt.data.transactionHash) {
      confirmedNotifiedRef.current = receipt.data.transactionHash;
      onConfirmed?.({
        blockNumber: receipt.data.blockNumber,
        gasUsed: receipt.data.gasUsed,
        transactionHash: receipt.data.transactionHash,
        status: receipt.data.status
      });
    }
  }, [isConfirmed, receipt.data, onConfirmed]);
  React10.useEffect(() => {
    const activeError = receipt.error ?? (isRevertedReceipt ? new Error("Transaction reverted") : void 0);
    if (activeError && errorNotifiedRef.current !== activeError) {
      errorNotifiedRef.current = activeError;
      onError?.(
        activeError instanceof Error ? activeError : new Error(getWalletErrorMessage(activeError))
      );
    }
  }, [receipt.error, isRevertedReceipt, onError]);
  if (!hash && !externalError) {
    return null;
  }
  const resolvedExplorerBase = customExplorerUrl ?? chains.find((c) => c.id === resolvedChainId)?.blockExplorers?.default.url;
  const txExplorerHref = hash && resolvedExplorerBase ? `${resolvedExplorerBase.replace(/\/+$/, "")}/tx/${hash}` : void 0;
  const errorDetail = externalError ? getWalletErrorMessage(externalError) : receipt.error ? getWalletErrorMessage(receipt.error) : void 0;
  const variantClasses = isConfirmed ? "border-emerald-500/40 bg-emerald-500/5 text-foreground" : isFailed ? "border-red-500/40 bg-red-500/5 text-foreground" : "border-border bg-card text-card-foreground";
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
    "div",
    {
      role: isFailed ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-2 rounded-lg border p-4 text-sm shadow-sm",
        variantClasses,
        className
      ),
      children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-start gap-2.5", children: [
        isPending && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          import_lucide_react4.Loader2,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 animate-spin text-muted-foreground",
            "aria-hidden": true
          }
        ),
        isConfirmed && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          import_lucide_react4.CheckCircle2,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-emerald-600",
            "aria-hidden": true
          }
        ),
        isFailed && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          import_lucide_react4.XCircle,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-red-600",
            "aria-hidden": true
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "min-w-0 flex-1 space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: "font-medium leading-snug", children: isConfirmed ? confirmedMessage : isFailed ? externalError ? "Transaction failed" : revertedMessage : pendingMessage }),
          isFailed && errorDetail && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: "break-words text-xs text-red-600", children: errorDetail }),
          isConfirmed && receipt.data && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("dl", { className: "flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("dt", { children: "Block:" }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("dd", { className: "font-mono text-foreground", children: [
                "#",
                receipt.data.blockNumber.toString()
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("dt", { children: "Gas used:" }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("dd", { className: "font-mono text-foreground", children: receipt.data.gasUsed.toLocaleString("en-US") })
            ] })
          ] }),
          hash && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: "font-mono", title: hash, children: formatShortHash(hash) }),
            txExplorerHref && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
              "a",
              {
                href: txExplorerHref,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "inline-flex items-center gap-1 text-blue-500 underline underline-offset-2 hover:text-blue-600",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: "View on explorer" }),
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react4.ExternalLink, { className: "h-3 w-3", "aria-hidden": true })
                ]
              }
            )
          ] })
        ] })
      ] })
    }
  );
}

// src/components/ChainGuard.tsx
var import_jsx_runtime15 = require("react/jsx-runtime");
function ChainGuard({
  children,
  chainId,
  allowedChainIds,
  requireConnection = true,
  title,
  description,
  disconnectedFallback,
  fallback,
  onSwitchSuccess,
  onSwitchError,
  className
}) {
  const { address, isConnected, status, chainId: walletChainId } = (0, import_wagmi7.useAccount)();
  const configChains = (0, import_wagmi7.useChains)();
  const { switchChainAsync, isPending: isSwitchPending } = (0, import_wagmi7.useSwitchChain)();
  const [switchingChainId, setSwitchingChainId] = React11.useState(
    null
  );
  const [error, setError] = React11.useState("");
  const walletConnected = Boolean(isConnected || address);
  const effectiveAllowedIds = React11.useMemo(() => {
    const explicit = [];
    if (chainId !== void 0) explicit.push(chainId);
    if (allowedChainIds) {
      for (const id of allowedChainIds) {
        if (!explicit.includes(id)) explicit.push(id);
      }
    }
    if (explicit.length > 0) return explicit;
    return configChains.map((c) => c.id);
  }, [chainId, allowedChainIds, configChains]);
  const targetChains = React11.useMemo(
    () => effectiveAllowedIds.map((id) => {
      const match = configChains.find((c) => c.id === id);
      return { id, name: match?.name ?? `Chain ${id}` };
    }),
    [effectiveAllowedIds, configChains]
  );
  const isOnAllowedChain = walletChainId !== void 0 && effectiveAllowedIds.includes(walletChainId);
  const isPending = isSwitchPending || switchingChainId !== null;
  const handleSwitchChain = React11.useCallback(
    async (targetId) => {
      setError("");
      setSwitchingChainId(targetId);
      try {
        await switchChainAsync({ chainId: targetId });
        onSwitchSuccess?.(targetId);
      } catch (err2) {
        const message = getWalletErrorMessage(err2);
        setError(message);
        onSwitchError?.(err2 instanceof Error ? err2 : new Error(message));
      } finally {
        setSwitchingChainId(null);
      }
    },
    [switchChainAsync, onSwitchSuccess, onSwitchError]
  );
  React11.useEffect(() => {
    if (isOnAllowedChain) {
      setError("");
    }
  }, [isOnAllowedChain]);
  if (walletConnected && isOnAllowedChain) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children });
  }
  if (!walletConnected && !requireConnection) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children });
  }
  if (status === "reconnecting") {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
      "div",
      {
        role: "status",
        "aria-live": "polite",
        className: cn(
          "flex items-center gap-2 rounded-lg border bg-card p-4 text-sm text-muted-foreground shadow-sm",
          className
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react5.Loader2, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { children: "Reconnecting wallet\u2026" })
        ]
      }
    );
  }
  if (!walletConnected && disconnectedFallback !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children: disconnectedFallback });
  }
  const fallbackState = {
    isConnected: walletConnected,
    currentChainId: walletChainId,
    targetChains,
    switchChain: handleSwitchChain,
    isPending,
    switchingChainId,
    error
  };
  if (fallback !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children: typeof fallback === "function" ? fallback(fallbackState) : fallback });
  }
  const defaultTitle = !walletConnected ? "Connect your wallet" : "Wrong network";
  const defaultDescription = !walletConnected ? "Connect your wallet to continue." : targetChains.length === 1 ? `Switch to ${targetChains[0].name} to continue.` : targetChains.length > 1 ? "Switch to a supported network to continue." : "No supported network is configured.";
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "flex items-start gap-2.5", children: [
          !walletConnected ? /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
            import_lucide_react5.Wallet,
            {
              className: "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground",
              "aria-hidden": true
            }
          ) : /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
            import_lucide_react5.AlertTriangle,
            {
              className: "mt-0.5 h-5 w-5 shrink-0 text-amber-500",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "space-y-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("h3", { className: "text-sm font-semibold leading-none", children: title ?? defaultTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("p", { className: "text-sm text-muted-foreground", children: description ?? defaultDescription })
          ] })
        ] }),
        walletConnected && targetChains.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "flex flex-wrap gap-2", children: targetChains.map((target) => {
          const isTargetSwitching = switchingChainId === target.id;
          return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
            Button,
            {
              type: "button",
              size: "sm",
              onClick: () => handleSwitchChain(target.id),
              disabled: isPending,
              className: "gap-2",
              children: [
                isTargetSwitching && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react5.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
                isTargetSwitching ? `Switching to ${target.name}\u2026` : `Switch to ${target.name}`
              ]
            },
            target.id
          );
        }) }),
        error && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("p", { role: "alert", className: "break-words text-sm text-red-600", children: error })
      ]
    }
  );
}

// src/components/CryptoCheckout.tsx
var React12 = __toESM(require("react"));
var import_wagmi8 = require("wagmi");
var import_viem7 = require("viem");
var import_jsx_runtime16 = require("react/jsx-runtime");
var transferAbi2 = (0, import_viem7.parseAbi)(["function transfer(address to, uint256 amount)"]);
var chainLogos2 = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo
};
var chainShadows2 = {
  1: "shadow-gray-600",
  10: "shadow-red-600",
  137: "shadow-violet-600",
  8453: "shadow-blue-600"
};
function getErrorMessage4(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
function formatPrice(price) {
  if (price === void 0 || !Number.isFinite(price) || price <= 0) return;
  const fixed = price.toFixed(18);
  return /^\d+\.\d+$/.test(fixed) ? fixed : void 0;
}
function usdToTokenAmount(usd, price, decimals) {
  const usdValue = parseAmount(usd, 18);
  const priceString = formatPrice(price);
  if (!usdValue || !priceString) return void 0;
  const priceValue = (0, import_viem7.parseUnits)(priceString, 18);
  if (priceValue <= 0n) return void 0;
  const numerator = usdValue * 10n ** BigInt(decimals);
  const value = (numerator + priceValue - 1n) / priceValue;
  return value > 0n ? value : void 0;
}
function getPaymentUri({
  recipient,
  chainId,
  currency,
  amount
}) {
  return currency.address ? `ethereum:${currency.address}@${chainId}/transfer?address=${recipient}&uint256=${amount}` : `ethereum:${recipient}@${chainId}?value=${amount}`;
}
function CryptoCheckout({
  recipient,
  amount,
  denomination = "token",
  tokenPrices,
  title = "Checkout",
  description,
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  onSuccess,
  onError,
  trigger,
  className
}) {
  const uriId = React12.useId();
  const [currencyId, setCurrencyId] = React12.useState("");
  const [isSending, setIsSending] = React12.useState(false);
  const [error, setError] = React12.useState("");
  const [copied, setCopied] = React12.useState(false);
  const [payment, setPayment] = React12.useState();
  const { address: account, chainId: walletChainId } = (0, import_wagmi8.useAccount)();
  const currentChainId = (0, import_wagmi8.useChainId)();
  const configChains = (0, import_wagmi8.useChains)();
  const { switchChainAsync } = (0, import_wagmi8.useSwitchChain)();
  const { sendTransactionAsync } = (0, import_wagmi8.useSendTransaction)();
  const { writeContractAsync } = (0, import_wagmi8.useWriteContract)();
  const receipt = (0, import_wagmi8.useWaitForTransactionReceipt)({
    hash: payment?.hash,
    chainId: payment?.chainId,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false }
  });
  const isUsd = denomination === "usd";
  const chains = chainIds ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? []) : configChains;
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];
  const getValue = (currency2) => isUsd ? usdToTokenAmount(amount, tokenPrices?.[currency2.symbol], currency2.decimals) : parseAmount(amount, currency2.decimals);
  const currencies = (chain ? getChainCurrencies(chain, offeredCurrencies) : []).filter((currency2) => !isUsd || getValue(currency2) !== void 0);
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const value = currency && getValue(currency);
  const isRecipientValid = (0, import_viem7.isAddress)(recipient) && recipient !== import_viem7.zeroAddress;
  const isAmountValid = isUsd ? parseAmount(amount, 18) !== void 0 : parseAmount(amount, 255) !== void 0;
  const paymentUri = isRecipientValid && chain && currency && value ? getPaymentUri({ recipient, chainId: chain.id, currency, amount: value }) : void 0;
  const explorerUrl = configChains.find(({ id }) => id === payment?.chainId)?.blockExplorers?.default.url;
  const isPaid = Boolean(payment) && !receipt.isError;
  const priceLabel = isUsd ? `$${amount}` : currency ? `${amount} ${currency.symbol}` : amount;
  let hint = "";
  if (!isRecipientValid) {
    hint = "Checkout is unavailable: the recipient address is not valid.";
  } else if (!isAmountValid) {
    hint = "Checkout is unavailable: the payment amount is not valid.";
  } else if (!currencies.length) {
    hint = chain ? `There are no currencies to pay with on ${chain.name}.` : "Checkout is unavailable: no supported chain is configured.";
  } else if (currency && !value) {
    hint = `${currency.symbol} can't represent this amount exactly.`;
  } else if (!account) {
    hint = "Connect your wallet to pay.";
  }
  const onSuccessRef = React12.useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onErrorRef = React12.useRef(onError);
  onErrorRef.current = onError;
  const reportedHash = React12.useRef(void 0);
  React12.useEffect(() => {
    if (!payment || reportedHash.current === payment.hash) return;
    if (receipt.isSuccess) {
      reportedHash.current = payment.hash;
      onSuccessRef.current?.(payment);
    } else if (receipt.isError) {
      reportedHash.current = payment.hash;
      onErrorRef.current?.(receipt.error);
    }
  }, [payment, receipt.isSuccess, receipt.isError, receipt.error]);
  React12.useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2e3);
    return () => clearTimeout(timeout);
  }, [copied]);
  const handleCopy = async () => {
    if (!paymentUri) return;
    setError("");
    try {
      await navigator.clipboard.writeText(paymentUri);
      setCopied(true);
    } catch {
      setError("Could not copy the payment link. Copy it manually instead.");
    }
  };
  const handleSwitchChain = async (id) => {
    setError("");
    try {
      await switchChainAsync({ chainId: id });
    } catch (error2) {
      setError(getErrorMessage4(error2));
    }
  };
  const handlePay = async () => {
    if (!isRecipientValid || !chain || !currency || !value || isPaid) return;
    const chainId = chain.id;
    setError("");
    setPayment(void 0);
    setIsSending(true);
    try {
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
      const hash = currency.address ? await writeContractAsync({
        chainId,
        address: currency.address,
        abi: transferAbi2,
        functionName: "transfer",
        args: [recipient, value]
      }) : await sendTransactionAsync({ chainId, to: recipient, value });
      setPayment({ hash, chainId, currency, amount: value });
    } catch (error2) {
      setError(getErrorMessage4(error2));
      onErrorRef.current?.(error2);
    } finally {
      setIsSending(false);
    }
  };
  const isBusy = isSending || isPaid;
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(Drawer, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
      Button,
      {
        type: "button",
        size: "sm",
        className: cn("flex items-center gap-2", className),
        children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { children: "Pay with crypto" })
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerTitle, { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerDescription, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { children: description ?? (isUsd ? `Total: ${priceLabel}` : `Amount due: ${priceLabel}`) }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos2[id];
          const isSelected = id === chain?.id;
          return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
            Button,
            {
              type: "button",
              onClick: () => handleSwitchChain(id),
              disabled: isBusy,
              size: "sm",
              "aria-pressed": isSelected,
              className: cn(
                "h-8 gap-2 border",
                isSelected && "border-primary bg-accent shadow-md",
                isSelected && chainShadows2[id]
              ),
              variant: isSelected ? "outline" : "secondary",
              children: [
                Logo && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
          Select,
          {
            value: currency?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isBusy,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(SelectItem, { value: id, children: [
                name,
                " (",
                symbol,
                ")"
              ] }, id)) })
            ]
          }
        ),
        currency && value && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col gap-1 rounded-md border p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "text-sm text-muted-foreground", children: "You pay" }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
            "span",
            {
              className: "text-2xl font-semibold",
              "data-testid": "checkout-amount",
              children: [
                (0, import_viem7.formatUnits)(value, currency.decimals),
                " ",
                currency.symbol
              ]
            }
          ),
          isUsd && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("span", { className: "text-sm text-muted-foreground", children: [
            "\u2248 ",
            priceLabel,
            " USD"
          ] })
        ] }),
        paymentUri && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("label", { htmlFor: uriId, className: "text-sm font-medium", children: "Payment link" }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              "input",
              {
                id: uriId,
                readOnly: true,
                value: paymentUri,
                onFocus: (event) => event.target.select(),
                className: "flex h-10 w-full min-w-0 rounded-md border border-input bg-muted px-3 py-2 font-mono text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: handleCopy,
                className: "shrink-0",
                children: copied ? "Copied!" : "Copy"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "text-xs text-muted-foreground", children: "Open it in a wallet app to pay from another device." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "break-words text-red-600", children: error }),
          payment && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("p", { children: [
            receipt.isSuccess ? "Payment confirmed. Thank you!" : receipt.isError ? "Your payment failed or could not be confirmed." : "Payment sent. Waiting for confirmation\u2026",
            " ",
            explorerUrl && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              "a",
              {
                href: `${explorerUrl}/tx/${payment.hash}`,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "text-blue-500 underline",
                children: "View transaction"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(DrawerFooter, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
          Button,
          {
            type: "button",
            onClick: handlePay,
            disabled: !isRecipientValid || !account || !value || isBusy,
            children: isSending ? "Confirm in your wallet\u2026" : receipt.isSuccess ? "Paid" : isPaid ? "Confirming\u2026" : currency && value ? `Pay ${(0, import_viem7.formatUnits)(value, currency.decimals)} ${currency.symbol}` : "Pay"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerClose, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Button, { type: "button", variant: "outline", children: payment ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}

// src/components/GasFeePreview.tsx
var import_lucide_react6 = require("lucide-react");
var import_wagmi9 = require("wagmi");
var import_viem8 = require("viem");
var import_jsx_runtime17 = require("react/jsx-runtime");
function formatNativeFee(wei, decimals, symbol) {
  if (wei === 0n) return `0 ${symbol}`;
  const raw = (0, import_viem8.formatUnits)(wei, decimals);
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) return `${raw} ${symbol}`;
  if (numeric > 0 && numeric < 1e-6) {
    return `< 0.000001 ${symbol}`;
  }
  const fixed = numeric.toFixed(6).replace(/\.?0+$/, "");
  return `${fixed} ${symbol}`;
}
function formatUsdFee(wei, decimals, usdPrice) {
  const nativeAmount = Number((0, import_viem8.formatUnits)(wei, decimals));
  const usd = nativeAmount * usdPrice;
  if (!Number.isFinite(usd) || usd < 0) return "";
  if (usd > 0 && usd < 0.01) return "< $0.01";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(usd);
}
function GasFeePreview({
  to,
  data,
  value,
  chainId,
  account: accountOverride,
  nativeTokenUsdPrice,
  enabled = true,
  label = "Estimated network fee",
  showGasUnits = false,
  showRefresh = true,
  className
}) {
  const { address: connectedAccount } = (0, import_wagmi9.useAccount)();
  const currentChainId = (0, import_wagmi9.useChainId)();
  const chains = (0, import_wagmi9.useChains)();
  const resolvedChainId = chainId ?? currentChainId;
  const resolvedAccount = accountOverride ?? connectedAccount;
  const hasRequest = enabled && Boolean(to || data);
  const isQueryEnabled = hasRequest && Boolean(resolvedAccount);
  const gasEstimate = (0, import_wagmi9.useEstimateGas)({
    to,
    data,
    value,
    chainId: resolvedChainId,
    account: resolvedAccount,
    query: {
      enabled: isQueryEnabled,
      retry: false
    }
  });
  const feeEstimate = (0, import_wagmi9.useEstimateFeesPerGas)({
    chainId: resolvedChainId,
    query: {
      enabled: isQueryEnabled,
      retry: false
    }
  });
  const isEip1559Unsupported = feeEstimate.isError && (feeEstimate.error?.name === "Eip1559FeesNotSupportedError" || /eip-1559/i.test(feeEstimate.error?.message ?? ""));
  const legacyFeeEstimate = (0, import_wagmi9.useEstimateFeesPerGas)({
    chainId: resolvedChainId,
    type: "legacy",
    query: {
      enabled: isQueryEnabled && isEip1559Unsupported,
      retry: false
    }
  });
  if (!hasRequest) {
    return null;
  }
  const chain = chains.find((c) => c.id === resolvedChainId);
  const symbol = chain?.nativeCurrency.symbol ?? "ETH";
  const decimals = chain?.nativeCurrency.decimals ?? 18;
  const gasUnits = gasEstimate.data;
  const feePerGas = feeEstimate.data?.maxFeePerGas ?? feeEstimate.data?.gasPrice ?? legacyFeeEstimate.data?.gasPrice;
  const totalFeeWei = gasUnits !== void 0 && feePerGas !== void 0 ? gasUnits * feePerGas : void 0;
  const isLoading = totalFeeWei === void 0 && (gasEstimate.isLoading || feeEstimate.isLoading || isEip1559Unsupported && legacyFeeEstimate.isLoading);
  const isRefreshing = gasEstimate.isFetching || feeEstimate.isFetching || legacyFeeEstimate.isFetching;
  const activeError = gasEstimate.error ?? (isEip1559Unsupported ? legacyFeeEstimate.error : feeEstimate.error);
  const isError = !isLoading && Boolean(activeError);
  const showUsd = totalFeeWei !== void 0 && nativeTokenUsdPrice !== void 0 && Number.isFinite(nativeTokenUsdPrice) && nativeTokenUsdPrice > 0;
  const handleRefresh = () => {
    void gasEstimate.refetch();
    void feeEstimate.refetch();
    if (isEip1559Unsupported) {
      void legacyFeeEstimate.refetch();
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
    "div",
    {
      role: isError ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-1.5 rounded-lg border bg-card px-3.5 py-2.5 text-sm text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center gap-1.5 text-muted-foreground", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react6.Fuel, { className: "h-4 w-4 shrink-0", "aria-hidden": true }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { children: label })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center gap-1.5", children: [
            !resolvedAccount && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "text-xs text-muted-foreground", children: "Connect wallet to estimate" }),
            resolvedAccount && isLoading && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react6.Loader2, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { children: "Estimating\u2026" })
            ] }),
            resolvedAccount && !isLoading && !isError && totalFeeWei !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-baseline gap-1.5 font-medium", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "font-mono", children: formatNativeFee(totalFeeWei, decimals, symbol) }),
              showUsd && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { className: "text-xs font-normal text-muted-foreground", children: [
                "(~",
                formatUsdFee(totalFeeWei, decimals, nativeTokenUsdPrice),
                ")"
              ] })
            ] }),
            showRefresh && resolvedAccount && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Button,
              {
                type: "button",
                variant: "ghost",
                size: "icon",
                onClick: handleRefresh,
                disabled: isRefreshing,
                "aria-label": "Refresh gas estimate",
                className: "h-7 w-7",
                children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                  import_lucide_react6.RefreshCw,
                  {
                    className: cn("h-3.5 w-3.5", isRefreshing && "animate-spin"),
                    "aria-hidden": true
                  }
                )
              }
            )
          ] })
        ] }),
        !isLoading && !isError && showGasUnits && gasUnits !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("p", { className: "text-xs text-muted-foreground", children: [
          "Gas limit: ",
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "font-mono", children: gasUnits.toLocaleString("en-US") }),
          " gas"
        ] }),
        isError && activeError && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-start gap-1.5 text-xs text-red-600", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react6.AlertCircle, { className: "mt-0.5 h-3.5 w-3.5 shrink-0", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("p", { className: "break-words", children: [
            "Unable to estimate fee: ",
            getWalletErrorMessage(activeError)
          ] })
        ] })
      ]
    }
  );
}

// src/components/SiweButton.tsx
var React13 = __toESM(require("react"));
var import_lucide_react7 = require("lucide-react");
var import_viem9 = require("viem");
var import_wagmi10 = require("wagmi");
var import_jsx_runtime18 = require("react/jsx-runtime");
function toIsoTimestamp(value) {
  return value instanceof Date ? value.toISOString() : value;
}
function getErrorMessage5(error) {
  if (error && typeof error === "object") {
    const { shortMessage, message } = error;
    if (shortMessage) return shortMessage;
    if (message) return message;
  }
  return "Something went wrong. Please try again.";
}
function truncateAddress3(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
function formatSiweMessage(params) {
  const {
    scheme,
    domain,
    address,
    statement,
    uri,
    version: version2 = "1",
    chainId,
    nonce,
    issuedAt = /* @__PURE__ */ new Date(),
    expirationTime,
    notBefore,
    requestId,
    resources
  } = params;
  if (!domain || !domain.trim()) {
    throw new Error("SIWE domain is required.");
  }
  if (!(0, import_viem9.isAddress)(address, { strict: false })) {
    throw new Error("SIWE address must be a valid Ethereum address.");
  }
  if (!uri || !uri.trim()) {
    throw new Error("SIWE uri is required.");
  }
  if (!Number.isInteger(chainId) || chainId <= 0) {
    throw new Error("SIWE chainId must be a positive integer.");
  }
  if (!/^[a-zA-Z0-9]{8,}$/.test(nonce)) {
    throw new Error(
      "SIWE nonce must be at least 8 alphanumeric characters."
    );
  }
  if (statement !== void 0 && /[\r\n]/.test(statement)) {
    throw new Error("SIWE statement must not contain newlines.");
  }
  const checksummedAddress = (0, import_viem9.getAddress)(address);
  const headerPrefix = scheme ? `${scheme}://${domain}` : domain;
  const header = `${headerPrefix} wants you to sign in with your Ethereum account:
${checksummedAddress}`;
  const bodyLines = [
    `URI: ${uri}`,
    `Version: ${version2}`,
    `Chain ID: ${chainId}`,
    `Nonce: ${nonce}`,
    `Issued At: ${toIsoTimestamp(issuedAt)}`
  ];
  if (expirationTime !== void 0) {
    bodyLines.push(`Expiration Time: ${toIsoTimestamp(expirationTime)}`);
  }
  if (notBefore !== void 0) {
    bodyLines.push(`Not Before: ${toIsoTimestamp(notBefore)}`);
  }
  if (requestId !== void 0) {
    bodyLines.push(`Request ID: ${requestId}`);
  }
  if (resources && resources.length > 0) {
    bodyLines.push("Resources:");
    for (const resource of resources) {
      bodyLines.push(`- ${resource}`);
    }
  }
  const statementSection = statement ? `

${statement}

` : "\n\n\n";
  return `${header}${statementSection}${bodyLines.join("\n")}`;
}
function SiweButton({
  getNonce,
  nonce,
  verify,
  domain,
  uri,
  scheme,
  statement,
  chainId,
  expirationTime,
  notBefore,
  requestId,
  resources,
  signedIn: controlledSignedIn,
  onSignIn,
  onSignOut,
  onError,
  signInLabel = "Sign in with Ethereum",
  signOutLabel = "Sign out",
  disconnectedLabel = "Connect wallet to sign in",
  variant = "default",
  size = "default",
  disabled = false,
  className,
  buttonClassName
}) {
  const { address, isConnected, chainId: walletChainId } = (0, import_wagmi10.useAccount)();
  const currentChainId = (0, import_wagmi10.useChainId)();
  const { signMessageAsync } = (0, import_wagmi10.useSignMessage)();
  const [internalSignedIn, setInternalSignedIn] = React13.useState(false);
  const [signedInAddress, setSignedInAddress] = React13.useState(
    null
  );
  const [isBusy, setIsBusy] = React13.useState(false);
  const [error, setError] = React13.useState("");
  const isControlled = controlledSignedIn !== void 0;
  const isSignedIn = isControlled ? controlledSignedIn : internalSignedIn;
  React13.useEffect(() => {
    if (isControlled) return;
    if (!isConnected || !address || signedInAddress && address.toLowerCase() !== signedInAddress.toLowerCase()) {
      setInternalSignedIn(false);
      setSignedInAddress(null);
    }
  }, [address, isConnected, isControlled, signedInAddress]);
  const handleSignIn = async () => {
    if (!address || !isConnected || isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      const resolvedNonce = getNonce ? await getNonce() : nonce;
      if (!resolvedNonce) {
        throw new Error("A nonce or getNonce callback is required.");
      }
      const resolvedDomain = domain ?? (typeof window !== "undefined" && window.location.host ? window.location.host : "localhost");
      const resolvedUri = uri ?? (typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://localhost");
      const resolvedChainId = chainId ?? walletChainId ?? currentChainId ?? 1;
      const checksummedAddress = (0, import_viem9.getAddress)(address);
      const message = formatSiweMessage({
        scheme,
        domain: resolvedDomain,
        address: checksummedAddress,
        statement,
        uri: resolvedUri,
        chainId: resolvedChainId,
        nonce: resolvedNonce,
        expirationTime,
        notBefore,
        requestId,
        resources
      });
      const signature = await signMessageAsync({ message });
      const result = {
        message,
        signature,
        address: checksummedAddress
      };
      const verified = await verify(result);
      if (verified === false) {
        throw new Error("Signature verification failed.");
      }
      if (!isControlled) {
        setInternalSignedIn(true);
        setSignedInAddress(checksummedAddress);
      }
      onSignIn?.(result);
    } catch (err2) {
      const message = getErrorMessage5(err2);
      setError(message);
      onError?.(err2 instanceof Error ? err2 : new Error(message));
    } finally {
      setIsBusy(false);
    }
  };
  const handleSignOut = async () => {
    if (isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      await onSignOut?.();
      if (!isControlled) {
        setInternalSignedIn(false);
        setSignedInAddress(null);
      }
    } catch (err2) {
      const message = getErrorMessage5(err2);
      setError(message);
      onError?.(err2 instanceof Error ? err2 : new Error(message));
    } finally {
      setIsBusy(false);
    }
  };
  if (!isConnected || !address) {
    return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: cn("inline-flex flex-col gap-1.5", className), children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
      Button,
      {
        type: "button",
        variant,
        size,
        disabled: true,
        className: buttonClassName,
        children: disconnectedLabel
      }
    ) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: cn("inline-flex flex-col gap-1.5", className), children: [
    isSignedIn ? /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "inline-flex items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.ShieldCheck, { className: "h-4 w-4", "aria-hidden": true }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "font-mono", title: (0, import_viem9.getAddress)(address), children: truncateAddress3((0, import_viem9.getAddress)(address)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
        Button,
        {
          type: "button",
          variant: "outline",
          size,
          onClick: handleSignOut,
          disabled: disabled || isBusy,
          className: cn("gap-1.5", buttonClassName),
          children: [
            isBusy ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.LogOut, { className: "h-4 w-4", "aria-hidden": true }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { children: signOutLabel })
          ]
        }
      )
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
      Button,
      {
        type: "button",
        variant,
        size,
        onClick: handleSignIn,
        disabled: disabled || isBusy,
        className: cn("gap-2", buttonClassName),
        children: [
          isBusy && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { children: isBusy ? "Signing in\u2026" : signInLabel })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("p", { role: "alert", className: "break-words text-red-600", children: error }) })
  ] });
}

// src/components/SplitPaymentDrawer.tsx
var React14 = __toESM(require("react"));
var import_wagmi11 = require("wagmi");
var import_actions3 = require("wagmi/actions");
var import_viem10 = require("viem");
var import_jsx_runtime19 = require("react/jsx-runtime");
var transferAbi3 = (0, import_viem10.parseAbi)(["function transfer(address to, uint256 amount)"]);
var chainLogos3 = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo
};
var chainShadows3 = {
  1: "shadow-gray-600",
  10: "shadow-red-600",
  137: "shadow-violet-600",
  8453: "shadow-blue-600"
};
function getErrorMessage6(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
var TOTAL_BPS = 1e4;
function getSplitBps(recipients, shareUnit = "percent") {
  if (!recipients.length) return { error: "Add at least one recipient." };
  const bps = [];
  for (const [index, { address, share }] of recipients.entries()) {
    const name = `Recipient ${index + 1}`;
    if (!(0, import_viem10.isAddress)(address) || address === import_viem10.zeroAddress) {
      return { error: `${name} has an invalid address.` };
    }
    const value = shareUnit === "percent" ? share * 100 : share;
    const rounded = Math.round(value);
    if (!Number.isFinite(value) || Math.abs(value - rounded) > 1e-6) {
      return {
        error: shareUnit === "percent" ? `${name}'s share can have at most 2 decimal places.` : `${name}'s share has to be a whole number of basis points.`
      };
    }
    if (rounded <= 0) return { error: `${name}'s share has to be above 0.` };
    bps.push(rounded);
  }
  const sum = bps.reduce((a, b) => a + b, 0);
  if (sum !== TOTAL_BPS) {
    return {
      error: `Shares have to add up to 100%, not ${formatBps(sum)}.`
    };
  }
  return { bps };
}
function splitAmount(total, bps) {
  const amounts = bps.map(
    (share) => total * BigInt(share) / BigInt(TOTAL_BPS)
  );
  const rest = total - amounts.reduce((a, b) => a + b, 0n);
  if (amounts.length) amounts[amounts.length - 1] += rest;
  return amounts;
}
function formatBps(bps) {
  return `${bps / 100}%`;
}
function shortenAddress(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
var statusLabels = {
  idle: "",
  signing: "Confirm in your wallet\u2026",
  pending: "Pending\u2026",
  confirmed: "Confirmed",
  failed: "Failed"
};
var statusClasses = {
  idle: "",
  signing: "text-muted-foreground",
  pending: "text-muted-foreground",
  confirmed: "text-green-600",
  failed: "text-red-600"
};
function SplitPaymentDrawer({
  recipients,
  shareUnit = "percent",
  amount: fixedAmount,
  title = "Split payment",
  description = "Send one payment, split between several recipients.",
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  onSuccess,
  trigger,
  className
}) {
  const amountId = React14.useId();
  const [enteredAmount, setEnteredAmount] = React14.useState("");
  const [currencyId, setCurrencyId] = React14.useState("");
  const [isSending, setIsSending] = React14.useState(false);
  const [error, setError] = React14.useState("");
  const [run2, setRun] = React14.useState();
  const [transfers, setTransfers] = React14.useState([]);
  const config = (0, import_wagmi11.useConfig)();
  const { address: account, chainId: walletChainId } = (0, import_wagmi11.useAccount)();
  const currentChainId = (0, import_wagmi11.useChainId)();
  const configChains = (0, import_wagmi11.useChains)();
  const { switchChainAsync } = (0, import_wagmi11.useSwitchChain)();
  const { sendTransactionAsync } = (0, import_wagmi11.useSendTransaction)();
  const { writeContractAsync } = (0, import_wagmi11.useWriteContract)();
  const amount = fixedAmount ?? enteredAmount;
  const split = getSplitBps(recipients, shareUnit);
  const chains = chainIds ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? []) : configChains;
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const total = currency && parseAmount(amount, currency.decimals);
  const amounts = run2?.amounts ?? (total && split.bps ? splitAmount(total, split.bps) : []);
  const isTooSmall = amounts.some((value) => value === 0n);
  const getStatus = (index) => transfers[index]?.status ?? "idle";
  const toSend = recipients.flatMap(
    (_, index) => ["idle", "failed"].includes(getStatus(index)) ? [index] : []
  );
  const isDone = Boolean(run2) && !toSend.length;
  const allConfirmed = Boolean(run2) && recipients.every((_, index) => getStatus(index) === "confirmed");
  const hasFailed = recipients.some((_, index) => getStatus(index) === "failed");
  const shown = run2 ?? (currency && total ? { currency, total } : void 0);
  const explorerUrl = configChains.find(({ id }) => id === run2?.chainId)?.blockExplorers?.default.url;
  let hint = "";
  if (split.error) {
    hint = `Split payments are unavailable: ${split.error}`;
  } else if (!currencies.length) {
    hint = chain ? `There are no currencies to send on ${chain.name}.` : "Split payments are unavailable: no supported chain is configured.";
  } else if (!account) {
    hint = "Connect your wallet to send the payment.";
  } else if (amount && currency && !total) {
    hint = fixedAmount ? `${currency.symbol} can't represent the amount ${fixedAmount} exactly.` : `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  } else if (!run2 && isTooSmall) {
    hint = "The amount is too small to split between every recipient.";
  }
  const onSuccessRef = React14.useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const reported = React14.useRef(void 0);
  React14.useEffect(() => {
    if (!run2 || !allConfirmed || reported.current === run2) return;
    reported.current = run2;
    onSuccessRef.current?.({
      chainId: run2.chainId,
      currency: run2.currency,
      total: run2.total,
      transfers: recipients.map(({ address }, index) => ({
        address,
        amount: run2.amounts[index],
        hash: transfers[index].hash
      }))
    });
  }, [run2, allConfirmed, recipients, transfers]);
  const updateTransfer = (index, update) => setTransfers((current) => {
    const next = recipients.map((_, i) => current[i] ?? { status: "idle" });
    next[index] = update;
    return next;
  });
  const handleSwitchChain = async (id) => {
    setError("");
    try {
      await switchChainAsync({ chainId: id });
    } catch (error2) {
      setError(getErrorMessage6(error2));
    }
  };
  const handleSend = async () => {
    const current = run2 ?? (split.bps && chain && currency && total && !isTooSmall ? {
      chainId: chain.id,
      currency,
      total,
      amounts: splitAmount(total, split.bps)
    } : void 0);
    if (!current || !toSend.length) return;
    const { chainId, currency: sendCurrency } = current;
    setError("");
    setIsSending(true);
    try {
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
    } catch (error2) {
      setError(getErrorMessage6(error2));
      setIsSending(false);
      return;
    }
    for (const index of toSend) {
      const to = recipients[index].address;
      const value = current.amounts[index];
      updateTransfer(index, { status: "signing" });
      let hash;
      try {
        hash = sendCurrency.address ? await writeContractAsync({
          chainId,
          address: sendCurrency.address,
          abi: transferAbi3,
          functionName: "transfer",
          args: [to, value]
        }) : await sendTransactionAsync({ chainId, to, value });
      } catch (error2) {
        const message = getErrorMessage6(error2);
        updateTransfer(index, { status: "failed", error: message });
        setError(message);
        break;
      }
      setRun(current);
      updateTransfer(index, { status: "pending", hash });
      (0, import_actions3.waitForTransactionReceipt)(config, { hash, chainId }).then(
        ({ status }) => updateTransfer(
          index,
          status === "success" ? { status: "confirmed", hash } : { status: "failed", hash, error: "Transaction reverted." }
        ),
        (error2) => updateTransfer(index, {
          status: "failed",
          hash,
          error: getErrorMessage6(error2)
        })
      );
    }
    setIsSending(false);
  };
  const isLocked = isSending || Boolean(run2);
  const pendingCount = recipients.filter(
    (_, index) => ["signing", "pending"].includes(getStatus(index))
  ).length;
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(Drawer, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
      Button,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        className: cn("flex items-center gap-2", className),
        children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { children: "Split Payment" })
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerTitle, { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerDescription, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { children: description }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos3[id];
          const isSelected = id === (run2?.chainId ?? chain?.id);
          return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
            Button,
            {
              type: "button",
              onClick: () => handleSwitchChain(id),
              disabled: isLocked,
              size: "sm",
              "aria-pressed": isSelected,
              className: cn(
                "h-8 gap-2 border",
                isSelected && "border-primary bg-accent shadow-md",
                isSelected && chainShadows3[id]
              ),
              variant: isSelected ? "outline" : "secondary",
              children: [
                Logo && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
          Select,
          {
            value: (run2?.currency ?? currency)?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isLocked,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(SelectContent, { children: (run2 ? [run2.currency] : currencies).map(
                ({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(SelectItem, { value: id, children: [
                  name,
                  " (",
                  symbol,
                  ")"
                ] }, id)
              ) })
            ]
          }
        ),
        fixedAmount === void 0 && /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("label", { htmlFor: amountId, className: "text-sm font-medium", children: "Total amount" }),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
            Input,
            {
              id: amountId,
              placeholder: "Enter amount",
              value: enteredAmount,
              onChange: (event) => setEnteredAmount(event.target.value),
              disabled: isLocked,
              inputMode: "decimal",
              autoComplete: "off"
            }
          )
        ] }),
        split.bps && /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("h3", { className: "text-sm font-medium", children: "Breakdown" }),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("ul", { className: "flex flex-col divide-y rounded-md border", children: recipients.map(({ address, label }, index) => {
            const transfer = transfers[index];
            const status = getStatus(index);
            const value = amounts[index];
            return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
              "li",
              {
                className: "flex flex-col gap-1 p-3 text-sm",
                "aria-label": `Recipient ${index + 1}`,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "truncate font-medium", title: address, children: label ?? shortenAddress(address) }),
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "shrink-0 text-muted-foreground", children: formatBps(split.bps[index]) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { children: shown && value !== void 0 ? `${(0, import_viem10.formatUnits)(value, shown.currency.decimals)} ${shown.currency.symbol}` : "\u2014" }),
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
                      "span",
                      {
                        className: cn(
                          "flex shrink-0 items-center gap-2",
                          statusClasses[status]
                        ),
                        children: [
                          statusLabels[status],
                          transfer?.hash && explorerUrl && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
                            "a",
                            {
                              href: `${explorerUrl}/tx/${transfer.hash}`,
                              target: "_blank",
                              rel: "noopener noreferrer",
                              className: "text-blue-500 underline",
                              children: "View"
                            }
                          )
                        ]
                      }
                    )
                  ] }),
                  transfer?.error && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: "break-words text-xs text-red-600", children: transfer.error })
                ]
              },
              index
            );
          }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: "break-words text-red-600", children: error }),
          run2 && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { children: allConfirmed ? "Every payment is confirmed. Thank you! \u{1F680}" : pendingCount ? "Waiting for confirmations\u2026" : hasFailed ? "Some payments failed. You can retry them." : null })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(DrawerFooter, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
          Button,
          {
            type: "button",
            onClick: handleSend,
            disabled: Boolean(split.error) || !account || isSending || isDone || !run2 && (!total || isTooSmall),
            children: isSending ? "Confirm in your wallet\u2026" : allConfirmed ? "Sent" : run2 && toSend.length ? `Retry ${toSend.length} remaining payment${toSend.length === 1 ? "" : "s"}` : isDone ? "Waiting for confirmations\u2026" : shown ? `Send ${(0, import_viem10.formatUnits)(shown.total, shown.currency.decimals)} ${shown.currency.symbol}` : "Send"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerClose, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Button, { type: "button", variant: "outline", children: run2 ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}

// src/components/TokenAmountInput.tsx
var React15 = __toESM(require("react"));
var import_wagmi12 = require("wagmi");
var import_viem11 = require("viem");
var import_jsx_runtime20 = require("react/jsx-runtime");
function TokenAmountInput({
  value,
  onValueChange,
  onCurrencyChange,
  currencies: offeredCurrencies = defaultCurrencies,
  chainId: chainIdProp,
  label = "Amount",
  disabled,
  className
}) {
  const amountId = React15.useId();
  const [currencyId, setCurrencyId] = React15.useState("");
  const { address: account } = (0, import_wagmi12.useAccount)();
  const currentChainId = (0, import_wagmi12.useChainId)();
  const configChains = (0, import_wagmi12.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const chain = configChains.find(({ id }) => id === chainId);
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const nativeBalance = (0, import_wagmi12.useBalance)({
    address: account,
    chainId,
    query: { enabled: !!account && !!currency && !currency.address }
  });
  const tokenBalance = (0, import_wagmi12.useReadContract)({
    chainId,
    address: currency?.address,
    abi: import_viem11.erc20Abi,
    functionName: "balanceOf",
    args: account ? [account] : void 0,
    query: { enabled: !!account && !!currency?.address }
  });
  const balance = currency?.address ? tokenBalance.data : nativeBalance.data?.value;
  const onCurrencyChangeRef = React15.useRef(onCurrencyChange);
  onCurrencyChangeRef.current = onCurrencyChange;
  const selectedId = currency?.id;
  React15.useEffect(() => {
    onCurrencyChangeRef.current?.(currency);
  }, [selectedId]);
  const parsed = currency && parseAmount(value, currency.decimals);
  let error = "";
  if (value && currency && !parsed) {
    error = `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  } else if (parsed && balance !== void 0 && parsed > balance) {
    error = "Insufficient balance.";
  }
  const errorId = `${amountId}-error`;
  let hint = "";
  if (!chain) hint = "Unsupported network.";
  else if (!currencies.length)
    hint = `No currencies available on ${chain.name}.`;
  else if (!account) hint = "Connect your wallet to see your balance.";
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: cn("flex flex-col gap-2", className), children: [
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)(
      Select,
      {
        value: currency?.id ?? "",
        onValueChange: setCurrencyId,
        disabled,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(SelectValue, { placeholder: "Currency" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)(SelectItem, { value: id, children: [
            name,
            " (",
            symbol,
            ")"
          ] }, id)) })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("label", { htmlFor: amountId, className: "text-sm font-medium", children: label }),
      currency && balance !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("span", { className: "text-sm text-muted-foreground", children: [
        "Balance: ",
        (0, import_viem11.formatUnits)(balance, currency.decimals),
        " ",
        currency.symbol
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
        Input,
        {
          id: amountId,
          placeholder: "Enter amount",
          value,
          onChange: (event) => onValueChange(event.target.value),
          disabled,
          inputMode: "decimal",
          autoComplete: "off",
          "aria-invalid": !!error,
          "aria-describedby": error ? errorId : void 0
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
        Button,
        {
          type: "button",
          variant: "outline",
          onClick: () => currency && balance !== void 0 && onValueChange((0, import_viem11.formatUnits)(balance, currency.decimals)),
          disabled: disabled || !currency || balance === void 0,
          children: "Max"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
      hint && /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("p", { className: "text-muted-foreground", children: hint }),
      error && /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("p", { id: errorId, className: "break-words text-red-600", children: error })
    ] })
  ] });
}

// src/components/TokenGate.tsx
var React16 = __toESM(require("react"));
var import_wagmi13 = require("wagmi");
var import_viem12 = require("viem");
var import_jsx_runtime21 = require("react/jsx-runtime");
var erc20Abi3 = (0, import_viem12.parseAbi)([
  "function balanceOf(address owner) view returns (uint256)"
]);
var erc721Abi = (0, import_viem12.parseAbi)([
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)"
]);
var erc1155Abi = (0, import_viem12.parseAbi)([
  "function balanceOf(address account, uint256 id) view returns (uint256)"
]);
function getErrorMessage7(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
function describeRequirement(requirement) {
  if (requirement.label) return requirement.label;
  const minBalance = requirement.minBalance ?? 1n;
  switch (requirement.type) {
    case "erc20":
      return requirement.decimals !== void 0 && requirement.symbol ? `${(0, import_viem12.formatUnits)(minBalance, requirement.decimals)} ${requirement.symbol}` : `${minBalance} of token ${requirement.address}`;
    case "erc721":
      return requirement.tokenId !== void 0 ? `NFT #${requirement.tokenId} of ${requirement.address}` : `${minBalance} NFT${minBalance === 1n ? "" : "s"} of ${requirement.address}`;
    case "erc1155":
      return `${minBalance} of token #${requirement.tokenId} of ${requirement.address}`;
  }
}
function TokenGate({
  children,
  requirements: requirementsProp,
  mode = "all",
  check,
  chainId: requiredChainId,
  fallback = {},
  onStatusChange,
  className
}) {
  const { address, chainId: walletChainId, isConnected } = (0, import_wagmi13.useAccount)();
  const configChains = (0, import_wagmi13.useChains)();
  const { switchChainAsync } = (0, import_wagmi13.useSwitchChain)();
  const [switchError, setSwitchError] = React16.useState("");
  const requirements = React16.useMemo(
    () => requirementsProp === void 0 ? [] : Array.isArray(requirementsProp) ? requirementsProp : [requirementsProp],
    [requirementsProp]
  );
  const isWrongChain = requiredChainId !== void 0 && walletChainId !== requiredChainId;
  const canRead = Boolean(address) && !isWrongChain;
  const contracts = requirements.map((requirement) => {
    const chainId = requirement.chainId ?? requiredChainId ?? walletChainId;
    const owner = address ?? "0x0000000000000000000000000000000000000000";
    switch (requirement.type) {
      case "erc20":
        return {
          chainId,
          address: requirement.address,
          abi: erc20Abi3,
          functionName: "balanceOf",
          args: [owner]
        };
      case "erc721":
        return requirement.tokenId !== void 0 ? {
          chainId,
          address: requirement.address,
          abi: erc721Abi,
          functionName: "ownerOf",
          args: [requirement.tokenId]
        } : {
          chainId,
          address: requirement.address,
          abi: erc721Abi,
          functionName: "balanceOf",
          args: [owner]
        };
      case "erc1155":
        return {
          chainId,
          address: requirement.address,
          abi: erc1155Abi,
          functionName: "balanceOf",
          args: [owner, requirement.tokenId]
        };
    }
  });
  const reads = (0, import_wagmi13.useReadContracts)({
    contracts,
    query: { enabled: canRead && requirements.length > 0 }
  });
  const results = requirements.map((requirement, index) => {
    const read = reads.data?.[index];
    let balance;
    if (read?.status === "success") {
      balance = requirement.type === "erc721" && requirement.tokenId !== void 0 ? address && (0, import_viem12.isAddressEqual)(read.result, address) ? 1n : 0n : read.result;
    } else if (read?.status === "failure" && requirement.type === "erc721" && requirement.tokenId !== void 0) {
      balance = 0n;
    }
    const minBalance = requirement.type === "erc721" && requirement.tokenId !== void 0 ? 1n : requirement.minBalance ?? 1n;
    return {
      requirement,
      balance,
      met: balance !== void 0 && balance >= minBalance
    };
  });
  const readsPending = canRead && requirements.length > 0 && (reads.isPending || !reads.data);
  const readError = reads.error ?? reads.data?.find(
    (read, index) => read.status === "failure" && results[index]?.balance === void 0
  )?.error;
  const requirementsMet = !requirements.length || (mode === "all" ? results.every(({ met }) => met) : results.some(({ met }) => met));
  const checkRef = React16.useRef(check);
  checkRef.current = check;
  const hasCheck = Boolean(check);
  const checkKey = hasCheck && canRead && !readsPending && requirementsMet && address ? JSON.stringify([
    address,
    walletChainId,
    results.map(({ balance }) => balance?.toString())
  ]) : void 0;
  const [checkResult, setCheckResult] = React16.useState();
  React16.useEffect(() => {
    if (!checkKey || !address || !checkRef.current) return;
    let cancelled = false;
    const context = { address, chainId: walletChainId, results };
    Promise.resolve().then(() => checkRef.current(context)).then(
      (passed) => {
        if (!cancelled) setCheckResult({ key: checkKey, passed: !!passed });
      },
      (error2) => {
        if (!cancelled)
          setCheckResult({
            key: checkKey,
            passed: false,
            error: getErrorMessage7(error2)
          });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [checkKey]);
  const currentCheck = checkResult && checkResult.key === checkKey ? checkResult : void 0;
  let status;
  if (!isConnected || !address) status = "disconnected";
  else if (isWrongChain) status = "wrongChain";
  else if (readsPending || checkKey && !currentCheck) status = "loading";
  else if (requirementsMet && (!hasCheck || currentCheck?.passed))
    status = "unlocked";
  else status = "locked";
  const onStatusChangeRef = React16.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React16.useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);
  const requiredChain = configChains.find(({ id }) => id === requiredChainId);
  const requiredChainName = requiredChain?.name ?? `chain ${requiredChainId}`;
  const switchChain = async () => {
    if (requiredChainId === void 0) return;
    setSwitchError("");
    try {
      await switchChainAsync({ chainId: requiredChainId });
    } catch (error2) {
      setSwitchError(getErrorMessage7(error2));
    }
  };
  const error = status === "locked" ? currentCheck?.error ?? (readError ? getErrorMessage7(readError) : void 0) : status === "wrongChain" ? switchError || void 0 : void 0;
  if (status === "unlocked") return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_jsx_runtime21.Fragment, { children });
  const state = {
    status,
    address,
    chainId: walletChainId,
    requiredChainId,
    results,
    error,
    switchChain,
    refetch: () => void reads.refetch()
  };
  const custom = fallback[status];
  if (custom !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_jsx_runtime21.Fragment, { children: typeof custom === "function" ? custom(state) : custom });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
    "div",
    {
      className: cn(
        "flex flex-col gap-3 rounded-lg border bg-background p-4 text-sm",
        className
      ),
      role: status === "loading" ? "status" : void 0,
      "aria-live": "polite",
      children: [
        status === "disconnected" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: "Connect your wallet to unlock this content." }),
        status === "wrongChain" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("p", { className: "text-muted-foreground", children: [
            "Switch to ",
            requiredChainName,
            " to unlock this content."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Button, { type: "button", size: "sm", onClick: switchChain, children: [
            "Switch to ",
            requiredChainName
          ] })
        ] }),
        status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: "Checking access\u2026" }),
        status === "locked" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "font-medium", children: "This content is locked." }),
          requirements.length > 0 && !requirementsMet ? /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-col gap-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: requirements.length === 1 ? "To unlock it, hold:" : mode === "all" ? "To unlock it, hold all of:" : "To unlock it, hold any of:" }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("ul", { className: "list-disc pl-5", children: results.map(({ requirement, met }, index) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
              "li",
              {
                className: cn("break-words", met && "text-muted-foreground"),
                children: [
                  describeRequirement(requirement),
                  met && " \u2713"
                ]
              },
              index
            )) })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: "Your wallet doesn't meet the requirements to access it." })
        ] }),
        error && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "break-words text-red-600", children: error })
      ]
    }
  );
}

// src/components/DelegateVotes.tsx
var React18 = __toESM(require("react"));
var import_wagmi15 = require("wagmi");
var import_viem14 = require("viem");

// src/format.ts
var import_viem13 = require("viem");
function formatAmount(value, decimals, maxDecimals = 6) {
  const isNegative = value < 0n;
  const [whole, fraction = ""] = (0, import_viem13.formatUnits)(
    isNegative ? -value : value,
    decimals
  ).split(".");
  const shown = fraction.slice(0, maxDecimals).replace(/0+$/, "");
  const sign = isNegative ? "-" : "";
  if (value !== 0n && whole === "0" && !shown) {
    return `${sign}<0.${"0".repeat(maxDecimals - 1)}1`;
  }
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}${grouped}${shown ? `.${shown}` : ""}`;
}
function shortenAddress2(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) return "less than a minute";
  const parts = [];
  let rest = seconds;
  for (const [unit, size] of [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ]) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count) parts.push(`${count} ${unit}${count === 1 ? "" : "s"}`);
    if (parts.length === 2 || parts.length === 1 && !count) break;
  }
  return parts.join(" ");
}
function formatDateTime(seconds) {
  return new Date(seconds * 1e3).toLocaleString(void 0, {
    dateStyle: "medium",
    timeStyle: "short"
  });
}
function formatDate(seconds) {
  return new Date(seconds * 1e3).toLocaleDateString(void 0, {
    dateStyle: "medium"
  });
}

// src/useContractAction.ts
var React17 = __toESM(require("react"));
var import_react_query = require("@tanstack/react-query");
var import_wagmi14 = require("wagmi");
var import_actions4 = require("wagmi/actions");
function useContractAction(chainId) {
  const [step, setStep] = React17.useState("idle");
  const [error, setError] = React17.useState("");
  const [hash, setHash] = React17.useState();
  const isRunning = React17.useRef(false);
  const config = (0, import_wagmi14.useConfig)();
  const { chainId: walletChainId } = (0, import_wagmi14.useAccount)();
  const { switchChainAsync } = (0, import_wagmi14.useSwitchChain)();
  const { writeContractAsync } = (0, import_wagmi14.useWriteContract)();
  const run2 = async (request) => {
    if (isRunning.current) return void 0;
    isRunning.current = true;
    setError("");
    setHash(void 0);
    try {
      if (walletChainId !== chainId) {
        setStep("switching");
        await switchChainAsync({ chainId });
      }
      setStep("signing");
      const sentHash = typeof request === "function" ? await request() : await writeContractAsync({
        chainId,
        ...request
      });
      setHash(sentHash);
      setStep("confirming");
      let replacement;
      const receipt = await (0, import_actions4.waitForTransactionReceipt)(config, {
        chainId,
        hash: sentHash,
        // Speeding a transaction up is fine, but one that was canceled or
        // swapped for something else also ends in a successful receipt.
        onReplaced: ({ reason }) => {
          if (reason !== "repriced") replacement = reason;
        }
      });
      if (replacement) {
        throw new Error("The transaction was canceled in your wallet.");
      }
      if (receipt.status !== "success") {
        throw new Error("The transaction failed.");
      }
      setHash(receipt.transactionHash);
      return receipt.transactionHash;
    } catch (error2) {
      setError(getWalletErrorMessage(error2));
      return void 0;
    } finally {
      isRunning.current = false;
      setStep("idle");
    }
  };
  return { run: run2, step, error, hash, isBusy: step !== "idle" };
}
function useRefreshReads() {
  const queryClient = (0, import_react_query.useQueryClient)();
  return React17.useCallback(
    () => Promise.all(
      ["readContract", "readContracts", "balance", "simulateContract"].map(
        (key) => queryClient.invalidateQueries({ queryKey: [key] })
      )
    ),
    [queryClient]
  );
}
function getActionLabel(step, idleLabel) {
  switch (step) {
    case "switching":
      return "Switching network\u2026";
    case "signing":
      return "Confirm in your wallet\u2026";
    case "confirming":
      return "Waiting for confirmation\u2026";
    default:
      return idleLabel;
  }
}

// src/components/DelegateVotes.tsx
var import_jsx_runtime22 = require("react/jsx-runtime");
var votesAbi = (0, import_viem14.parseAbi)([
  "function delegates(address account) view returns (address)",
  "function getVotes(address account) view returns (uint256)",
  // What UNI, COMP and other tokens from before the standard call it.
  "function getCurrentVotes(address account) view returns (uint96)",
  "function delegate(address delegatee)"
]);
function DelegateVotes({
  token,
  chainId: chainIdProp,
  delegates,
  title = "Your voting power",
  onDelegated,
  className
}) {
  const { address: account } = (0, import_wagmi15.useAccount)();
  const currentChainId = (0, import_wagmi15.useChainId)();
  const chainId = chainIdProp ?? currentChainId;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const [isChoosing, setIsChoosing] = React18.useState(false);
  const [chosen, setChosen] = React18.useState(null);
  const [target, setTarget] = React18.useState();
  const base = { chainId, address: token };
  const reads = (0, import_wagmi15.useReadContracts)({
    contracts: [
      { ...base, abi: import_viem14.erc20Abi, functionName: "symbol" },
      { ...base, abi: import_viem14.erc20Abi, functionName: "decimals" },
      { ...base, abi: import_viem14.erc20Abi, functionName: "balanceOf", args: [account] },
      { ...base, abi: votesAbi, functionName: "delegates", args: [account] },
      { ...base, abi: votesAbi, functionName: "getVotes", args: [account] },
      {
        ...base,
        abi: votesAbi,
        functionName: "getCurrentVotes",
        args: [account]
      }
    ],
    query: { enabled: !!account }
  });
  const symbol = reads.data?.[0].result ?? "tokens";
  const decimals = reads.data?.[1].result ?? 18;
  const balance = reads.data?.[2].result;
  const delegate = reads.data?.[3].result;
  const votes = reads.data?.[4].result ?? reads.data?.[5].result;
  const isReady = balance !== void 0 && delegate !== void 0 && votes !== void 0;
  const isDelegated = !!delegate && delegate !== import_viem14.zeroAddress;
  const isSelf = isDelegated && !!account && (0, import_viem14.isAddressEqual)(delegate, account);
  const handleDelegate = async (delegatee) => {
    setTarget(delegatee);
    const hash = await action.run({
      ...base,
      abi: votesAbi,
      functionName: "delegate",
      args: [delegatee]
    });
    setTarget(void 0);
    if (!hash) return;
    setIsChoosing(false);
    setChosen(null);
    await refreshReads();
    onDelegated?.({ delegate: delegatee, hash });
  };
  const getLabel = (delegatee, label) => delegatee && target === delegatee ? getActionLabel(action.step, label) : label;
  const isCurrent = (address) => !!address && !!delegate && (0, import_viem14.isAddressEqual)(address, delegate);
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("h3", { className: "font-semibold leading-tight", children: title }),
        !account ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: "text-sm text-muted-foreground", children: "Connect your wallet to see your voting power." }) : !isReady ? reads.data || reads.isError ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { role: "alert", className: "text-sm text-red-600", children: "Couldn't read votes from this token on this chain." }) : /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading your votes\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)(import_jsx_runtime22.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "space-y-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("p", { className: "break-words text-3xl font-semibold leading-none", children: [
              formatAmount(votes, decimals, 2),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "text-base font-medium text-muted-foreground", children: "votes" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("p", { className: "text-sm text-muted-foreground", children: [
              "You hold ",
              formatAmount(balance, decimals, 2),
              " ",
              symbol
            ] })
          ] }),
          !isDelegated ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: "rounded-md border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm", children: balance > 0n ? `Your ${symbol} doesn't count in votes yet. Delegate to yourself to vote, or to someone who votes for you. You keep your tokens either way.` : `Votes only count once they're delegated. You can set this up before you hold any ${symbol}.` }) : /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "flex flex-wrap items-center gap-2 text-sm", children: [
            /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "text-muted-foreground", children: "Delegated to" }),
            isSelf ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "font-medium", children: "yourself" }) : /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(AddressBadge, { address: delegate, chainId, size: "sm" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "flex flex-col gap-2", children: [
            !isSelf && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
              Button,
              {
                type: "button",
                onClick: () => handleDelegate(account),
                disabled: action.isBusy,
                children: getLabel(account, "Delegate to myself")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
              Button,
              {
                type: "button",
                variant: "outline",
                "aria-expanded": isChoosing,
                onClick: () => setIsChoosing(!isChoosing),
                disabled: action.isBusy,
                children: "Choose someone else"
              }
            )
          ] }),
          isChoosing && /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "flex flex-col gap-3 border-t pt-4", children: [
            !!delegates?.length && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("ul", { className: "flex flex-col gap-2 text-sm", children: delegates.map(({ address, name, description }) => /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("li", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: "truncate font-medium", title: address, children: name }),
                description && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("div", { className: "text-xs text-muted-foreground", children: description })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "secondary",
                  "aria-label": `Delegate to ${name}`,
                  disabled: action.isBusy || isCurrent(address),
                  onClick: () => handleDelegate(address),
                  children: isCurrent(address) ? "Current" : getLabel(address, "Delegate")
                }
              )
            ] }, address)) }),
            /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
              AddressInput,
              {
                label: "Address or ENS name",
                disallowZeroAddress: true,
                disabled: action.isBusy,
                onChange: setChosen
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
              Button,
              {
                type: "button",
                disabled: !chosen || isCurrent(chosen) || action.isBusy,
                onClick: () => chosen && handleDelegate(chosen),
                children: isCurrent(chosen) ? "Already your delegate" : getLabel(chosen, "Delegate")
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          action.error && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: "break-words text-red-600", children: action.error }),
          action.hash && !action.isBusy && !action.error && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { children: "Delegation confirmed." })
        ] })
      ]
    }
  );
}

// src/components/MerkleClaim.tsx
var import_react_query2 = require("@tanstack/react-query");
var import_wagmi16 = require("wagmi");
var import_viem16 = require("viem");

// src/merkle.ts
var import_viem15 = require("viem");
var hashPair = (a, b) => (0, import_viem15.keccak256)(BigInt(a) < BigInt(b) ? (0, import_viem15.concat)([a, b]) : (0, import_viem15.concat)([b, a]));
var hashLeaf = (index, account, amount) => (0, import_viem15.keccak256)(
  (0, import_viem15.encodePacked)(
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

// src/components/MerkleClaim.tsx
var import_jsx_runtime23 = require("react/jsx-runtime");
var distributorAbi = (0, import_viem16.parseAbi)([
  "function token() view returns (address)",
  "function merkleRoot() view returns (bytes32)",
  "function isClaimed(uint256 index) view returns (bool)",
  "function endTime() view returns (uint256)",
  "function claim(uint256 index, address account, uint256 amount, bytes32[] merkleProof)"
]);
async function fetchClaim(baseUrl, account, shardLength) {
  const name = getMerkleShardName(account, shardLength);
  const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/${name}.json`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const shard = await response.json();
  return shard[account.toLowerCase()] ?? null;
}
function MerkleClaim({
  distributor,
  claims,
  shardLength = 2,
  chainId: chainIdProp,
  title = "Claim your tokens",
  description,
  onClaimed,
  className
}) {
  const { address: account } = (0, import_wagmi16.useAccount)();
  const currentChainId = (0, import_wagmi16.useChainId)();
  const chainId = chainIdProp ?? currentChainId;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const claim = (0, import_react_query2.useQuery)({
    queryKey: [
      "hone-merkle-claim",
      typeof claims === "string" ? claims : distributor,
      chainId,
      account
    ],
    queryFn: async () => typeof claims === "string" ? fetchClaim(claims, account, shardLength) : await claims(account) ?? null,
    enabled: !!account,
    staleTime: Infinity
  });
  const entry = claim.data;
  const contract = { chainId, address: distributor, abi: distributorAbi };
  const reads = (0, import_wagmi16.useReadContracts)({
    contracts: [
      { ...contract, functionName: "token" },
      { ...contract, functionName: "merkleRoot" },
      { ...contract, functionName: "endTime" },
      {
        ...contract,
        functionName: "isClaimed",
        args: [BigInt(entry?.index ?? 0)]
      }
    ],
    query: { enabled: !!account }
  });
  const token = reads.data?.[0].result;
  const merkleRoot = reads.data?.[1].result;
  const endTime = reads.data?.[2].result;
  const isClaimed = !!entry && reads.data?.[3].result;
  const tokenReads = (0, import_wagmi16.useReadContracts)({
    contracts: [
      { chainId, address: token, abi: import_viem16.erc20Abi, functionName: "symbol" },
      { chainId, address: token, abi: import_viem16.erc20Abi, functionName: "decimals" }
    ],
    query: { enabled: !!token }
  });
  const symbol = tokenReads.data?.[0].result ?? "tokens";
  const decimals = tokenReads.data?.[1].result;
  const isListValid = !entry || !merkleRoot || !account || verifyMerkleClaim(account, entry, merkleRoot);
  const isExpired = !!endTime && Date.now() / 1e3 > Number(endTime);
  const hasReadError = reads.isError || !!reads.data && (!token || !merkleRoot);
  const isLoading = !!account && !claim.isError && !hasReadError && (claim.isLoading || reads.isLoading || !!entry && (tokenReads.isLoading || isClaimed === void 0));
  const canClaim = !!entry && !isLoading && !hasReadError && isListValid && !isExpired && isClaimed === false;
  const handleClaim = async () => {
    if (!entry || !account) return;
    const amount = BigInt(entry.amount);
    const hash = await action.run({
      ...contract,
      functionName: "claim",
      args: [BigInt(entry.index), account, amount, entry.proof]
    });
    if (!hash) return;
    await refreshReads();
    onClaimed?.({ hash, amount });
  };
  let message;
  let isProblem = false;
  if (!account) {
    message = "Connect your wallet to see if you have something to claim.";
  } else if (claim.isError) {
    isProblem = true;
    message = "Couldn't load the list of claims.";
  } else if (hasReadError) {
    isProblem = true;
    message = "Couldn't read the claim contract on this chain.";
  } else if (isLoading) {
    message = "Checking your wallet\u2026";
  } else if (!entry) {
    message = "This wallet has nothing to claim. If you expected something, try another wallet.";
  } else if (!isListValid) {
    isProblem = true;
    message = "This claim doesn't match the contract, so it would fail. The published list may be out of date.";
  } else if (isClaimed) {
    message = "You've claimed this.";
  } else if (isExpired) {
    message = `Claiming ended on ${formatDateTime(Number(endTime))}.`;
  } else if (endTime) {
    message = `Claim before ${formatDateTime(Number(endTime))}.`;
  }
  return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("h3", { className: "font-semibold leading-tight", children: title }),
          description && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "text-sm text-muted-foreground", children: description })
        ] }),
        entry && !isLoading && !hasReadError && isListValid && /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("p", { className: "break-words text-3xl font-semibold leading-none", children: [
          decimals === void 0 ? entry.amount : formatAmount(BigInt(entry.amount), decimals),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("span", { className: "text-base font-medium text-muted-foreground", children: symbol })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          message && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("p", { className: isProblem ? "text-red-600" : "text-muted-foreground", children: message }),
          action.error && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("p", { className: "break-words text-red-600", children: action.error })
        ] }),
        canClaim && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Button, { type: "button", onClick: handleClaim, disabled: action.isBusy, children: getActionLabel(action.step, "Claim") })
      ]
    }
  );
}

// src/components/ProposalCard.tsx
var React19 = __toESM(require("react"));
var import_react_query3 = require("@tanstack/react-query");
var import_wagmi17 = require("wagmi");
var import_viem17 = require("viem");
var import_jsx_runtime24 = require("react/jsx-runtime");
var governorAbi = (0, import_viem17.parseAbi)([
  "function state(uint256 proposalId) view returns (uint8)",
  "function proposalSnapshot(uint256 proposalId) view returns (uint256)",
  "function proposalDeadline(uint256 proposalId) view returns (uint256)",
  "function proposalVotes(uint256 proposalId) view returns (uint256 againstVotes, uint256 forVotes, uint256 abstainVotes)",
  "function quorum(uint256 timepoint) view returns (uint256)",
  "function hasVoted(uint256 proposalId, address account) view returns (bool)",
  "function getVotes(address account, uint256 timepoint) view returns (uint256)",
  "function token() view returns (address)",
  "function COUNTING_MODE() view returns (string)",
  "function CLOCK_MODE() view returns (string)",
  "function castVote(uint256 proposalId, uint8 support) returns (uint256)",
  "function castVoteWithReason(uint256 proposalId, uint8 support, string reason) returns (uint256)"
]);
var blockNumberAbi = (0, import_viem17.parseAbi)([
  "function getBlockNumber() view returns (uint256)"
]);
var states = [
  "Pending",
  "Active",
  "Canceled",
  "Defeated",
  "Succeeded",
  "Queued",
  "Expired",
  "Executed"
];
var supportValues = { for: 1, against: 0, abstain: 2 };
var options = [
  { vote: "for", label: "For", color: "bg-[#257de0] dark:bg-[#338ced]" },
  { vote: "against", label: "Against", color: "bg-[#ec4647] dark:bg-[#eb6263]" },
  { vote: "abstain", label: "Abstain", color: "bg-[#9c9c9c] dark:bg-[#666666]" }
];
async function getTimes(client, governor, timepoints) {
  const clockMode = await client.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "CLOCK_MODE"
  }).catch(() => "mode=blocknumber");
  if (clockMode.includes("mode=timestamp")) {
    return { times: timepoints.map(Number), isEstimate: false };
  }
  const latest = await client.getBlock();
  const multicall3 = client.chain?.contracts?.multicall3;
  const contractBlock = multicall3 ? await client.readContract({
    address: multicall3.address,
    abi: blockNumberAbi,
    functionName: "getBlockNumber"
  }) : latest.number;
  const difference = Number(latest.number - contractBlock);
  let secondsPerBlock = 12;
  if (Math.abs(difference) < 1e3 && latest.number > 0n) {
    const span = latest.number > 5000n ? 5000n : latest.number;
    const earlier = await client.getBlock({ blockNumber: latest.number - span });
    secondsPerBlock = Number(latest.timestamp - earlier.timestamp) / Number(span);
  }
  return {
    times: timepoints.map(
      (timepoint) => Math.round(
        Number(latest.timestamp) + Number(timepoint - contractBlock) * secondsPerBlock
      )
    ),
    isEstimate: true
  };
}
function ProposalCard({
  governor,
  proposalId,
  chainId: chainIdProp,
  title,
  description,
  onVoted,
  className
}) {
  const reasonId = React19.useId();
  const [reason, setReason] = React19.useState("");
  const [pendingVote, setPendingVote] = React19.useState();
  const [castVote, setCastVote] = React19.useState();
  const { address: account } = (0, import_wagmi17.useAccount)();
  const currentChainId = (0, import_wagmi17.useChainId)();
  const chains = (0, import_wagmi17.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const chainName = chains.find(({ id }) => id === chainId)?.name;
  const client = (0, import_wagmi17.usePublicClient)({ chainId });
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const contract = { chainId, address: governor, abi: governorAbi };
  const reads = (0, import_wagmi17.useReadContracts)({
    contracts: [
      { ...contract, functionName: "state", args: [proposalId] },
      { ...contract, functionName: "proposalSnapshot", args: [proposalId] },
      { ...contract, functionName: "proposalDeadline", args: [proposalId] },
      { ...contract, functionName: "proposalVotes", args: [proposalId] },
      { ...contract, functionName: "token" },
      { ...contract, functionName: "COUNTING_MODE" }
    ],
    query: { refetchInterval: 3e4 }
  });
  const state = reads.data?.[0].result === void 0 ? void 0 : states[reads.data[0].result];
  const snapshot = reads.data?.[1].result;
  const deadline = reads.data?.[2].result;
  const votes = reads.data?.[3].result;
  const token = reads.data?.[4].result;
  const countingMode = new URLSearchParams(reads.data?.[5].result ?? "");
  const decimals = (0, import_wagmi17.useReadContracts)({
    contracts: [
      { chainId, address: token, abi: import_viem17.erc20Abi, functionName: "decimals" }
    ],
    query: { enabled: !!token }
  }).data?.[0].result ?? 18;
  const atSnapshot = (0, import_wagmi17.useReadContracts)({
    contracts: [
      { ...contract, functionName: "quorum", args: [snapshot ?? 0n] },
      {
        ...contract,
        functionName: "getVotes",
        args: [account, snapshot ?? 0n]
      },
      { ...contract, functionName: "hasVoted", args: [proposalId, account] }
    ],
    query: { enabled: snapshot !== void 0 && !!state && state !== "Pending" }
  });
  const quorum = atSnapshot.data?.[0].result;
  const votingPower = account ? atSnapshot.data?.[1].result : void 0;
  const hasVoted = account ? atSnapshot.data?.[2].result : void 0;
  const timing = (0, import_react_query3.useQuery)({
    queryKey: [
      "hone-proposal-times",
      chainId,
      governor,
      snapshot?.toString(),
      deadline?.toString()
    ],
    queryFn: () => getTimes(client, governor, [snapshot, deadline]),
    enabled: !!client && snapshot !== void 0 && deadline !== void 0,
    refetchInterval: 6e4
  });
  const counts = votes && {
    against: votes[0],
    for: votes[1],
    abstain: votes[2]
  };
  const total = counts ? counts.for + counts.against + counts.abstain : 0n;
  const getShare = (count) => total ? Math.round(Number(count * 10000n / total) / 10) / 10 : 0;
  const quorumParts = (countingMode.get("quorum") ?? "for,abstain").split(",");
  const quorumVotes = counts ? options.filter(({ vote }) => quorumParts.includes(vote)).reduce((sum, { vote }) => sum + counts[vote], 0n) : 0n;
  const isQuorumReached = quorum !== void 0 && quorumVotes >= quorum;
  const quorumShare = quorum === void 0 ? 0 : quorum === 0n || isQuorumReached ? 100 : Number(quorumVotes * 1000n / quorum) / 10;
  const now = Date.now() / 1e3;
  const [startTime, endTime] = timing.data?.times ?? [];
  const about = timing.data?.isEstimate ? "about " : "";
  let when = "";
  if (state === "Pending" && startTime) {
    when = startTime > now ? `Voting starts in ${about}${formatDuration(startTime - now)}` : "Voting starts soon";
  } else if (state === "Active" && endTime) {
    when = endTime > now ? `Voting ends in ${about}${formatDuration(endTime - now)}` : "Voting ends soon";
  } else if (state && endTime && endTime < now) {
    when = about ? `Voting ended around ${formatDate(endTime)}` : `Voting ended ${formatDateTime(endTime)}`;
  }
  const canUseVotes = (countingMode.get("support") ?? "bravo") === "bravo";
  const canVote = state === "Active" && hasVoted === false && !!votingPower && canUseVotes;
  const handleVote = async (vote) => {
    setPendingVote(vote);
    const support = supportValues[vote];
    const trimmed = reason.trim();
    const hash = await action.run(
      trimmed ? {
        ...contract,
        functionName: "castVoteWithReason",
        args: [proposalId, support, trimmed]
      } : { ...contract, functionName: "castVote", args: [proposalId, support] }
    );
    setPendingVote(void 0);
    if (!hash) return;
    setCastVote(vote);
    setReason("");
    await refreshReads();
    onVoted?.({ vote, hash });
  };
  let note = "";
  if (state === "Active") {
    if (!account) note = "Connect your wallet to vote.";
    else if (hasVoted)
      note = castVote ? `You voted ${options.find(({ vote }) => vote === castVote)?.label}.` : "You've voted on this proposal.";
    else if (!canUseVotes)
      note = "This proposal uses a voting system that isn't supported here.";
    else if (votingPower === 0n)
      note = "You have no votes on this proposal. Only votes that were delegated before voting started count.";
  }
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(
    "article",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-start justify-between gap-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h3", { className: "min-w-0 break-words font-semibold leading-tight", children: title }),
            state && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium", children: state })
          ] }),
          when && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { className: "text-sm text-muted-foreground", children: when }),
          description && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-sm", children: description })
        ] }),
        !state || !counts ? reads.data || reads.isError ? /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("p", { role: "alert", className: "text-sm text-red-600", children: [
          "Couldn't find this proposal",
          chainName && ` on ${chainName}`,
          "."
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading votes\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(import_jsx_runtime24.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex flex-col gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "flex h-2 gap-0.5", "aria-hidden": true, children: total === 0n ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "flex-1 rounded-full bg-muted" }) : options.map(
              ({ vote, label, color }) => counts[vote] > 0n && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
                "div",
                {
                  title: `${label}: ${getShare(counts[vote])}%`,
                  className: cn("min-w-1 rounded-full", color),
                  style: { flexGrow: getShare(counts[vote]), flexBasis: 0 }
                },
                vote
              )
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dl", { className: "flex flex-col gap-1 text-sm", children: options.map(({ vote, label, color }) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
                "span",
                {
                  className: cn("h-2 w-2 shrink-0 rounded-full", color),
                  "aria-hidden": true
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dt", { children: label }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("dd", { className: "ml-auto tabular-nums", children: [
                /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "text-muted-foreground", children: formatAmount(counts[vote], decimals, 0) }),
                /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { className: "inline-block w-16 text-right font-medium", children: [
                  getShare(counts[vote]),
                  "%"
                ] })
              ] })
            ] }, vote)) })
          ] }),
          quorum !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex flex-col gap-1.5 text-sm", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex justify-between gap-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "text-muted-foreground", children: "Quorum" }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "text-right tabular-nums", children: isQuorumReached ? "Reached" : `${formatAmount(quorumVotes, decimals, 0)} of ${formatAmount(quorum, decimals, 0)}` })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
              "div",
              {
                role: "progressbar",
                "aria-label": "Quorum",
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": Math.floor(quorumShare),
                className: "h-1 overflow-hidden rounded-full bg-muted",
                children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
                  "div",
                  {
                    className: "h-full rounded-full bg-foreground",
                    style: { width: `${quorumShare}%` }
                  }
                )
              }
            )
          ] }),
          canVote && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex flex-col gap-3 border-t pt-4", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex flex-col gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("label", { htmlFor: reasonId, className: "text-sm font-medium", children: "Reason (optional, public)" }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
                Input,
                {
                  id: reasonId,
                  value: reason,
                  disabled: action.isBusy,
                  onChange: (event) => setReason(event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "grid grid-cols-3 gap-2", children: options.map(({ vote, label }) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
              Button,
              {
                type: "button",
                size: "sm",
                variant: "outline",
                disabled: action.isBusy,
                onClick: () => handleVote(vote),
                children: pendingVote === vote ? "Voting\u2026" : label
              },
              vote
            )) }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { className: "text-sm text-muted-foreground", children: action.isBusy ? getActionLabel(action.step, "") : `You have ${formatAmount(votingPower, decimals, 2)} votes. You can't change your vote later.` })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
            note && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { className: "text-muted-foreground", children: note }),
            action.error && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { className: "break-words text-red-600", children: action.error })
          ] })
        ] })
      ]
    }
  );
}

// src/components/RecipientCheck.tsx
var React20 = __toESM(require("react"));
var import_react_query4 = require("@tanstack/react-query");
var import_lucide_react8 = require("lucide-react");
var import_wagmi18 = require("wagmi");
var import_actions5 = require("wagmi/actions");
var import_viem18 = require("viem");
var import_jsx_runtime25 = require("react/jsx-runtime");
var storageKey = "hone:recipients";
var maxRemembered = 200;
var burnAddress = "0x000000000000000000000000000000000000dEaD";
function getRememberedRecipients() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(saved) ? saved.filter((address) => (0, import_viem18.isAddress)(address)) : [];
  } catch {
    return [];
  }
}
function rememberRecipient(address) {
  const others = getRememberedRecipients().filter(
    (saved) => !(0, import_viem18.isAddressEqual)(saved, address)
  );
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify([(0, import_viem18.getAddress)(address), ...others].slice(0, maxRemembered))
    );
  } catch {
  }
}
function findLookalike(address, known) {
  const target = address.slice(2).toLowerCase();
  if (known.some((other) => (0, import_viem18.isAddressEqual)(other, address))) return void 0;
  return known.find((other) => {
    const candidate = other.slice(2).toLowerCase();
    return candidate.slice(0, 3) === target.slice(0, 3) && candidate.slice(-3) === target.slice(-3);
  });
}
var levels = ["danger", "warning", "info"];
var isDelegation = (code) => !!code?.startsWith("0xef0100");
function RecipientCheck({
  address,
  token,
  chainId: chainIdProp,
  knownAddresses,
  onResult,
  className
}) {
  const config = (0, import_wagmi18.useConfig)();
  const { address: account } = (0, import_wagmi18.useAccount)();
  const currentChainId = (0, import_wagmi18.useChainId)();
  const chains = (0, import_wagmi18.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const chainName = chains.find(({ id }) => id === chainId)?.name ?? "this chain";
  const isValid = !!address && (0, import_viem18.isAddress)(address, { strict: false });
  const onChain = (0, import_react_query4.useQuery)({
    queryKey: [
      "hone-recipient-check",
      address?.toLowerCase(),
      chainId,
      chains.map(({ id }) => id)
    ],
    queryFn: async () => {
      const target = address;
      const [code, transactionCount, balance, ...others] = await Promise.all([
        (0, import_actions5.getBytecode)(config, { address: target, chainId }),
        (0, import_actions5.getTransactionCount)(config, { address: target, chainId }),
        (0, import_actions5.getBalance)(config, { address: target, chainId }),
        ...chains.filter(({ id }) => id !== chainId).map(async (chain) => {
          try {
            const otherCode = await (0, import_actions5.getBytecode)(config, {
              address: target,
              chainId: chain.id
            });
            const isContract = !!otherCode && !isDelegation(otherCode);
            return { name: chain.name, isContract };
          } catch {
            return { name: chain.name, isContract: void 0 };
          }
        })
      ]);
      return {
        isContract: !!code && !isDelegation(code),
        isUnused: !code && transactionCount === 0 && balance.value === 0n,
        contractOn: others.filter((o) => o.isContract).map((o) => o.name),
        uncheckedChains: others.filter((o) => o.isContract === void 0).map((o) => o.name)
      };
    },
    enabled: isValid,
    retry: 1,
    staleTime: 6e4
  });
  const known = React20.useMemo(
    () => [...knownAddresses ?? [], ...getRememberedRecipients()],
    // Read again for every new address: one may have been saved since.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [knownAddresses, address]
  );
  const issues = [];
  const add = (code, level2, message) => issues.push({ code, level: level2, message });
  const isKnown = isValid && known.some((other) => (0, import_viem18.isAddressEqual)(other, address));
  if (address && !isValid) {
    add("invalid", "danger", "This is not a valid address.");
  } else if (isValid) {
    const lookalike = findLookalike(address, known);
    if ((0, import_viem18.isAddressEqual)(address, import_viem18.zeroAddress) || (0, import_viem18.isAddressEqual)(address, burnAddress)) {
      add(
        "burn-address",
        "danger",
        "Nobody controls this address. Anything you send is lost."
      );
    }
    if (token && (0, import_viem18.isAddressEqual)(address, token)) {
      add(
        "token-contract",
        "danger",
        "This is the token's own contract, not a person. Tokens you send there are usually lost."
      );
    }
    if (lookalike) {
      add(
        "lookalike",
        "danger",
        `This looks like ${shortenAddress2(lookalike)}, which you know, but it's a different address. Scammers create lookalikes so you copy the wrong one. Compare every character with ${(0, import_viem18.getAddress)(lookalike)}.`
      );
    }
    if (account && (0, import_viem18.isAddressEqual)(address, account)) {
      add("own-address", "info", "This is your own address.");
    }
    if (onChain.data) {
      const { isContract, isUnused, contractOn, uncheckedChains } = onChain.data;
      if (!isContract && contractOn.length) {
        add(
          "contract-on-other-chain",
          "warning",
          `This is a contract on ${contractOn.join(" and ")}, but it doesn't exist on ${chainName}. If it's a multisig or smart wallet, the owner may not be able to use what you send. Check with them first.`
        );
      } else if (isUnused && !isKnown) {
        add(
          "unused",
          "info",
          `This address has never been used on ${chainName}. Make sure it's right.`
        );
      }
      if (isContract && !(token && (0, import_viem18.isAddressEqual)(address, token))) {
        add(
          "contract",
          "info",
          "This is a contract, such as a smart wallet or an app. Make sure it can receive what you send."
        );
      }
      if (uncheckedChains.length) {
        add(
          "unchecked",
          "info",
          `Couldn't check this address on ${uncheckedChains.join(" and ")}.`
        );
      }
    } else if (onChain.isError) {
      add("unchecked", "warning", `Couldn't check this address on ${chainName}.`);
    }
  }
  issues.sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level));
  const isChecking = isValid && onChain.isLoading;
  const isDone = !!address && !isChecking;
  const level = issues[0]?.level ?? "ok";
  const onResultRef = React20.useRef(onResult);
  onResultRef.current = onResult;
  const resultRef = React20.useRef(void 0);
  resultRef.current = isDone ? { level, issues, isKnown } : void 0;
  const resultKey = isDone ? JSON.stringify([address, isKnown, issues]) : "";
  React20.useEffect(() => {
    onResultRef.current?.(resultRef.current);
  }, [resultKey]);
  if (!address) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
    "div",
    {
      role: level === "danger" ? "alert" : "status",
      "aria-live": "polite",
      className: cn("flex flex-col gap-2 text-sm", className),
      children: [
        issues.map(({ code, level: level2, message }) => {
          const Icon2 = level2 === "danger" ? import_lucide_react8.OctagonAlert : level2 === "warning" ? import_lucide_react8.AlertTriangle : import_lucide_react8.Info;
          return /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
            "div",
            {
              className: cn(
                "flex items-start gap-2 rounded-md border px-3 py-2",
                level2 === "danger" && "border-red-500/40 bg-red-500/5",
                level2 === "warning" && "border-amber-500/40 bg-amber-500/5"
              ),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(
                  Icon2,
                  {
                    className: cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      level2 === "danger" ? "text-red-600" : level2 === "warning" ? "text-amber-600" : "text-muted-foreground"
                    ),
                    "aria-hidden": true
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("p", { className: "min-w-0 [overflow-wrap:anywhere]", children: message })
              ]
            },
            code
          );
        }),
        isChecking && /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("p", { className: "flex items-center gap-2 text-muted-foreground", children: [
          /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(import_lucide_react8.Loader2, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          "Checking this address\u2026"
        ] }),
        isDone && (isKnown || !issues.length) && /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("p", { className: "flex items-center gap-2 text-muted-foreground", children: [
          /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(
            import_lucide_react8.CheckCircle2,
            {
              className: "h-4 w-4 shrink-0 text-emerald-600",
              "aria-hidden": true
            }
          ),
          isKnown ? "You've used this address before." : "No problems found."
        ] })
      ]
    }
  );
}

// src/components/SignedContent.tsx
var React21 = __toESM(require("react"));
var import_react_query5 = require("@tanstack/react-query");
var import_lucide_react9 = require("lucide-react");
var import_wagmi19 = require("wagmi");

// src/signatures.ts
var import_viem19 = require("viem");
var undeployedWalletSuffix = "6492".repeat(16);
async function isSignedBy(client, params) {
  const isValid = await (0, import_viem19.verifyMessage)(params).catch(() => false);
  if (isValid) return true;
  if (!client) throw new Error("No connection to this chain.");
  const code = await client.getCode({ address: params.address });
  if (!code && !params.signature.endsWith(undeployedWalletSuffix)) return false;
  return client.verifyMessage(params);
}

// src/signedContent.ts
var import_viem20 = require("viem");
function normalize3(text) {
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
    ...title ? [`Title: ${normalize3(title).replace(/\s+/g, " ").trim()}`] : [],
    `Date: ${new Date(signedAt).toISOString()}`,
    `Content hash (keccak256): ${(0, import_viem20.keccak256)((0, import_viem20.stringToHex)(normalize3(content)))}`
  ].join("\n");
}

// src/components/SignedContent.tsx
var import_jsx_runtime26 = require("react/jsx-runtime");
function SignedContent({
  content,
  title,
  signedAt,
  author,
  signature,
  chainId: chainIdProp,
  onStatusChange,
  children,
  className
}) {
  const currentChainId = (0, import_wagmi19.useChainId)();
  const chainId = chainIdProp ?? currentChainId;
  const client = (0, import_wagmi19.usePublicClient)({ chainId });
  const date = new Date(signedAt);
  const isDateValid = !Number.isNaN(date.getTime());
  const message = isDateValid ? formatSignedContentMessage({ content, title, signedAt: date }) : "";
  const check = (0, import_react_query5.useQuery)({
    queryKey: ["hone-signed-content", chainId, author, signature, message],
    queryFn: () => isSignedBy(client, { address: author, message, signature }),
    enabled: isDateValid,
    staleTime: Infinity,
    retry: 1
  });
  const status = !isDateValid ? "invalid" : check.data === true ? "verified" : check.data === false ? "invalid" : check.isError ? "error" : "verifying";
  const onStatusChangeRef = React21.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React21.useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);
  return /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("article", { className: cn("flex w-full flex-col gap-4", className), children: [
    status === "invalid" && /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)(
      "div",
      {
        role: "alert",
        className: "flex gap-2 rounded-md border border-red-600/40 bg-red-600/5 px-3 py-2 text-sm",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
            import_lucide_react9.TriangleAlert,
            {
              className: "mt-0.5 h-4 w-4 shrink-0 text-red-600",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("p", { children: "This doesn't match the author's signature. It may have been edited, or written by someone else." })
        ]
      }
    ),
    title && /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("h2", { className: "text-xl font-semibold leading-tight", children: title }),
    children ? children(content) : /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("div", { className: "whitespace-pre-wrap break-words", children: content }),
    /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
      "footer",
      {
        className: "flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-3 text-sm text-muted-foreground",
        "aria-live": "polite",
        children: status === "verified" ? /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)(import_jsx_runtime26.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(import_lucide_react9.BadgeCheck, { className: "h-4 w-4 text-emerald-600", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("span", { children: "Signed by" }),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(AddressBadge, { address: author, chainId: chainIdProp, size: "sm" }),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("span", { children: [
            "and unchanged since. Dated",
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("time", { dateTime: date.toISOString(), children: formatDate(date.getTime() / 1e3) }),
            "."
          ] })
        ] }) : status === "verifying" ? /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)(import_jsx_runtime26.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(import_lucide_react9.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("span", { children: "Checking the signature\u2026" })
        ] }) : status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)(import_jsx_runtime26.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("span", { children: "Couldn't check the signature." }),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => check.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)(import_jsx_runtime26.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("span", { children: "Not signed by" }),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(AddressBadge, { address: author, chainId: chainIdProp, size: "sm" })
        ] })
      }
    )
  ] });
}
function SignContentButton({
  content,
  title,
  onSigned,
  children = "Sign and publish",
  variant,
  size,
  disabled,
  className
}) {
  const { address } = (0, import_wagmi19.useAccount)();
  const { signMessageAsync } = (0, import_wagmi19.useSignMessage)();
  const [isBusy, setIsBusy] = React21.useState(false);
  const [error, setError] = React21.useState("");
  const handleClick = async () => {
    if (!address || isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      const signedAt = (/* @__PURE__ */ new Date()).toISOString();
      const signature = await signMessageAsync({
        account: address,
        message: formatSignedContentMessage({ content, title, signedAt })
      });
      await onSigned({ author: address, signature, signedAt });
    } catch (error2) {
      setError(getWalletErrorMessage(error2));
    } finally {
      setIsBusy(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: cn("inline-flex flex-col gap-1.5", className), children: [
    /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
      Button,
      {
        type: "button",
        variant,
        size,
        disabled: disabled || !address || !content.trim() || isBusy,
        onClick: handleClick,
        children: !address ? "Connect wallet to sign" : isBusy ? "Confirm in your wallet\u2026" : children
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("p", { className: "break-words text-red-600", children: error }) })
  ] });
}

// src/components/SubscribeButton.tsx
var React22 = __toESM(require("react"));
var import_wagmi20 = require("wagmi");
var import_viem22 = require("viem");

// src/subscriptions.ts
var import_viem21 = require("viem");
var permissionType = "erc20-token-periodic";
var delegationParameters = (0, import_viem21.parseAbiParameters)([
  "Delegation[] delegations",
  "struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }",
  "struct Caveat { address enforcer; bytes terms; bytes args; }"
]);
var delegationManagerAbi = (0, import_viem21.parseAbi)([
  "struct Caveat { address enforcer; bytes terms; bytes args; }",
  "struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }",
  "function disableDelegation(Delegation delegation)",
  "function disabledDelegations(bytes32 delegationHash) view returns (bool)",
  "function getDelegationHash(Delegation delegation) pure returns (bytes32)"
]);
function getSubscriptionDelegation({
  context,
  subscriber
}) {
  try {
    const [delegations] = (0, import_viem21.decodeAbiParameters)(delegationParameters, context);
    return delegations.find(
      ({ delegator }) => (0, import_viem21.isAddressEqual)(delegator, subscriber)
    );
  } catch {
    return void 0;
  }
}
function isMethodMissing(error) {
  const { code, message = "" } = error ?? {};
  return code === -32601 || code === 4200 || /method.*(not (found|supported|available)|does not exist)|unsupported method/i.test(
    message
  );
}
var RecurringPaymentsUnsupportedError = class extends Error {
  name = "RecurringPaymentsUnsupportedError";
};
async function requestSubscription(provider, terms) {
  const { justification, ...subscription } = terms;
  const supported = await provider.request({ method: "wallet_getSupportedExecutionPermissions", params: [] }).catch(() => void 0);
  const support = supported?.[permissionType];
  if (supported && (!support || support.chainIds?.every((id) => Number(id) !== subscription.chainId))) {
    throw new RecurringPaymentsUnsupportedError();
  }
  let responses;
  try {
    responses = await provider.request({
      method: "wallet_requestExecutionPermissions",
      params: [
        {
          chainId: (0, import_viem21.numberToHex)(subscription.chainId),
          from: subscription.subscriber,
          to: subscription.collector,
          permission: {
            type: permissionType,
            isAdjustmentAllowed: false,
            data: {
              tokenAddress: subscription.token,
              periodAmount: (0, import_viem21.numberToHex)(BigInt(subscription.amount)),
              periodDuration: subscription.periodSeconds,
              startTime: subscription.startTime,
              justification
            }
          },
          rules: [
            { type: "expiry", data: { timestamp: subscription.expiresAt } },
            // Wallets reject rules they don't know.
            ...support?.ruleTypes?.includes("payee") ? [{ type: "payee", data: { addresses: [subscription.recipient] } }] : []
          ]
        }
      ]
    });
  } catch (error) {
    if (isMethodMissing(error)) throw new RecurringPaymentsUnsupportedError();
    throw error;
  }
  const response = responses?.[0];
  const data = response?.permission?.data;
  const isAsRequested = !!data && response.permission.type === permissionType && Number(response.chainId) === subscription.chainId && String(data.tokenAddress).toLowerCase() === subscription.token.toLowerCase() && BigInt(data.periodAmount) === BigInt(subscription.amount) && Number(data.periodDuration) === subscription.periodSeconds;
  if (!isAsRequested) {
    throw new Error(
      "Your wallet approved something other than this subscription, so it was not started. You can remove the permission in your wallet."
    );
  }
  return {
    ...subscription,
    // The user may have picked another account in the wallet.
    subscriber: response.from ?? subscription.subscriber,
    startTime: Number(data.startTime ?? subscription.startTime),
    context: response.context,
    delegationManager: response.delegationManager
  };
}
function getNextChargeTime({
  startTime,
  periodSeconds,
  expiresAt
}, now = Date.now() / 1e3) {
  const periods = now < startTime ? 0 : Math.floor((now - startTime) / periodSeconds) + 1;
  const next = startTime + periods * periodSeconds;
  return next < expiresAt ? next : void 0;
}

// src/components/SubscribeButton.tsx
var import_jsx_runtime27 = require("react/jsx-runtime");
var day = 86400;
var intervals = {
  day: { seconds: day, label: "per day" },
  week: { seconds: 7 * day, label: "per week" },
  // The contracts count seconds and don't know about calendar months.
  month: { seconds: 30 * day, label: "every 30 days" }
};
function SubscribeButton({
  token,
  amount,
  interval = "month",
  collector,
  recipient,
  chainId: chainIdProp,
  expiresAt,
  description,
  subscription: subscriptionProp,
  onSubscribe,
  onCancel,
  className
}) {
  const { address: account, connector } = (0, import_wagmi20.useAccount)();
  const currentChainId = (0, import_wagmi20.useChainId)();
  const chains = (0, import_wagmi20.useChains)();
  const [granted, setGranted] = React22.useState(null);
  const [isUnsaved, setIsUnsaved] = React22.useState(false);
  const [busy, setBusy] = React22.useState();
  const [error, setError] = React22.useState("");
  const subscription = granted && granted.startTime >= (subscriptionProp?.startTime ?? 0) ? granted : subscriptionProp;
  const chainId = subscription?.chainId ?? chainIdProp ?? currentChainId;
  const paymentToken = subscription?.token ?? token;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const tokenReads = (0, import_wagmi20.useReadContracts)({
    contracts: [
      { chainId, address: paymentToken, abi: import_viem22.erc20Abi, functionName: "symbol" },
      {
        chainId,
        address: paymentToken,
        abi: import_viem22.erc20Abi,
        functionName: "decimals"
      }
    ]
  });
  const symbol = tokenReads.data?.[0].result;
  const decimals = tokenReads.data?.[1].result;
  const delegation = React22.useMemo(
    () => subscription && getSubscriptionDelegation(subscription),
    [subscription]
  );
  const manager = {
    chainId,
    address: subscription?.delegationManager,
    abi: delegationManagerAbi
  };
  const delegationHash = (0, import_wagmi20.useReadContract)({
    ...manager,
    functionName: "getDelegationHash",
    args: delegation ? [delegation] : void 0,
    query: { enabled: !!delegation }
  }).data;
  const isCanceled = (0, import_wagmi20.useReadContract)({
    ...manager,
    functionName: "disabledDelegations",
    args: delegationHash ? [delegationHash] : void 0,
    query: { enabled: !!delegationHash }
  }).data === true;
  const now = Date.now() / 1e3;
  const isActive = !!subscription && !isCanceled && subscription.expiresAt > now;
  const nextCharge = subscription && getNextChargeTime(subscription, now);
  const isSubscriber = !!subscription && !!account && (0, import_viem22.isAddressEqual)(subscription.subscriber, account);
  const getPrice = (value, periodSeconds) => {
    if (decimals === void 0 || !symbol) return "";
    const period = Object.values(intervals).find(
      ({ seconds }) => seconds === periodSeconds
    );
    return `${formatAmount(value, decimals)} ${symbol} ${period?.label ?? `every ${Math.round(periodSeconds / day)} days`}`;
  };
  const save = async (toSave) => {
    setBusy("saving");
    setError("");
    try {
      await onSubscribe(toSave);
      setIsUnsaved(false);
    } catch {
      setIsUnsaved(true);
    } finally {
      setBusy(void 0);
    }
  };
  const handleSubscribe = async () => {
    if (!account || !connector || busy) return;
    setBusy("signing");
    setError("");
    try {
      const startTime = Math.floor(Date.now() / 1e3);
      const result = await requestSubscription(
        await connector.getProvider(),
        {
          chainId,
          subscriber: account,
          collector,
          recipient,
          token,
          amount: amount.toString(),
          periodSeconds: intervals[interval].seconds,
          startTime,
          expiresAt: Math.floor(expiresAt ?? startTime + 365 * day),
          justification: description
        }
      );
      setGranted(result);
      await save(result);
    } catch (error2) {
      setError(
        error2 instanceof RecurringPaymentsUnsupportedError ? `Your wallet can't approve recurring payments on ${chains.find(({ id }) => id === chainId)?.name ?? "this network"}. MetaMask can on many networks.` : getWalletErrorMessage(error2)
      );
    } finally {
      setBusy(void 0);
    }
  };
  const handleCancel = async () => {
    if (!subscription || !delegation) return;
    const hash = await action.run({
      address: subscription.delegationManager,
      abi: delegationManagerAbi,
      functionName: "disableDelegation",
      args: [delegation]
    });
    if (!hash) return;
    setIsUnsaved(false);
    await refreshReads();
    onCancel?.({ subscription, hash });
  };
  const price = getPrice(amount, intervals[interval].seconds);
  return /* @__PURE__ */ (0, import_jsx_runtime27.jsxs)("div", { className: cn("flex w-full max-w-sm flex-col gap-2 text-sm", className), children: [
    isActive ? /* @__PURE__ */ (0, import_jsx_runtime27.jsxs)("div", { className: "flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground", children: [
      /* @__PURE__ */ (0, import_jsx_runtime27.jsxs)("div", { className: "space-y-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "font-medium", children: isUnsaved ? "Approved, but not started yet" : `Subscribed: ${getPrice(BigInt(subscription.amount), subscription.periodSeconds)}` }),
        isUnsaved ? /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "text-red-600", children: "Your approval couldn't be saved. Try again, or cancel it." }) : /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "text-muted-foreground", children: nextCharge ? `Next charge from ${formatDate(nextCharge)}` : `No more charges. Ends ${formatDate(subscription.expiresAt)}` })
      ] }),
      isUnsaved && /* @__PURE__ */ (0, import_jsx_runtime27.jsx)(
        Button,
        {
          type: "button",
          onClick: () => save(subscription),
          disabled: !!busy || action.isBusy,
          children: busy === "saving" ? "Saving\u2026" : "Try again"
        }
      ),
      !delegation ? /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "text-muted-foreground", children: "To cancel, remove this permission in your wallet." }) : isSubscriber ? /* @__PURE__ */ (0, import_jsx_runtime27.jsxs)(import_jsx_runtime27.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime27.jsx)(
          Button,
          {
            type: "button",
            variant: "outline",
            onClick: handleCancel,
            disabled: !!busy || action.isBusy,
            children: getActionLabel(action.step, "Cancel subscription")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "text-xs text-muted-foreground", children: "Canceling is a transaction, so it costs a network fee." })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "text-muted-foreground", children: "Connect the wallet you subscribed with to cancel." })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime27.jsxs)(import_jsx_runtime27.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime27.jsx)(
        Button,
        {
          type: "button",
          onClick: handleSubscribe,
          disabled: !account || !price || !!busy,
          children: !account ? "Connect wallet to subscribe" : busy === "signing" ? "Confirm in your wallet\u2026" : busy === "saving" ? "Saving\u2026" : price ? `Subscribe for ${price}` : "Subscribe"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "text-muted-foreground", children: isCanceled ? "Your subscription is canceled. Nothing more can be collected." : "Approve once. No more than this can be collected, and you can cancel anytime." })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("div", { className: "empty:hidden", "aria-live": "polite", children: (error || action.error) && /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("p", { className: "break-words text-red-600", children: error || action.error }) })
  ] });
}

// src/components/SupporterWall.tsx
var React23 = __toESM(require("react"));
var import_react_query6 = require("@tanstack/react-query");
var import_wagmi21 = require("wagmi");

// src/tips.ts
var import_viem23 = require("viem");
var transferEvent = (0, import_viem23.parseAbiItem)(
  "event Transfer(address indexed from, address indexed to, uint256 value)"
);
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

// src/components/SupporterWall.tsx
var import_jsx_runtime28 = require("react/jsx-runtime");
var usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});
function formatTimeAgo(timestamp) {
  const seconds = Math.min(0, timestamp - Date.now() / 1e3);
  const format = new Intl.RelativeTimeFormat(void 0, { numeric: "auto" });
  for (const [unit, size] of [
    ["year", 31536e3],
    ["month", 2592e3],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ]) {
    if (-seconds >= size) return format.format(Math.ceil(seconds / size), unit);
  }
  return format.format(0, "minute");
}
function SupporterWall({
  tips: tipsProp,
  loadTips,
  refreshInterval = 6e4,
  tokenPrices,
  limit = 10,
  title = "Supporters",
  emptyMessage = "No tips yet. Be the first!",
  className
}) {
  const id = React23.useId();
  const chains = (0, import_wagmi21.useChains)();
  const [view, setView] = React23.useState("recent");
  const loaded = (0, import_react_query6.useQuery)({
    queryKey: ["hone-supporter-wall", id],
    queryFn: () => loadTips(),
    enabled: !tipsProp && !!loadTips,
    refetchInterval: refreshInterval
  });
  const tips = tipsProp ?? loaded.data;
  const recent = [...tips ?? []].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
  const top = rankSupporters(tips ?? [], tokenPrices ?? {}).slice(0, limit);
  const isTop = view === "top" && top.length > 0;
  return /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("div", { className: "flex min-h-9 items-center justify-between gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("h3", { className: "font-semibold leading-tight", children: title }),
          top.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("div", { className: "flex gap-1", children: ["recent", "top"].map((option) => /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: option === "top" === isTop ? "secondary" : "ghost",
              "aria-pressed": option === "top" === isTop,
              onClick: () => setView(option),
              children: option === "recent" ? "Recent" : "Top"
            },
            option
          )) })
        ] }),
        !tips ? loaded.isError ? /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("div", { role: "alert", className: "flex items-center justify-between gap-3 text-sm", children: [
          /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("p", { className: "text-red-600", children: "Couldn't load the tips." }),
          /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => loaded.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading tips\u2026" }) : !tips.length ? /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("p", { className: "text-sm text-muted-foreground", children: emptyMessage }) : isTop ? /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("ol", { className: "flex flex-col divide-y text-sm", children: top.map(({ address, totalUsd, tipCount }, index) => /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("li", { className: "flex items-center gap-3 py-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("span", { className: "w-5 shrink-0 text-right tabular-nums text-muted-foreground", children: index + 1 }),
          /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(Name, { address }),
          /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("span", { className: "ml-auto shrink-0 text-right", children: [
            /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("span", { className: "block font-medium", children: usdFormat.format(totalUsd) }),
            /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("span", { className: "block text-xs text-muted-foreground", children: [
              tipCount,
              " ",
              tipCount === 1 ? "tip" : "tips"
            ] })
          ] })
        ] }, address)) }) : /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("ul", { className: "flex flex-col divide-y text-sm", children: recent.map((tip) => {
          const explorer = chains.find(({ id: id2 }) => id2 === tip.chainId)?.blockExplorers?.default.url;
          const time = /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(
            "time",
            {
              dateTime: new Date(tip.timestamp * 1e3).toISOString(),
              title: formatDateTime(tip.timestamp),
              children: formatTimeAgo(tip.timestamp)
            }
          );
          return /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)(
            "li",
            {
              className: "flex items-center gap-3 py-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(Name, { address: tip.from }),
                /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("span", { className: "ml-auto shrink-0 text-right", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("span", { className: "block font-medium", children: [
                    formatAmount(BigInt(tip.amount), tip.decimals, 4),
                    " ",
                    tip.symbol
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("span", { className: "block text-xs text-muted-foreground", children: explorer ? /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(
                    "a",
                    {
                      href: `${explorer}/tx/${tip.hash}`,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "underline underline-offset-2",
                      children: time
                    }
                  ) : time })
                ] })
              ]
            },
            `${tip.chainId}:${tip.hash}:${tip.logIndex ?? ""}`
          );
        }) })
      ]
    }
  );
}
function Name({ address }) {
  return /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(
    AddressBadge,
    {
      address,
      copyable: false,
      showExplorerLink: false,
      className: "min-w-0 border-0 bg-transparent px-0"
    }
  );
}

// src/components/TicketPass.tsx
var React24 = __toESM(require("react"));
init_qr();
var import_wagmi22 = require("wagmi");
var import_viem25 = require("viem");
var import_accounts = require("viem/accounts");

// src/tickets.ts
var import_viem24 = require("viem");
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
    `Ticket: ${(0, import_viem24.getAddress)(contract)} #${tokenId}`,
    `Chain ID: ${chainId}`,
    `Device key: ${(0, import_viem24.getAddress)(deviceKey)}`,
    `Expires: ${new Date(expiresAt * 1e3).toISOString()}`
  ].join("\n");
}
function formatCodeMessage(tokenId, timestamp) {
  return `${version}:${tokenId}:${timestamp}`;
}
function toBase64Url(hex) {
  const bytes = hex.slice(2).match(/../g) ?? [];
  return btoa(
    bytes.map((byte) => String.fromCharCode(parseInt(byte, 16))).join("")
  ).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(text) {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return `0x${[...binary].map((char) => char.charCodeAt(0).toString(16).padStart(2, "0")).join("")}`;
}
async function createTicketCode({
  tokenId,
  owner,
  expiresAt,
  ownerSignature,
  device,
  now = Date.now()
}) {
  const timestamp = Math.floor(now / 1e3);
  const signature = await device.signMessage({
    message: formatCodeMessage(tokenId, timestamp)
  });
  return [
    version,
    tokenId,
    toBase64Url(owner),
    expiresAt,
    timestamp,
    toBase64Url(ownerSignature),
    toBase64Url(signature)
  ].join(".");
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
    owner = (0, import_viem24.getAddress)(fromBase64Url(parts[2]));
    expiresAt = Number(parts[3]);
    timestamp = Number(parts[4]);
    ownerSignature = fromBase64Url(parts[5]);
    deviceKey = await (0, import_viem24.recoverMessageAddress)({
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
      abi: import_viem24.erc721Abi,
      functionName: "ownerOf",
      args: [tokenId]
    });
    if (!(0, import_viem24.isAddressEqual)(currentOwner, owner)) {
      return { isValid: false, reason: "not-owner" };
    }
  } catch (error) {
    if (error instanceof import_viem24.BaseError && error.walk((cause) => cause instanceof import_viem24.ContractFunctionRevertedError)) {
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

// src/components/TicketPass.tsx
var import_jsx_runtime29 = require("react/jsx-runtime");
function TicketPass(props) {
  const { address } = (0, import_wagmi22.useAccount)();
  const currentChainId = (0, import_wagmi22.useChainId)();
  const chainId = props.chainId ?? currentChainId;
  return /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(
    Pass,
    {
      ...props,
      chainId
    },
    [props.event, chainId, props.contract, props.tokenId, address].join()
  );
}
function Pass({
  event,
  contract,
  tokenId,
  chainId,
  expiresAt,
  rotateSeconds = 15,
  description,
  className
}) {
  const { address: account } = (0, import_wagmi22.useAccount)();
  const { signMessageAsync } = (0, import_wagmi22.useSignMessage)();
  const [session, setSession] = React24.useState();
  const [code, setCode] = React24.useState("");
  const [isBusy, setIsBusy] = React24.useState(false);
  const [error, setError] = React24.useState("");
  const owner = (0, import_wagmi22.useReadContract)({
    chainId,
    address: contract,
    abi: import_viem25.erc721Abi,
    functionName: "ownerOf",
    args: [tokenId],
    query: { enabled: !!account }
  });
  const isOwner = !!account && !!owner.data && (0, import_viem25.isAddressEqual)(owner.data, account);
  React24.useEffect(() => {
    if (!session) return;
    let isCurrent = true;
    const update = async () => {
      if (Date.now() / 1e3 >= session.expiresAt) {
        setSession(void 0);
        setCode("");
        return;
      }
      const next = await createTicketCode({ tokenId, ...session });
      if (isCurrent) setCode(next);
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void update();
    };
    void update();
    const timer = setInterval(update, rotateSeconds * 1e3);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      isCurrent = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [session, tokenId, rotateSeconds]);
  const handleShow = async () => {
    if (!account || isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      const device = (0, import_accounts.privateKeyToAccount)((0, import_accounts.generatePrivateKey)());
      const expiry = Math.floor(expiresAt ?? Date.now() / 1e3 + 12 * 3600);
      const ownerSignature = await signMessageAsync({
        account,
        message: formatTicketMessage({
          event,
          contract,
          chainId,
          tokenId,
          deviceKey: device.address,
          expiresAt: expiry
        })
      });
      setSession({ owner: account, expiresAt: expiry, ownerSignature, device });
    } catch (error2) {
      setError(getWalletErrorMessage(error2));
    } finally {
      setIsBusy(false);
    }
  };
  const hasExpired = !!expiresAt && Date.now() / 1e3 >= expiresAt;
  return /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-xs flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("h3", { className: "break-words font-semibold leading-tight", children: event }),
          description && /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("div", { className: "text-sm text-muted-foreground", children: description }),
          /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("p", { className: "truncate text-sm text-muted-foreground", children: [
            "Ticket #",
            tokenId.toString()
          ] })
        ] }),
        !account ? /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { className: "text-sm text-muted-foreground", children: "Connect your wallet to show your ticket." }) : hasExpired ? /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { className: "text-sm text-muted-foreground", children: "This ticket has expired." }) : session && code ? /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(import_jsx_runtime29.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(QRCode, { value: code, label: `Ticket code for ${event}` }),
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { className: "text-sm text-muted-foreground", children: "This code keeps changing, so a screenshot won't work for long. Keep this page open until you're inside." }),
          /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("p", { className: "text-xs text-muted-foreground", children: [
            "Works until ",
            formatDateTime(session.expiresAt)
          ] })
        ] }) : isOwner ? /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(Button, { type: "button", onClick: handleShow, disabled: isBusy, children: isBusy ? "Confirm in your wallet\u2026" : "Show my ticket" }) : owner.data ? /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { className: "text-sm text-red-600", children: "This ticket isn't in your connected wallet." }) : owner.isError ? /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "flex flex-col items-start gap-2 text-sm", children: [
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { className: "text-red-600", children: "Couldn't find this ticket." }),
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => owner.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Finding your ticket\u2026" }),
        /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { className: "break-words text-red-600", children: error }) })
      ]
    }
  );
}
function QRCode({ value, label }) {
  const rows = React24.useMemo(() => {
    try {
      return qr_default(value, "raw", { ecc: "medium", border: 4 });
    } catch {
      return void 0;
    }
  }, [value]);
  if (!rows) {
    return /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("p", { role: "alert", className: "text-sm text-red-600", children: "This wallet's signature is too long for a QR code. Move the ticket to another wallet to use it." });
  }
  const path = rows.flatMap(
    (row, y) => row.map((isDark, x) => isDark ? `M${x} ${y}h1v1h-1z` : "")
  ).join("");
  return /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(
    "svg",
    {
      viewBox: `0 0 ${rows.length} ${rows.length}`,
      role: "img",
      "aria-label": label,
      shapeRendering: "crispEdges",
      className: "w-full rounded-md bg-white",
      children: /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("path", { d: path, fill: "#000" })
    }
  );
}

// src/components/TicketScanner.tsx
var React25 = __toESM(require("react"));
var import_lucide_react10 = require("lucide-react");
var import_wagmi23 = require("wagmi");
var import_jsx_runtime30 = require("react/jsx-runtime");
var rejectionMessages = {
  unreadable: "This isn't a ticket code.",
  outdated: "This code is out of date. It may be a screenshot, or the phone's clock may be wrong.",
  expired: "This ticket has expired.",
  "invalid-signature": "This ticket is for another event, or the code is fake.",
  "not-owner": "This ticket now belongs to someone else."
};
var storageKey2 = "hone:used-tickets";
function checkInLocally(ticket) {
  const stored = JSON.parse(localStorage.getItem(storageKey2) ?? "[]");
  const used = Array.isArray(stored) ? stored : [];
  if (used.includes(ticket.key)) return false;
  localStorage.setItem(storageKey2, JSON.stringify([...used, ticket.key]));
  return true;
}
function getCameraErrorMessage(error) {
  const name = error?.name;
  if (name === "NotAllowedError") {
    return "Allow camera access in your browser settings to scan tickets.";
  }
  if (name === "NotFoundError") return "No camera was found on this device.";
  return "Couldn't start the camera. It may be in use by another app.";
}
function TicketScanner({
  event,
  contract,
  chainId: chainIdProp,
  checkIn = checkInLocally,
  toleranceSeconds,
  onAdmitted,
  className
}) {
  const currentChainId = (0, import_wagmi23.useChainId)();
  const chainId = chainIdProp ?? currentChainId;
  const client = (0, import_wagmi23.usePublicClient)({ chainId });
  const videoRef = React25.useRef(null);
  const isPaused = React25.useRef(false);
  const [isCameraOn, setIsCameraOn] = React25.useState(false);
  const [cameraError, setCameraError] = React25.useState("");
  const [typedCode, setTypedCode] = React25.useState("");
  const [result, setResult] = React25.useState();
  const handleCode = async (code) => {
    if (isPaused.current) return;
    isPaused.current = true;
    setResult({ type: "checking" });
    try {
      const check = await verifyTicket(client, code, {
        event,
        contract,
        chainId,
        toleranceSeconds
      });
      if (!check.isValid) {
        setResult({ type: "denied", message: rejectionMessages[check.reason] });
        return;
      }
      if (await checkIn(check.ticket) !== true) {
        setResult({ type: "denied", message: "This ticket was already used." });
        return;
      }
      setResult({ type: "admitted", ticket: check.ticket });
      onAdmitted?.(check.ticket);
    } catch {
      setResult({
        type: "error",
        message: "Couldn't check this ticket. Check your connection and scan again."
      });
    }
  };
  const handleCodeRef = React25.useRef(handleCode);
  handleCodeRef.current = handleCode;
  const handleNext = () => {
    isPaused.current = false;
    setResult(void 0);
  };
  React25.useEffect(() => {
    const video = videoRef.current;
    if (!isCameraOn || !video) return;
    let isStopped = false;
    let stop = () => {
    };
    (async () => {
      const { QRCanvas: QRCanvas2, frameLoop: frameLoop2, rearCamera: rearCamera2 } = await Promise.resolve().then(() => (init_dom(), dom_exports));
      if (isStopped) return;
      const camera = await rearCamera2(video);
      if (isStopped) return camera.stop();
      const canvas = new QRCanvas2();
      let isReading = false;
      const cancel = frameLoop2(async () => {
        if (isReading || isPaused.current) return;
        isReading = true;
        try {
          const decoded = await camera.readFrame(canvas);
          if (!isStopped && typeof decoded === "string") {
            void handleCodeRef.current(decoded);
          }
        } catch {
        } finally {
          isReading = false;
        }
      });
      stop = () => {
        cancel();
        camera.stop();
      };
    })().catch((error) => {
      if (isStopped) return;
      setCameraError(getCameraErrorMessage(error));
      setIsCameraOn(false);
    });
    return () => {
      isStopped = true;
      stop();
    };
  }, [isCameraOn]);
  const isDone = !!result && result.type !== "checking";
  return /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex items-center justify-between gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("h3", { className: "min-w-0 break-words font-semibold leading-tight", children: event }),
          /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: isCameraOn ? "outline" : "default",
              onClick: () => {
                setCameraError("");
                setIsCameraOn(!isCameraOn);
              },
              children: isCameraOn ? "Stop camera" : "Start camera"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
          "video",
          {
            ref: videoRef,
            muted: true,
            playsInline: true,
            "aria-label": "Camera",
            className: cn(
              "aspect-square w-full rounded-md bg-black object-cover",
              !isCameraOn && "hidden"
            )
          }
        ),
        cameraError && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("p", { role: "alert", className: "text-sm text-red-600", children: cameraError }),
        /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { "aria-live": "assertive", className: "empty:hidden", children: [
          result?.type === "checking" && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("p", { className: "text-sm text-muted-foreground", children: "Checking\u2026" }),
          result?.type === "admitted" && /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)(
            ResultCard,
            {
              icon: import_lucide_react10.Check,
              title: "Admit",
              className: "bg-emerald-700 text-white",
              children: [
                "Ticket #",
                result.ticket.tokenId.toString(),
                " \xB7",
                " ",
                shortenAddress2(result.ticket.owner)
              ]
            }
          ),
          result?.type === "denied" && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
            ResultCard,
            {
              icon: import_lucide_react10.X,
              title: "Don't admit",
              className: "bg-red-700 text-white",
              children: result.message
            }
          ),
          result?.type === "error" && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
            ResultCard,
            {
              icon: import_lucide_react10.TriangleAlert,
              title: "Not checked",
              className: "border border-amber-500/60 bg-amber-500/10",
              children: result.message
            }
          )
        ] }),
        isDone ? /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(Button, { type: "button", autoFocus: true, onClick: handleNext, children: "Scan next" }) : /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)(
          "form",
          {
            className: "flex gap-2",
            onSubmit: (submitEvent) => {
              submitEvent.preventDefault();
              if (!typedCode.trim()) return;
              setTypedCode("");
              void handleCode(typedCode);
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
                Input,
                {
                  "aria-label": "Ticket code",
                  placeholder: "Or enter a code",
                  autoComplete: "off",
                  spellCheck: false,
                  value: typedCode,
                  disabled: !!result,
                  onChange: (changeEvent) => setTypedCode(changeEvent.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(Button, { type: "submit", variant: "outline", disabled: !!result, children: "Check" })
            ]
          }
        )
      ]
    }
  );
}
function ResultCard({
  icon: Icon2,
  title,
  className,
  children
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: cn("flex items-center gap-3 rounded-md p-4", className), children: [
    /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(Icon2, { className: "h-8 w-8 shrink-0", "aria-hidden": true }),
    /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "min-w-0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("p", { className: "text-lg font-semibold leading-tight", children: title }),
      /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("p", { className: "break-words text-sm", children })
    ] })
  ] });
}

// src/components/TxPreview.tsx
var React26 = __toESM(require("react"));
var import_react_query7 = require("@tanstack/react-query");
var import_lucide_react11 = require("lucide-react");
var import_wagmi24 = require("wagmi");
var import_viem26 = require("viem");
var import_jsx_runtime31 = require("react/jsx-runtime");
var erc20Events = (0, import_viem26.parseAbi)([
  "event Approval(address indexed owner, address indexed spender, uint256 value)"
]);
var erc721Events = (0, import_viem26.parseAbi)([
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event Approval(address indexed owner, address indexed spender, uint256 indexed tokenId)",
  "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)"
]);
var erc1155Events = (0, import_viem26.parseAbi)([
  "event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)",
  "event TransferBatch(address indexed operator, address indexed from, address indexed to, uint256[] ids, uint256[] values)"
]);
var unlimitedThreshold2 = import_viem26.maxUint256 / 2n;
var ethAddress = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
function getFailureReason({ data, error }, abi) {
  if (data && data !== "0x") {
    try {
      const { errorName, args } = (0, import_viem26.decodeErrorResult)({ abi: abi ?? [], data });
      if (errorName === "Error") return String(args?.[0]);
      if (errorName !== "Panic") return errorName;
    } catch {
    }
  }
  const message = error?.details;
  return message || "The contract rejected it without giving a reason.";
}
function readLogs(logs, account) {
  const isAccount = (address) => (0, import_viem26.isAddressEqual)(address, account);
  const nfts = [];
  const approvals = [];
  for (const { address, args } of (0, import_viem26.parseEventLogs)({
    abi: erc721Events,
    eventName: "Transfer",
    logs
  })) {
    const amount = (isAccount(args.to) ? 1n : 0n) - (isAccount(args.from) ? 1n : 0n);
    nfts.push({ token: address, tokenId: args.tokenId, amount });
  }
  for (const { address, args } of (0, import_viem26.parseEventLogs)({
    abi: erc1155Events,
    logs
  })) {
    const direction = (isAccount(args.to) ? 1n : 0n) - (isAccount(args.from) ? 1n : 0n);
    const entries = "ids" in args ? args.ids.map((id, index) => [id, args.values[index]]) : [[args.id, args.value]];
    for (const [tokenId, value] of entries) {
      nfts.push({ token: address, tokenId, amount: direction * value });
    }
  }
  for (const { address, args } of (0, import_viem26.parseEventLogs)({ abi: erc20Events, logs })) {
    if (!isAccount(args.owner)) continue;
    approvals.push({
      type: "erc20",
      token: address,
      spender: args.spender,
      amount: args.value,
      isUnlimited: args.value >= unlimitedThreshold2,
      isRevoked: args.value === 0n
    });
  }
  for (const log of (0, import_viem26.parseEventLogs)({ abi: erc721Events, logs })) {
    if (log.eventName === "Transfer" || !isAccount(log.args.owner)) continue;
    if (log.eventName === "Approval") {
      approvals.push({
        type: "nft",
        token: log.address,
        spender: log.args.spender,
        tokenId: log.args.tokenId,
        isUnlimited: false,
        isRevoked: log.args.spender === import_viem26.zeroAddress
      });
    } else {
      approvals.push({
        type: "collection",
        token: log.address,
        spender: log.args.operator,
        isUnlimited: log.args.approved,
        isRevoked: !log.args.approved
      });
    }
  }
  const netNfts = /* @__PURE__ */ new Map();
  for (const nft of nfts) {
    const key = `${nft.token}:${nft.tokenId}`;
    const amount = (netNfts.get(key)?.amount ?? 0n) + nft.amount;
    netNfts.set(key, { ...nft, amount });
  }
  const finalApprovals = /* @__PURE__ */ new Map();
  for (const approval of approvals) {
    const { type, token, tokenId, spender } = approval;
    finalApprovals.set(
      type === "nft" ? `${token}:${tokenId}` : `${token}:${type}:${spender}`,
      approval
    );
  }
  return {
    nfts: [...netNfts.values()].filter(({ amount }) => amount !== 0n),
    // Every NFT contract seen, including ones with no net change.
    nftContracts: new Set(nfts.map(({ token }) => token.toLowerCase())),
    approvals: [...finalApprovals.values()]
  };
}
async function simulate(client, account, calls, native, abi) {
  if (!client.simulateCalls) {
    throw new Error("Transaction previews need viem 2.23 or later.");
  }
  let simulation;
  try {
    simulation = await client.simulateCalls({
      account,
      calls,
      traceAssetChanges: true
    });
  } catch (error) {
    if (/insufficient (funds|balance)/i.test(String(error))) {
      return {
        willSucceed: false,
        error: `Not enough ${native.symbol} to send this.`,
        changes: [],
        approvals: []
      };
    }
    throw error;
  }
  const results = simulation.results;
  const failure = results.find(({ status }) => status === "failure");
  if (failure) {
    return {
      willSucceed: false,
      error: getFailureReason(failure, abi),
      changes: [],
      approvals: []
    };
  }
  const { nfts, nftContracts, approvals } = readLogs(
    results.flatMap(({ logs }) => logs ?? []),
    account
  );
  const tokens = new Map(
    simulation.assetChanges.map(({ token }) => [
      token.address.toLowerCase(),
      token
    ])
  );
  const getToken = async (address) => {
    const known = tokens.get(address.toLowerCase());
    if (known) return known;
    const [symbol, decimals] = await Promise.all([
      client.readContract({ address, abi: import_viem26.erc20Abi, functionName: "symbol" }).catch(() => void 0),
      client.readContract({ address, abi: import_viem26.erc20Abi, functionName: "decimals" }).catch(() => void 0)
    ]);
    return { address, symbol, decimals };
  };
  const changes = [];
  for (const { token, value } of simulation.assetChanges) {
    if (value.diff === 0n) continue;
    if (token.address.toLowerCase() === ethAddress) {
      changes.push({ type: "native", ...native, amount: value.diff });
    } else if (!nftContracts.has(token.address.toLowerCase())) {
      changes.push({
        type: "erc20",
        token: token.address,
        symbol: token.symbol ?? shortenAddress2(token.address),
        decimals: token.decimals ?? 0,
        amount: value.diff
      });
    }
  }
  for (const { token, tokenId, amount } of nfts) {
    const { symbol } = await getToken(token);
    changes.push({
      type: "nft",
      token,
      symbol: symbol || shortenAddress2(token),
      decimals: 0,
      amount,
      tokenId
    });
  }
  return {
    willSucceed: true,
    changes: changes.sort((a, b) => Number(a.amount > 0n) - Number(b.amount > 0n)),
    approvals: await Promise.all(
      approvals.map(async (approval) => {
        const { symbol, decimals } = await getToken(approval.token);
        return {
          ...approval,
          symbol: symbol || shortenAddress2(approval.token),
          ...approval.type === "erc20" && { decimals: decimals ?? 0 }
        };
      })
    )
  };
}
function describeApproval(approval) {
  const { type, symbol, amount, decimals, tokenId, isUnlimited, isRevoked } = approval;
  const spender = shortenAddress2(approval.spender);
  if (isRevoked) {
    return type === "nft" ? `Removes the approval on ${symbol} #${tokenId}` : `Stops ${spender} from using your ${symbol}`;
  }
  if (type === "collection") return `Lets ${spender} move all your ${symbol} NFTs`;
  if (type === "nft") return `Lets ${spender} move ${symbol} #${tokenId}`;
  return isUnlimited ? `Lets ${spender} spend all your ${symbol}, with no limit` : `Lets ${spender} spend up to ${formatAmount(amount, decimals)} ${symbol}`;
}
function TxPreview({
  to,
  data,
  value,
  calls: callsProp,
  chainId: chainIdProp,
  account: accountProp,
  abi,
  enabled = true,
  refreshInterval = 3e4,
  onResult,
  label = "What this transaction does",
  className
}) {
  const { address: connectedAccount } = (0, import_wagmi24.useAccount)();
  const currentChainId = (0, import_wagmi24.useChainId)();
  const chains = (0, import_wagmi24.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const account = accountProp ?? connectedAccount;
  const client = (0, import_wagmi24.usePublicClient)({ chainId });
  const native = chains.find(({ id }) => id === chainId)?.nativeCurrency ?? {
    symbol: "ETH",
    decimals: 18
  };
  const calls = callsProp ?? (to ? [{ to, data, value }] : []);
  const hasRequest = enabled && calls.length > 0;
  const preview = (0, import_react_query7.useQuery)({
    queryKey: [
      "hone-tx-preview",
      chainId,
      account,
      // Query keys can't hold a bigint.
      calls.map((call) => [call.to, call.data, call.value?.toString()])
    ],
    queryFn: () => simulate(
      client,
      account,
      calls,
      { symbol: native.symbol, decimals: native.decimals },
      abi
    ),
    enabled: hasRequest && !!account && !!client,
    refetchInterval: refreshInterval,
    retry: false
  });
  const result = hasRequest && !preview.isError ? preview.data : void 0;
  const onResultRef = React26.useRef(onResult);
  onResultRef.current = onResult;
  React26.useEffect(() => {
    onResultRef.current?.(result);
  }, [result]);
  if (!hasRequest) return null;
  const isUnchanged = result?.willSucceed && !result.changes.length && !result.approvals.length;
  return /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)(
    "div",
    {
      role: result && !result.willSucceed ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-2 rounded-lg border bg-card px-3.5 py-3 text-sm text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { className: "text-muted-foreground", children: label }),
        !account && /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { className: "text-muted-foreground", children: "Connect your wallet to see a preview." }),
        account && preview.isLoading && /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("p", { className: "flex items-center gap-2 text-muted-foreground", children: [
          /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(import_lucide_react11.Loader2, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          "Simulating\u2026"
        ] }),
        preview.isError && /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(
            import_lucide_react11.AlertTriangle,
            {
              className: "mt-0.5 h-4 w-4 shrink-0 text-amber-600",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("div", { className: "min-w-0", children: [
            /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { children: "Couldn't preview this transaction. Check the details in your wallet before you confirm." }),
            /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { className: "break-words text-xs text-muted-foreground", children: getWalletErrorMessage(preview.error) })
          ] })
        ] }),
        result && !result.willSucceed && /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(import_lucide_react11.XCircle, { className: "mt-0.5 h-4 w-4 shrink-0 text-red-600", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("div", { className: "min-w-0", children: [
            /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { className: "font-medium", children: "This transaction would fail" }),
            /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { className: "break-words text-red-600", children: result.error })
          ] })
        ] }),
        result && result.changes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("ul", { className: "flex flex-col gap-1.5", children: result.changes.map((change) => {
          const isIncoming = change.amount > 0n;
          const amount = isIncoming ? change.amount : -change.amount;
          const Icon2 = isIncoming ? import_lucide_react11.ArrowDownLeft : import_lucide_react11.ArrowUpRight;
          return /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)(
            "li",
            {
              className: "flex items-center justify-between gap-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("span", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(
                    Icon2,
                    {
                      className: cn(
                        "h-4 w-4 shrink-0",
                        isIncoming ? "text-emerald-600" : "text-red-600"
                      ),
                      "aria-hidden": true
                    }
                  ),
                  isIncoming ? "You get" : "You send"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)("span", { className: "min-w-0 break-words text-right font-medium", children: [
                  isIncoming ? "+" : "\u2212",
                  formatAmount(amount, change.decimals),
                  " ",
                  change.symbol,
                  change.tokenId !== void 0 && ` #${change.tokenId}`
                ] })
              ]
            },
            `${change.token ?? "native"}:${change.tokenId ?? ""}`
          );
        }) }),
        result && result.approvals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("ul", { className: "flex flex-col gap-1.5", children: result.approvals.map((approval) => {
          const Icon2 = approval.isRevoked ? import_lucide_react11.ShieldCheck : import_lucide_react11.ShieldAlert;
          return /* @__PURE__ */ (0, import_jsx_runtime31.jsxs)(
            "li",
            {
              className: "flex items-start gap-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(
                  Icon2,
                  {
                    className: cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      approval.isRevoked ? "text-emerald-600" : approval.isUnlimited ? "text-red-600" : "text-amber-600"
                    ),
                    "aria-hidden": true
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("span", { className: "min-w-0 break-words", title: approval.spender, children: describeApproval(approval) })
              ]
            },
            `${approval.token}:${approval.type}:${approval.spender}:${approval.tokenId ?? ""}`
          );
        }) }),
        isUnchanged && /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { children: "Your balances and approvals stay the same." }),
        result?.willSucceed && /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("p", { className: "text-xs text-muted-foreground", children: "Simulated on the latest block, without the network fee. The outcome can change before it's confirmed." })
      ]
    }
  );
}

// src/components/VaultCard.tsx
var React27 = __toESM(require("react"));
var import_wagmi25 = require("wagmi");
var import_viem27 = require("viem");
var import_jsx_runtime32 = require("react/jsx-runtime");
function VaultCard({
  vault,
  chainId: chainIdProp,
  title,
  description,
  onSuccess,
  className
}) {
  const inputId = React27.useId();
  const [mode, setMode] = React27.useState("deposit");
  const [amount, setAmount] = React27.useState("");
  const [isWithdrawingAll, setIsWithdrawingAll] = React27.useState(false);
  const [deposit, setDeposit] = React27.useState();
  const { address: account } = (0, import_wagmi25.useAccount)();
  const currentChainId = (0, import_wagmi25.useChainId)();
  const chains = (0, import_wagmi25.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const chain = chains.find(({ id }) => id === chainId);
  const refreshReads = useRefreshReads();
  const withdrawal = useContractAction(chainId);
  const contract = { chainId, address: vault, abi: import_viem27.erc4626Abi };
  const details = (0, import_wagmi25.useReadContracts)({
    contracts: [
      { ...contract, functionName: "asset" },
      { ...contract, functionName: "name" },
      { ...contract, functionName: "symbol" },
      { ...contract, functionName: "decimals" },
      { ...contract, functionName: "totalAssets" }
    ],
    allowFailure: false
  });
  const [asset, name, shareSymbol, shareDecimals, totalAssets] = details.data ?? [];
  const assetContract = { chainId, address: asset, abi: import_viem27.erc20Abi };
  const assetDetails = (0, import_wagmi25.useReadContracts)({
    contracts: [
      { ...assetContract, functionName: "name" },
      { ...assetContract, functionName: "symbol" },
      { ...assetContract, functionName: "decimals" },
      // Shares and assets often have different decimals, so the price is only
      // right when it's asked for one whole share.
      {
        ...contract,
        functionName: "convertToAssets",
        args: [10n ** BigInt(shareDecimals ?? 0)]
      }
    ],
    allowFailure: false,
    query: { enabled: !!details.data }
  });
  const [assetName, assetSymbol = "", assetDecimals = 0, sharePrice] = assetDetails.data ?? [];
  const position = (0, import_wagmi25.useReadContracts)({
    contracts: [
      { ...contract, functionName: "balanceOf", args: [account] },
      { ...contract, functionName: "maxDeposit", args: [account] },
      { ...contract, functionName: "maxWithdraw", args: [account] }
    ],
    query: { enabled: !!account }
  });
  const shares = position.data?.[0].result;
  const maxDeposit = position.data?.[1].result;
  const maxWithdraw = position.data?.[2].result;
  const positionValue = (0, import_wagmi25.useReadContracts)({
    contracts: [
      { ...contract, functionName: "convertToAssets", args: [shares ?? 0n] }
    ],
    query: { enabled: !!shares }
  }).data?.[0].result;
  const depositedAssets = shares === 0n ? 0n : positionValue;
  const value = asset && parseAmount(amount, assetDecimals);
  const preview = (0, import_wagmi25.useReadContracts)({
    contracts: [
      { ...contract, functionName: "previewDeposit", args: [value ?? 0n] }
    ],
    query: { enabled: mode === "deposit" && !!value }
  }).data?.[0].result;
  const request = isWithdrawingAll ? {
    ...contract,
    functionName: "redeem",
    args: [shares ?? 0n, account, account]
  } : {
    ...contract,
    functionName: "withdraw",
    args: [value ?? 0n, account, account]
  };
  const canSimulate = mode === "withdraw" && !!account && !!shares && !!value;
  const simulation = (0, import_wagmi25.useSimulateContract)({
    ...request,
    account,
    query: { enabled: canSimulate, retry: false }
  });
  const format = (assets) => assets === void 0 ? "\u2026" : `${formatAmount(assets, assetDecimals)} ${assetSymbol}`;
  const switchMode = (next) => {
    setMode(next);
    setAmount("");
    setIsWithdrawingAll(false);
  };
  const handleWithdraw = async () => {
    const hash = await withdrawal.run(request);
    if (!hash) return;
    setAmount("");
    setIsWithdrawingAll(false);
    await refreshReads();
    onSuccess?.({ type: "withdraw", hash });
  };
  const error = details.error ?? assetDetails.error;
  const isReady = !!details.data && !!assetDetails.data;
  const isOverDepositLimit = !!value && maxDeposit !== void 0 && maxDeposit > 0n && value > maxDeposit;
  return /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("div", { className: "space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("h3", { className: "font-semibold leading-tight", children: title ?? name ?? "Vault" }),
          description && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("div", { className: "text-sm text-muted-foreground", children: description })
        ] }),
        !chain ? /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { className: "text-sm text-muted-foreground", children: "This vault is on a chain that isn't configured." }) : error ? /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("p", { role: "alert", className: "break-words text-sm text-red-600", children: [
          "Couldn't load this vault on ",
          chain.name,
          ". Is it an ERC-4626 vault?"
        ] }) : !isReady ? /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading vault\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)(import_jsx_runtime32.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("dl", { className: "flex flex-col gap-1.5 text-sm", children: [
            account && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(Row, { label: "Your deposit", value: format(depositedAssets), isStrong: true }),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
              Row,
              {
                label: `1 ${shareSymbol}`,
                value: sharePrice === void 0 ? "\u2026" : `${Number(
                  (0, import_viem27.formatUnits)(sharePrice, assetDecimals)
                ).toLocaleString("en-US", {
                  maximumSignificantDigits: 5
                })} ${assetSymbol}`
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(Row, { label: "Total in vault", value: format(totalAssets) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("div", { className: "grid grid-cols-2 gap-2", children: ["deposit", "withdraw"].map((option) => /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: mode === option ? "outline" : "secondary",
              "aria-pressed": mode === option,
              disabled: withdrawal.isBusy,
              onClick: () => switchMode(option),
              className: cn("border", mode === option && "border-primary"),
              children: option === "deposit" ? "Deposit" : "Withdraw"
            },
            option
          )) }),
          mode === "deposit" ? /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)(import_jsx_runtime32.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
              TokenAmountInput,
              {
                value: amount,
                onValueChange: setAmount,
                chainId,
                currencies: [
                  {
                    name: assetName,
                    symbol: assetSymbol,
                    decimals: assetDecimals,
                    addresses: { [chainId]: asset }
                  }
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("div", { className: "flex flex-col gap-1 text-sm text-muted-foreground empty:hidden", children: [
              preview !== void 0 && !!value && /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("p", { children: [
                "You get about ",
                formatAmount(preview, shareDecimals),
                " ",
                shareSymbol
              ] }),
              maxDeposit === 0n && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { children: "This vault says it isn't accepting deposits right now. A deposit may fail." }),
              isOverDepositLimit && /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("p", { className: "text-red-600", children: [
                "You can deposit at most ",
                format(maxDeposit),
                " right now."
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
              ApproveAndCallButton,
              {
                token: asset,
                spender: vault,
                amount: value ?? 0n,
                chainId,
                disabled: !value || isOverDepositLimit,
                approveLabel: `Approve ${assetSymbol}`,
                call: {
                  address: vault,
                  abi: import_viem27.erc4626Abi,
                  functionName: "deposit",
                  args: [value ?? 0n, account]
                },
                onSuccess: (hash) => {
                  setDeposit(hash);
                  setAmount("");
                },
                children: "Deposit"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
              TxStatus,
              {
                hash: deposit,
                chainId,
                pendingMessage: "Depositing\u2026",
                confirmedMessage: "Deposit confirmed",
                revertedMessage: "The deposit failed",
                onConfirmed: () => {
                  void refreshReads();
                  onSuccess?.({ type: "deposit", hash: deposit });
                }
              }
            )
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)(import_jsx_runtime32.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("div", { className: "flex flex-col gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("label", { htmlFor: inputId, className: "text-sm font-medium", children: [
                "Amount in ",
                assetSymbol
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
                  Input,
                  {
                    id: inputId,
                    placeholder: "Enter amount",
                    inputMode: "decimal",
                    autoComplete: "off",
                    value: amount,
                    disabled: withdrawal.isBusy,
                    onChange: (event) => {
                      setAmount(event.target.value);
                      setIsWithdrawingAll(false);
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
                  Button,
                  {
                    type: "button",
                    variant: "outline",
                    disabled: !depositedAssets || withdrawal.isBusy,
                    onClick: () => {
                      setAmount((0, import_viem27.formatUnits)(depositedAssets, assetDecimals));
                      setIsWithdrawingAll(true);
                    },
                    children: "All"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)(
              "div",
              {
                className: "flex flex-col gap-1 text-sm empty:hidden",
                "aria-live": "polite",
                children: [
                  !account && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { className: "text-muted-foreground", children: "Connect your wallet to withdraw." }),
                  shares === 0n && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { className: "text-muted-foreground", children: "You have nothing in this vault." }),
                  !!amount && !value && /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("p", { className: "text-red-600", children: [
                    "Enter an amount above 0 with at most ",
                    assetDecimals,
                    " decimal places."
                  ] }),
                  canSimulate && simulation.isError && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { className: "break-words text-red-600", children: !isWithdrawingAll && depositedAssets !== void 0 && value > depositedAssets ? `That's more than your deposit of ${format(depositedAssets)}.` : maxWithdraw !== void 0 && maxWithdraw < value ? `The vault only has ${format(maxWithdraw)} available for you to withdraw right now.` : getWalletErrorMessage(simulation.error) }),
                  withdrawal.error && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { className: "break-words text-red-600", children: withdrawal.error }),
                  withdrawal.hash && !withdrawal.isBusy && !withdrawal.error && /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("p", { children: "Withdrawal confirmed." })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime32.jsx)(
              Button,
              {
                type: "button",
                onClick: handleWithdraw,
                disabled: !simulation.isSuccess || !canSimulate || withdrawal.isBusy,
                children: getActionLabel(withdrawal.step, "Withdraw")
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function Row({
  label,
  value,
  isStrong
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime32.jsxs)("div", { className: "flex items-baseline justify-between gap-3", children: [
    /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("dt", { className: "text-muted-foreground", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime32.jsx)("dd", { className: cn("min-w-0 break-words text-right", isStrong && "font-semibold"), children: value })
  ] });
}

// src/components/VestingSchedule.tsx
var React28 = __toESM(require("react"));
var import_wagmi26 = require("wagmi");
var import_viem28 = require("viem");
var import_jsx_runtime33 = require("react/jsx-runtime");
var walletAbi = (0, import_viem28.parseAbi)([
  "function start() view returns (uint256)",
  "function end() view returns (uint256)",
  "function owner() view returns (address)",
  "function cliff() view returns (uint256)"
]);
var nativeAbi = (0, import_viem28.parseAbi)([
  "function released() view returns (uint256)",
  "function releasable() view returns (uint256)",
  "function vestedAmount(uint64 timestamp) view returns (uint256)",
  "function release()"
]);
var tokenAbi = (0, import_viem28.parseAbi)([
  "function released(address token) view returns (uint256)",
  "function releasable(address token) view returns (uint256)",
  "function vestedAmount(address token, uint64 timestamp) view returns (uint256)",
  "function release(address token)"
]);
var sampleCount = 24;
function VestingSchedule({
  vestingWallet,
  token,
  chainId: chainIdProp,
  title = "Vesting schedule",
  onReleased,
  className
}) {
  const { address: account } = (0, import_wagmi26.useAccount)();
  const currentChainId = (0, import_wagmi26.useChainId)();
  const chains = (0, import_wagmi26.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const native = chains.find(({ id }) => id === chainId)?.nativeCurrency;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const [now, setNow] = React28.useState(() => Math.floor(Date.now() / 1e3));
  const base = { chainId, address: vestingWallet };
  const wallet = (0, import_wagmi26.useReadContracts)({
    contracts: [
      { ...base, abi: walletAbi, functionName: "start" },
      { ...base, abi: walletAbi, functionName: "end" },
      { ...base, abi: walletAbi, functionName: "owner" },
      // Only wallets with the cliff extension have this.
      { ...base, abi: walletAbi, functionName: "cliff" }
    ]
  });
  const start = toNumber(wallet.data?.[0].result);
  const end = toNumber(wallet.data?.[1].result);
  const owner = wallet.data?.[2].result;
  const cliff = toNumber(wallet.data?.[3].result);
  const amounts = (0, import_wagmi26.useReadContracts)({
    contracts: token ? [
      { ...base, abi: tokenAbi, functionName: "released", args: [token] },
      { ...base, abi: tokenAbi, functionName: "releasable", args: [token] }
    ] : [
      { ...base, abi: nativeAbi, functionName: "released" },
      { ...base, abi: nativeAbi, functionName: "releasable" }
    ]
  });
  const released = amounts.data?.[0].result;
  const releasable = amounts.data?.[1].result;
  const nativeBalance = (0, import_wagmi26.useBalance)({
    address: vestingWallet,
    chainId,
    query: { enabled: !token }
  });
  const tokenReads = (0, import_wagmi26.useReadContracts)({
    contracts: [
      {
        chainId,
        address: token,
        abi: import_viem28.erc20Abi,
        functionName: "balanceOf",
        args: [vestingWallet]
      },
      { chainId, address: token, abi: import_viem28.erc20Abi, functionName: "symbol" },
      { chainId, address: token, abi: import_viem28.erc20Abi, functionName: "decimals" }
    ],
    query: { enabled: !!token }
  });
  const balance = token ? tokenReads.data?.[0].result : nativeBalance.data?.value;
  const symbol = (token ? tokenReads.data?.[1].result : native?.symbol) ?? "";
  const decimals = (token ? tokenReads.data?.[2].result : native?.decimals) ?? 18;
  const times = React28.useMemo(() => {
    if (start === void 0 || end === void 0 || end <= start) return [];
    const samples = Array.from(
      { length: sampleCount + 1 },
      (_, i) => Math.round(start + (end - start) * i / sampleCount)
    );
    if (cliff && cliff > start && cliff <= end) samples.push(cliff - 1, cliff);
    return [...new Set(samples)].sort((a, b) => a - b);
  }, [start, end, cliff]);
  const curve = (0, import_wagmi26.useReadContracts)({
    contracts: times.map(
      (time) => token ? {
        ...base,
        abi: tokenAbi,
        functionName: "vestedAmount",
        args: [token, BigInt(time)]
      } : {
        ...base,
        abi: nativeAbi,
        functionName: "vestedAmount",
        args: [BigInt(time)]
      }
    ),
    query: { enabled: times.length > 0 }
  });
  const curveResults = curve.data ?? [];
  const points = times.flatMap((time, index) => {
    const amount = curveResults[index]?.result;
    return amount === void 0 ? [] : [{ time, amount }];
  });
  const refetchAmounts = amounts.refetch;
  React28.useEffect(() => {
    const timer = setInterval(() => {
      setNow(Math.floor(Date.now() / 1e3));
      void refetchAmounts();
    }, 3e4);
    return () => clearInterval(timer);
  }, [refetchAmounts]);
  const isReady = start !== void 0 && end !== void 0 && released !== void 0 && releasable !== void 0 && balance !== void 0;
  const isFailed = !isReady && (wallet.isError || amounts.isError || wallet.data?.[0].status === "failure" || amounts.data?.[0].status === "failure" || tokenReads.data?.[0].status === "failure");
  const total = isReady ? balance + released : 0n;
  const locked = isReady ? balance - releasable : 0n;
  const format = (amount) => `${formatAmount(amount, decimals, 4)} ${symbol}`;
  const handleRelease = async () => {
    const hash = await action.run(
      token ? { ...base, abi: tokenAbi, functionName: "release", args: [token] } : { ...base, abi: nativeAbi, functionName: "release" }
    );
    if (!hash) return;
    await refreshReads();
    onReleased?.(hash);
  };
  const isOwner = !!account && !!owner && (0, import_viem28.isAddressEqual)(account, owner);
  return /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("div", { className: "space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("h3", { className: "font-semibold leading-tight", children: title }),
          isReady && /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("p", { className: "text-sm text-muted-foreground", children: now < start ? `Starts in ${formatDuration(start - now)}` : now >= end ? `Fully unlocked since ${formatDate(end)}` : cliff && now < cliff ? `First unlock in ${formatDuration(cliff - now)}` : `Fully unlocked in ${formatDuration(end - now)}` })
        ] }),
        isFailed ? /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("p", { role: "alert", className: "text-sm text-red-600", children: "Couldn't read a vesting schedule at this address." }) : !isReady ? /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading schedule\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)(import_jsx_runtime33.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("dl", { className: "grid grid-cols-3 gap-3 text-sm", children: [
            /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(Stat, { label: "Ready to release", value: format(releasable) }),
            /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(Stat, { label: "Released", value: format(released) }),
            /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(Stat, { label: "Still locked", value: format(locked) })
          ] }),
          points.length > 1 && total > 0n && /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
            VestingChart,
            {
              points,
              total,
              now,
              format
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("div", { className: "flex flex-col gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
              Button,
              {
                type: "button",
                onClick: handleRelease,
                disabled: !account || releasable === 0n || action.isBusy,
                children: getActionLabel(
                  action.step,
                  releasable > 0n ? `Release ${format(releasable)}` : "Nothing to release yet"
                )
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
              !account ? /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("p", { className: "text-muted-foreground", children: "Connect a wallet to release what's unlocked." }) : owner && !isOwner && /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("p", { className: "text-muted-foreground", children: [
                "Anyone can release. The funds always go to",
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("span", { title: owner, children: shortenAddress2(owner) }),
                "."
              ] }),
              action.error && /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("p", { className: "break-words text-red-600", children: action.error }),
              action.hash && !action.isBusy && !action.error && /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("p", { children: "Released." })
            ] })
          ] })
        ] })
      ]
    }
  );
}
function toNumber(value) {
  return value === void 0 ? void 0 : Number(value);
}
function Stat({ label, value }) {
  return /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("div", { className: "min-w-0", children: [
    /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("dt", { className: "text-xs text-muted-foreground", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("dd", { className: "break-words font-semibold", children: value })
  ] });
}
function VestingChart({
  points,
  total,
  now,
  format
}) {
  const [active, setActive] = React28.useState();
  const first = points[0].time;
  const last = points[points.length - 1].time;
  const getX = (time) => (time - first) / (last - first) * 100;
  const getY = (amount) => 100 - Number(amount * 10000n / total) / 100;
  const line = points.map(({ time, amount }) => `${getX(time)},${getY(amount)}`).join(" ");
  const hovered = active === void 0 ? void 0 : points[active];
  const isRunning = now > first && now < last;
  const handleMove = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const time = first + (event.clientX - left) / width * (last - first);
    let nearest = 0;
    points.forEach((point, index) => {
      if (Math.abs(point.time - time) < Math.abs(points[nearest].time - time)) {
        nearest = index;
      }
    });
    setActive(nearest);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("figure", { className: "flex flex-col gap-1.5 text-xs text-muted-foreground", children: [
    /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("div", { className: "flex justify-between gap-3", children: [
      /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("span", { children: "Unlocked over time" }),
      /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("span", { className: "text-foreground", children: hovered ? `${formatDate(hovered.time)}: ${format(hovered.amount)}` : `Total ${format(total)}` })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)(
      "div",
      {
        className: "relative h-28 touch-pan-y border-b",
        onPointerMove: handleMove,
        onPointerLeave: () => setActive(void 0),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)(
            "svg",
            {
              viewBox: "0 0 100 100",
              preserveAspectRatio: "none",
              className: "absolute inset-0 h-full w-full overflow-visible text-[#257de0] dark:text-[#338ced]",
              "aria-hidden": true,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
                  "polygon",
                  {
                    points: `0,100 ${line} 100,100`,
                    fill: "currentColor",
                    fillOpacity: 0.1
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
                  "polyline",
                  {
                    points: line,
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2,
                    strokeLinejoin: "round",
                    strokeLinecap: "round",
                    vectorEffect: "non-scaling-stroke"
                  }
                )
              ]
            }
          ),
          isRunning && /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
            "div",
            {
              className: "absolute inset-y-0 border-l border-dashed border-muted-foreground",
              style: { left: `${getX(now)}%` },
              children: /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
                "span",
                {
                  className: cn(
                    "absolute top-0 whitespace-nowrap px-1",
                    getX(now) > 50 ? "right-0" : "left-0"
                  ),
                  children: "Today"
                }
              )
            }
          ),
          hovered && /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)(import_jsx_runtime33.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
              "div",
              {
                className: "absolute inset-y-0 border-l",
                style: { left: `${getX(hovered.time)}%` }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime33.jsx)(
              "div",
              {
                className: "absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-[#257de0] dark:bg-[#338ced]",
                style: {
                  left: `${getX(hovered.time)}%`,
                  top: `${getY(hovered.amount)}%`
                }
              }
            )
          ] })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("div", { className: "flex justify-between", children: [
      /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("span", { children: formatDate(first) }),
      /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("span", { children: formatDate(last) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("details", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("summary", { className: "cursor-pointer", children: "Show as table" }),
      /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("table", { className: "mt-1.5 w-full tabular-nums", children: [
        /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("tr", { className: "border-b text-left", children: [
          /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("th", { className: "py-1 font-medium", children: "Date" }),
          /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("th", { className: "py-1 text-right font-medium", children: "Unlocked" })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("tbody", { children: points.map(({ time, amount }) => /* @__PURE__ */ (0, import_jsx_runtime33.jsxs)("tr", { className: "border-b", children: [
          /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("td", { className: "py-1", children: formatDate(time) }),
          /* @__PURE__ */ (0, import_jsx_runtime33.jsx)("td", { className: "py-1 text-right", children: format(amount) })
        ] }, time)) })
      ] })
    ] })
  ] });
}

// src/components/WithdrawalTracker.tsx
var React29 = __toESM(require("react"));
var import_react_query8 = require("@tanstack/react-query");
var import_lucide_react12 = require("lucide-react");
var import_wagmi27 = require("wagmi");
var import_actions6 = require("wagmi/actions");
var import_viem29 = require("viem");
var import_op_stack = require("viem/op-stack");
var import_jsx_runtime34 = require("react/jsx-runtime");
var portalAbi = (0, import_viem29.parseAbi)([
  "function numProofSubmitters(bytes32 withdrawalHash) view returns (uint256)",
  "function proofSubmitters(bytes32 withdrawalHash, uint256 index) view returns (address)"
]);
var NoWithdrawalError = class extends Error {
};
var FailedWithdrawalError = class extends Error {
};
async function getWithdrawal(client, hash) {
  const receipt = await client.getTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new FailedWithdrawalError();
  const [withdrawal] = (0, import_op_stack.getWithdrawals)(receipt);
  if (!withdrawal) throw new NoWithdrawalError();
  const { timestamp } = await client.getBlock({
    blockNumber: receipt.blockNumber
  });
  return {
    withdrawal,
    timestamp: Number(timestamp),
    receipt: {
      ...receipt,
      // Some chains look withdrawals up by time, and not every RPC includes it.
      logs: receipt.logs.map((log) => ({ ...log, blockTimestamp: timestamp }))
    }
  };
}
async function getProgress(l1, l2Chain, { receipt, withdrawal }) {
  const parameters = { receipt, targetChain: l2Chain };
  const status = await (0, import_op_stack.getWithdrawalStatus)(l1, parameters);
  let seconds;
  if (status === "waiting-to-prove") {
    seconds = await (0, import_op_stack.getTimeToProve)(l1, parameters).then(
      (time) => time.seconds,
      () => void 0
    );
  } else if (status === "waiting-to-finalize") {
    seconds = await (0, import_op_stack.getTimeToFinalize)(l1, {
      withdrawalHash: withdrawal.withdrawalHash,
      targetChain: l2Chain
    }).then(
      (time) => time.seconds,
      () => void 0
    );
  }
  return {
    status,
    readyAt: seconds ? Date.now() / 1e3 + seconds : void 0
  };
}
async function getBlockNumberAt(client, timestamp) {
  const latest = await client.getBlock();
  const parent = await client.getBlock({ blockNumber: latest.number - 1n });
  const blockTime = latest.timestamp - parent.timestamp;
  const difference = latest.timestamp - timestamp;
  if (difference <= 0n) return latest.number;
  return latest.number - (difference + blockTime - 1n) / blockTime;
}
async function buildProof(l1, l2, l2Chain, { receipt, withdrawal, timestamp }, account) {
  const found = await (0, import_op_stack.waitToProve)(l1, {
    receipt,
    targetChain: l2Chain
  });
  let { output } = found;
  if (found.game.metadata !== "0x") {
    const { usesSuperRoots } = found.game;
    const game = await (0, import_op_stack.getGame)(l1, {
      targetChain: l2Chain,
      l2BlockNumber: usesSuperRoots ? BigInt(timestamp) : receipt.blockNumber
    });
    output = {
      outputIndex: game.index,
      outputRoot: game.rootClaim,
      timestamp: game.timestamp,
      l2BlockNumber: usesSuperRoots ? await getBlockNumberAt(l2, game.l2BlockNumber) : game.l2BlockNumber
    };
  }
  try {
    return await (0, import_op_stack.buildProveWithdrawal)(l2, {
      account,
      withdrawal,
      output
    });
  } catch (cause) {
    throw new Error(
      `Couldn't get proof of the withdrawal from ${l2Chain.name}. This app's connection to it may not support that.`,
      { cause }
    );
  }
}
async function getProofSubmitter(l1, portal, withdrawalHash) {
  try {
    const contract = { address: portal, abi: portalAbi };
    const count = await l1.readContract({
      ...contract,
      functionName: "numProofSubmitters",
      args: [withdrawalHash]
    });
    return await l1.readContract({
      ...contract,
      functionName: "proofSubmitters",
      args: [withdrawalHash, count - 1n]
    });
  } catch {
    return void 0;
  }
}
var statuses = [
  "waiting-to-prove",
  "ready-to-prove",
  "waiting-to-finalize",
  "ready-to-finalize",
  "finalized"
];
function WithdrawalTracker({
  hash,
  l2ChainId,
  l1ChainId: l1ChainIdProp,
  title = "Withdrawal",
  onStatusChange,
  className
}) {
  const config = (0, import_wagmi27.useConfig)();
  const { address: account } = (0, import_wagmi27.useAccount)();
  const chains = (0, import_wagmi27.useChains)();
  const l2Chain = chains.find(({ id }) => id === l2ChainId);
  const l1ChainId = l1ChainIdProp ?? l2Chain?.sourceId;
  const l1Chain = chains.find(({ id }) => id === l1ChainId);
  const portal = l2Chain?.contracts?.portal?.[l1ChainId ?? 0]?.address;
  const isSupported = !!l1Chain && !!portal;
  const l1 = (0, import_wagmi27.usePublicClient)({ chainId: l1ChainId });
  const l2 = (0, import_wagmi27.usePublicClient)({ chainId: l2ChainId });
  const action = useContractAction(l1ChainId ?? 0);
  const refreshReads = useRefreshReads();
  const source = (0, import_react_query8.useQuery)({
    queryKey: ["hone-withdrawal", l2ChainId, hash],
    queryFn: () => getWithdrawal(l2, hash),
    enabled: isSupported && !!l2,
    staleTime: Infinity,
    // Right after sending there's no receipt yet, so keep asking.
    retry: (count, error2) => count < 5 && !(error2 instanceof NoWithdrawalError) && !(error2 instanceof FailedWithdrawalError)
  });
  const progress = (0, import_react_query8.useQuery)({
    queryKey: ["hone-withdrawal-progress", l1ChainId, l2ChainId, hash],
    queryFn: () => getProgress(l1, l2Chain, source.data),
    enabled: isSupported && !!l1 && !!source.data,
    refetchInterval: ({ state }) => state.data?.status === "finalized" ? false : 6e4
  });
  const status = progress.data?.status;
  const stage = status ? statuses.indexOf(status) : 0;
  const onStatusChangeRef = React29.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React29.useEffect(() => {
    if (status) onStatusChangeRef.current?.(status);
  }, [status]);
  const handleProve = async () => {
    const confirmed = await action.run(async () => {
      const request = await buildProof(
        l1,
        l2,
        l2Chain,
        source.data,
        account
      );
      const wallet = await (0, import_actions6.getWalletClient)(config, { chainId: l1ChainId });
      return (0, import_op_stack.proveWithdrawal)(wallet, request);
    });
    if (confirmed) await progress.refetch();
  };
  const handleFinalize = async () => {
    const confirmed = await action.run(async () => {
      const { withdrawal } = source.data;
      const submitter = await getProofSubmitter(
        l1,
        portal,
        withdrawal.withdrawalHash
      );
      const wallet = await (0, import_actions6.getWalletClient)(config, { chainId: l1ChainId });
      return (0, import_op_stack.finalizeWithdrawal)(wallet, {
        withdrawal,
        targetChain: l2Chain,
        proofSubmitter: submitter && account && !(0, import_viem29.isAddressEqual)(submitter, account) ? submitter : void 0
      });
    });
    if (confirmed) {
      await Promise.all([progress.refetch(), refreshReads()]);
    }
  };
  const readyAt = progress.data?.readyAt;
  const wait = readyAt ? `Ready in about ${formatDuration(readyAt - Date.now() / 1e3)}, around ${formatDateTime(readyAt)}.` : "This can take a while longer.";
  const l1Name = l1Chain?.name;
  const l2Name = l2Chain?.name;
  let error = "";
  if (!l2Chain || l1ChainId && !l1Chain) {
    error = "This app isn't connected to one of the networks.";
  } else if (!isSupported) {
    error = `Withdrawals from ${l2Name} can't be tracked here.`;
  } else if (source.error instanceof NoWithdrawalError) {
    error = "This transaction isn't a withdrawal.";
  } else if (source.error instanceof FailedWithdrawalError) {
    error = "The withdrawal transaction failed, so nothing left your wallet.";
  }
  const failed = source.isError ? source : progress.isError ? progress : void 0;
  const steps = [
    {
      title: `Withdraw from ${l2Name}`,
      text: source.data && `Sent ${formatDateTime(source.data.timestamp)}.`,
      // The first step is done once its transaction is.
      doneAt: 0
    },
    {
      title: `Prove on ${l1Name}`,
      text: status === "waiting-to-prove" ? `${l1Name} first has to hear about the withdrawal. ${wait}` : status === "ready-to-prove" ? "Show that you made the withdrawal. This starts the safety wait." : void 0,
      doneAt: 2,
      action: status === "ready-to-prove" && {
        label: "Prove withdrawal",
        onClick: handleProve
      }
    },
    {
      title: "Safety wait",
      text: status === "waiting-to-finalize" ? `Gives time to catch fraud. ${wait} You can close this page.` : void 0,
      doneAt: 3
    },
    {
      title: `Receive on ${l1Name}`,
      text: status === "ready-to-finalize" ? "One last transaction moves the funds to you." : status === "finalized" ? "The withdrawal is complete." : void 0,
      doneAt: 4,
      action: status === "ready-to-finalize" && {
        label: "Finish withdrawal",
        onClick: handleFinalize
      }
    }
  ];
  const currentStep = status ? steps.findIndex(({ doneAt }) => stage < doneAt) : -1;
  return /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)(
    "section",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)("div", { className: "space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("h3", { className: "font-semibold leading-tight", children: title }),
          isSupported && /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)("p", { className: "text-sm text-muted-foreground", children: [
            l2Name,
            " to ",
            l1Name
          ] })
        ] }),
        error ? /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("p", { role: "alert", className: "text-sm text-red-600", children: error }) : !status ? failed ? /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)("div", { className: "flex flex-col items-start gap-2 text-sm", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("p", { className: "text-red-600", children: "Couldn't load this withdrawal." }),
          /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => failed.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading your withdrawal\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("ol", { className: "flex flex-col", children: steps.map((step, index) => {
          const isDone = stage >= step.doneAt;
          const isCurrent = index === currentStep;
          const isLast = index === steps.length - 1;
          return /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)(
            "li",
            {
              "aria-current": isCurrent ? "step" : void 0,
              className: "flex gap-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)("div", { className: "flex flex-col items-center", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(
                    "span",
                    {
                      className: cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                        isDone && "border-emerald-600 bg-emerald-600 text-white",
                        isCurrent && "border-foreground",
                        !isDone && !isCurrent && "text-muted-foreground"
                      ),
                      children: isDone ? /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(import_lucide_react12.Check, { className: "h-3.5 w-3.5", "aria-label": "Done" }) : isCurrent && !step.action ? /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(import_lucide_react12.Loader2, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }) : index + 1
                    }
                  ),
                  !isLast && /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(
                    "span",
                    {
                      className: cn(
                        "my-1 w-px flex-1",
                        isDone ? "bg-emerald-600" : "bg-border"
                      )
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime34.jsxs)(
                  "div",
                  {
                    className: cn(
                      "flex min-w-0 flex-1 flex-col gap-2 text-sm",
                      !isLast && "pb-4"
                    ),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(
                        "p",
                        {
                          className: cn(
                            "pt-0.5 font-medium",
                            !isDone && !isCurrent && "text-muted-foreground"
                          ),
                          children: step.title
                        }
                      ),
                      step.text && /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("p", { className: "text-muted-foreground", children: step.text }),
                      step.action && /* @__PURE__ */ (0, import_jsx_runtime34.jsx)(
                        Button,
                        {
                          type: "button",
                          size: "sm",
                          className: "self-start",
                          onClick: step.action.onClick,
                          disabled: !account || action.isBusy,
                          children: account ? getActionLabel(action.step, step.action.label) : "Connect wallet to continue"
                        }
                      )
                    ]
                  }
                )
              ]
            },
            index
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: action.error && /* @__PURE__ */ (0, import_jsx_runtime34.jsx)("p", { className: "break-words text-red-600", children: action.error }) })
      ]
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AddressBadge,
  AddressInput,
  AllowanceTable,
  ApproveAndCallButton,
  ChainGuard,
  CryptoCheckout,
  DelegateVotes,
  GasFeePreview,
  MerkleClaim,
  ProposalCard,
  RecipientCheck,
  SignContentButton,
  SignedContent,
  SiweButton,
  SplitPaymentDrawer,
  SubscribeButton,
  SupporterWall,
  TicketPass,
  TicketScanner,
  TipDrawer,
  TokenAmountInput,
  TokenGate,
  TxPreview,
  TxStatus,
  VaultCard,
  VestingSchedule,
  WithdrawalTracker,
  findLookalike,
  formatSiweMessage,
  getPaymentUri,
  getRememberedRecipients,
  getSplitBps,
  getWalletErrorMessage,
  rememberRecipient,
  splitAmount,
  usdToTokenAmount
});
/*! Bundled license information:

qr/index.js:
qr/dom.js:
  (*!
   * Copyright (c) 2023 Paul Miller (paulmillr.com)
   * SPDX-License-Identifier: MIT OR Apache-2.0
   *)
*/
