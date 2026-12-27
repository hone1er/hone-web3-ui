import {
  ALPHANUMERIC,
  BYTES,
  ECC_BLOCKS,
  ECC_LEVELS,
  GF256,
  WORDS_PER_BLOCK,
  formatBits,
  maskBits,
  popcnt,
  rsCached,
  versionBits
} from "./chunk-C4MF46BP.mjs";

// node_modules/qr/decode.js
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
var cap = (value, min, max) => {
  let result = value;
  if (max !== void 0)
    result = Math.min(result, max);
  if (min !== void 0)
    result = Math.max(result, min);
  return result;
};
var { exp: EXP, log: LOG } = GF256;
var mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
var inv = (a) => EXP[255 - LOG[a]];
var MAX_IMAGE_SIDE = 4096;
var MAX_ARENA_BYTES = 64 * 1024 * 1024;
var validateSize = (size, name) => {
  if (!Number.isSafeInteger(size.width) || !Number.isSafeInteger(size.height))
    throw new TypeError(`${name} expected safe integer width and height`);
  if (size.width <= 0 || size.height <= 0)
    throw new RangeError(`${name} expected positive width and height`);
  if (size.width > MAX_IMAGE_SIDE || size.height > MAX_IMAGE_SIDE)
    throw new RangeError(`${name} expected width and height <= ${MAX_IMAGE_SIDE}, got ${size.width}x${size.height}`);
  return size.width * size.height;
};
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
var FAIL = Object.freeze({
  data: Object.freeze(new Error("data")),
  dimension: Object.freeze(new Error("dimension")),
  finder: Object.freeze(new Error("finder")),
  format: Object.freeze(new Error("format")),
  alignment: Object.freeze(new Error("alignment")),
  rs: Object.freeze(new Error("rs")),
  timing: Object.freeze(new Error("timing")),
  version: Object.freeze(new Error("version"))
});
var ECI_ENCODINGS = {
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
var ECI_DECODERS = {};
for (const [id, name] of Object.entries(ECI_ENCODINGS)) {
  try {
    ECI_DECODERS[+id] = new TextDecoder(name);
  } catch {
    ECI_DECODERS[+id] = void 0;
  }
}
var NUMERIC_LENGTH_BITS = Uint8Array.of(10, 12, 14);
var ALPHANUMERIC_LENGTH_BITS = Uint8Array.of(9, 11, 13);
var BYTE_LENGTH_BITS = Uint8Array.of(8, 16, 16);
var Payload = {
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
  decode(state, data, dataLen, version, deferText = false) {
    state.position = 0;
    state.data = data;
    state.dataLen = dataLen;
    const read = state.read;
    const cls = version < 10 ? 0 : version < 27 ? 1 : 2;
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
var dist2 = (pts, a, b) => (pts[a] - pts[b]) ** 2 + (pts[a + 1] - pts[b + 1]) ** 2;
var distance = (first, second) => Math.hypot(second.x - first.x, second.y - first.y);
var checkVersion = (m, size) => {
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
var adjugate = (o, m) => {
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
var ptMul = (o, a, b) => {
  for (let r = 0; r < 9; r += 3) {
    const a0 = a[r];
    const a1 = a[r + 1];
    const a2 = a[r + 2];
    for (let c = 0; c < 3; c++)
      o[r + c] = a0 * b[c] + a1 * b[c + 3] + a2 * b[c + 6];
  }
};
var makePattern = () => ({ x: 0.1, y: 0.1, ms: 0.1 });
var LUMA8 = { step: 1, bits: 8 };
var LUMA10 = { step: 2, bits: 10 };
var LUMA12 = { step: 2, bits: 12 };
var RGB = { step: 3, bits: 8 };
var RGBA = { step: 4, bits: 8 };
var FORMATS = {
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
var inputFormat = (format) => FORMATS[format];
var validateOpts = (opts) => {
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
var validateImage = (img, named, layout, capacity) => {
  const px = validateSize(img, '"img"');
  if (capacity && (img.width > capacity.width || img.height > capacity.height))
    throw new RangeError(`"img" expected dimensions <= ${capacity.width}x${capacity.height}, got ${img.width}x${img.height}`);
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
var copyWords = (out, data, byteStart, n) => {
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
var copyTriples = (out, data, byteStart, n) => {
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
var copyLuma = (out, maxSize, img, named, layout) => {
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
var packQuad = (quad, x0, y0, x1, y1, x2, y2, x3, y3) => {
  quad[0] = x0;
  quad[1] = y0;
  quad[2] = x1;
  quad[3] = y1;
  quad[4] = x2;
  quad[5] = y2;
  quad[6] = x3;
  quad[7] = y3;
};
var bit = (layer, x, y) => {
  if (x < 0 || y < 0 || x >= layer.width || y >= layer.height)
    return -1;
  return layer.bitmap[y * layer.words + (x >>> 5)] >>> (x & 31) & 1;
};
var ratio = (a, b, c, d, e) => {
  const total = a + b + c + d + e;
  if (total < 7)
    return 0;
  const lo = total;
  const hi = 3 * total;
  return lo < 14 * a && 14 * a < hi && lo < 14 * b && 14 * b < hi && hi < 14 * c && 14 * c < 9 * total && lo < 14 * d && 14 * d < hi && lo < 14 * e && 14 * e < hi ? total / 7 : 0;
};
var run = (layer, x, y, dx, dy, color, cap2) => {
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
var cross = (layer, cx, cy, dx, dy, maxMs, inverted, measure = false) => {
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
var vertical = (layer, pattern, inverted, measure = false) => {
  const limit = 3 * pattern.ms;
  return cross(layer, Math.round(pattern.x), Math.round(pattern.y), 0, 1, limit, inverted, measure);
};
var refinePattern = (layer, pattern, inverted) => {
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
var refineTriple = (layer, triple) => {
  const tl = refinePattern(layer, triple.tl, triple.inverted);
  if (tl < 0)
    return false;
  const tr = refinePattern(layer, triple.tr, triple.inverted);
  if (tr < 0)
    return false;
  const bl = refinePattern(layer, triple.bl, triple.inverted);
  return bl >= 0 && tl + tr + bl > 0;
};
var fitPattern = (layer, pattern, inverted) => {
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
        let dark = 0;
        let darkCount = 0;
        let light = 0;
        let lightCount = 0;
        for (let along = -side; along <= side; along++) {
          const module = Math.abs(along / pitch);
          const expectedDark = module < 1.5 || module >= 2.5;
          for (let across = -crossRadius; across <= crossRadius; across++) {
            const x = Math.round(axis ? other + across : candidate + along);
            const y = Math.round(axis ? candidate + along : other + across);
            if (x < 0 || y < 0 || x >= layer.width || y >= layer.height)
              continue;
            const value = luma[y * layer.width + x];
            if (expectedDark) {
              dark += value;
              darkCount++;
            } else {
              light += value;
              lightCount++;
            }
          }
        }
        let score = light / lightCount - dark / darkCount;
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
var mapPoint = (map, x, y) => {
  const den = map[6] * x + map[7] * y + map[8];
  return {
    x: (map[0] * x + map[1] * y + map[2]) / den,
    y: (map[3] * x + map[4] * y + map[5]) / den
  };
};
var crossPitch = (layer, pattern, inverted) => {
  const pitch = vertical(layer, pattern, inverted, true);
  return pitch < 0 ? 0 : pitch;
};
var finderPitch = (layer, pattern) => {
  const vertical2 = crossPitch(layer, pattern, false);
  return vertical2 ? Math.sqrt(pattern.ms * vertical2) : 0;
};
var edgePitch = (layer, first, second, inverted) => {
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
var growFinders = (layer) => {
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
var copyPattern = (layer, index, out) => {
  const pos = index * 4;
  out.x = layer.patterns[pos];
  out.y = layer.patterns[pos + 1];
  out.ms = layer.patterns[pos + 2];
};
var swapSet = (layer, a, b) => {
  const sets = layer.sets;
  const ap = a * 5;
  const bp = b * 5;
  for (let i = 0; i < 5; i++) {
    const value = sets[ap + i];
    sets[ap + i] = sets[bp + i];
    sets[bp + i] = value;
  }
};
var siftDown = (layer, end) => {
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
var evalLow = (poly, offset, length, x) => {
  let value = 0;
  for (let i = length - 1; i >= 0; i--)
    value = mul(value, x) ^ poly[offset + i];
  return value;
};
var scanRows = {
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
var snapSize = (estimate) => Math.round((estimate - 17) / 4) * 4 + 17 | 0;
var runDecode = (walk) => {
  let step = walk.next();
  while (!step.done)
    step = walk.next(0);
  return step.value;
};
var nextTick = () => {
  const host = globalThis;
  if (typeof host.scheduler?.yield === "function")
    return host.scheduler.yield();
  return new Promise((resolve) => host.setTimeout(resolve, 0));
};
var runDecodeAsync = async (walk, timeLimit) => {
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
var _QRScanner = class {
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
  decodePayload(data, dataLen, version) {
    const decoded = Payload.decode(this.payload, data, dataLen, version, !!this.opts.textDecoder);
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
    const dark = s.d[py * s.W + px] <= s.cut[(py >> s.sh) * s.bw + (px >> s.sh)];
    return dark !== this.invertedProjection ? 1 : 0;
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
            const dark = !!this.read(s, map, scale + (bx + dx + x) / side, scale + (by + dy + y) / side);
            const edge = Math.abs(x) === 2 || Math.abs(y) === 2;
            if (dark !== (edge || x === 0 && y === 0) && ++errors >= cap2)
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
  retain(index, rank, count, capacity, offset = 0) {
    const ranks = this.tmp64;
    if (count < capacity) {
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
    const dark = +!this.invertedProjection;
    const capV = Math.ceil(3 * ms) - 1;
    for (let y = yLo; y <= yHi; y++) {
      let x = xLo;
      if (bit(layer, x - 1, y) === dark)
        x += run(layer, x, y, 1, 0, dark, Infinity);
      while (x <= xHi) {
        x += run(layer, x, y, 1, 0, 1 - dark, Infinity);
        if (x > xHi)
          break;
        const w = run(layer, x, y, 1, 0, dark, xHi + 1 - x);
        const cx = x + w / 2;
        const cxi = Math.round(cx);
        x += w + 1;
        if (w < 0.4 * ms || w > 2.5 * ms)
          continue;
        const up = run(layer, cxi, y - 1, 0, -1, dark, capV);
        const down = run(layer, cxi, y + 1, 0, 1, dark, capV);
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
          const dark = d[py * W + px] <= cut[(py >> sh) * bw + (px >> sh)];
          value = dark !== inverted ? 1 : 0;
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
          const version = (size - 17) / 4;
          if (version < 7) {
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
                const count = this.setAlignments(version);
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

// node_modules/qr/dom.js
var Y8 = [0, 0, 1];
var UV8 = [1, 1, 1];
var P420 = [Y8, UV8, UV8];
var P420_16 = [
  [0, 0, 2],
  [1, 1, 2],
  [1, 1, 2]
];
var P_RGBA = [[0, 0, 4]];
var PLANES = {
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
var framePlanes = (format) => PLANES[format];
var getSize = (elm) => {
  const css = getComputedStyle(elm);
  const width = Math.floor(+css.width.split("px")[0]);
  const height = Math.floor(+css.height.split("px")[0]);
  return { width, height };
};
var setCanvasSize = (canvas, height, width) => {
  if (canvas.height !== height)
    canvas.height = height;
  if (canvas.width !== width)
    canvas.width = width;
};
var getCanvasContext = (canvas) => {
  const context = canvas.getContext("2d");
  if (context === null)
    throw new Error("Cannot get canvas context");
  return { canvas, context };
};
var clearCanvas = ({ canvas, context }) => {
  context.clearRect(0, 0, canvas.width, canvas.height);
};
var traceQuad = (context, points) => {
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++)
    context.lineTo(points[i].x, points[i].y);
  context.closePath();
};
var fillQuad = (context, points) => {
  traceQuad(context, points);
  context.fill();
};
var toward = (from, to, distance2) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const scale = Math.min(0.5, distance2 / Math.hypot(dx, dy));
  return { x: from.x + scale * dx, y: from.y + scale * dy };
};
var traceRoundedQuad = (context, points, radius) => {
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
var OVERLAY_SWITCH_FRAMES = 3;
var sameOverlay = (left, right) => {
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
var sameOverlays = (left, right) => {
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
var copyOverlays = (target, source) => {
  target.length = source.length;
  for (let i = 0; i < source.length; i++)
    target[i] = source[i];
};
var QRCanvas = class {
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
var QRCamera = class {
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
export {
  QRCamera,
  QRCanvas,
  frameLoop,
  getSize,
  gifToPng,
  rearCamera,
  selfieCamera,
  svgToPng
};
/*! Bundled license information:

qr/dom.js:
  (*!
   * Copyright (c) 2023 Paul Miller (paulmillr.com)
   * SPDX-License-Identifier: MIT OR Apache-2.0
   *)
*/
