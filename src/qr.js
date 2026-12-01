// Self-contained QR code generator — no npm dependency, no DOM.
//
// The previous implementation imported a third-party QR package that was
// never declared in package.json (and has Workers compatibility problems).
// This file implements the QR spec itself: byte mode, ECC level "M",
// versions 1–10, Reed–Solomon ECC over GF(256), mask selection by penalty.
// It only needs Web-standard TextEncoder, so it runs unchanged on Workers.
//
// Signature is unchanged: generateQR(text, options) → SVG string.
//
// Capacity note: version 10 / level M holds 213 bytes of UTF-8 payload.

// ---------- GF(256) tables (primitive polynomial 0x11d) ----------
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

// version → [total codewords, ECC codewords per block, number of blocks]
const VERSIONS = [
  null,
  [26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2],
  [172, 16, 4], [196, 18, 4], [242, 22, 4], [292, 22, 5], [346, 26, 5]
];

// Alignment pattern centre coordinates per version
const ALIGN = [
  null, [], [6, 18], [6, 22], [6, 26], [6, 30],
  [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
];

const ECC_BITS_M = 0; // ECC level "M" = 00 in the format information

// ---------- Reed–Solomon ----------
function rsGenerator(n) {
  let poly = [1]; // coefficients in ascending powers of x
  for (let i = 0; i < n; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= gfMul(poly[j], EXP[i]);
      next[j + 1] ^= poly[j];
    }
    poly = next;
  }
  // Return descending powers: gen[0] = 1 is the leading coefficient
  return poly.reverse();
}

function rsRemainder(data, gen) {
  const n = gen.length - 1;
  const rem = new Uint8Array(n);
  for (const b of data) {
    const factor = b ^ rem[0];
    for (let i = 0; i < n - 1; i++) rem[i] = rem[i + 1];
    rem[n - 1] = 0;
    for (let i = 0; i < n; i++) rem[i] ^= gfMul(gen[i + 1], factor);
  }
  return rem;
}

// ---------- Data codewords ----------
function pickVersion(len) {
  for (let v = 1; v <= 10; v++) {
    const [total, ecc, blocks] = VERSIONS[v];
    const dataBits = (total - ecc * blocks) * 8;
    const needBits = 4 + (v < 10 ? 8 : 16) + len * 8;
    if (needBits <= dataBits) return v;
  }
  return 0;
}

function dataCodewords(bytes, version) {
  const [total, ecc, blocks] = VERSIONS[version];
  const dataLen = total - ecc * blocks;
  const bits = [];
  const push = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  push(0b0100, 4); // byte mode
  push(bytes.length, version < 10 ? 8 : 16);
  for (const b of bytes) push(b, 8);

  push(0, Math.min(4, dataLen * 8 - bits.length)); // terminator
  while (bits.length % 8 !== 0) bits.push(0);

  const out = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    out.push(b);
  }
  for (let pad = 0xec; out.length < dataLen; pad ^= 0xec ^ 0x11) out.push(pad);
  return out;
}

function interleave(data, version) {
  const [total, eccLen, blocks] = VERSIONS[version];
  const dataLen = total - eccLen * blocks;
  const shortLen = Math.floor(dataLen / blocks);
  const shortCount = blocks - (dataLen % blocks);
  const gen = rsGenerator(eccLen);
  const parts = [];
  let pos = 0;

  for (let i = 0; i < blocks; i++) {
    const len = shortLen + (i >= shortCount ? 1 : 0);
    const d = data.slice(pos, pos + len);
    pos += len;
    parts.push({ d, e: rsRemainder(d, gen) });
  }

  const out = [];
  const maxData = shortLen + (shortCount === blocks ? 0 : 1);
  for (let i = 0; i < maxData; i++)
    for (const p of parts) if (i < p.d.length) out.push(p.d[i]);
  for (let i = 0; i < eccLen; i++) for (const p of parts) out.push(p.e[i]);
  return out;
}

// ---------- Matrix ----------
const maskBit = (mask, x, y) => {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
};

function penalty(m, size) {
  const lines = [];
  for (let y = 0; y < size; y++) {
    let row = "";
    for (let x = 0; x < size; x++) row += m[y][x];
    lines.push(row);
  }
  for (let x = 0; x < size; x++) {
    let col = "";
    for (let y = 0; y < size; y++) col += m[y][x];
    lines.push(col);
  }

  let score = 0;
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= line.length; i++) {
      if (i < line.length && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    for (let i = 0; i + 11 <= line.length; i++) {
      const seg = line.slice(i, i + 11);
      if (seg === "10111010000" || seg === "00001011101") score += 40;
    }
  }

  for (let y = 0; y < size - 1; y++)
    for (let x = 0; x < size - 1; x++) {
      const v = m[y][x];
      if (v === m[y][x + 1] && v === m[y + 1][x] && v === m[y + 1][x + 1]) score += 3;
    }

  let dark = 0;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) dark += m[y][x];
  score += 10 * Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5);
  return score;
}

function buildMatrix(version, codewords) {
  const size = version * 4 + 17;
  const mods = Array.from({ length: size }, () => new Uint8Array(size));
  const fn = Array.from({ length: size }, () => new Uint8Array(size));
  const set = (x, y, dark) => {
    mods[y][x] = dark ? 1 : 0;
    fn[y][x] = 1;
  };

  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, dist !== 2 && dist !== 4);
      }
  };

  const drawFormat = (target, mask, reserve) => {
    const d = (ECC_BITS_M << 3) | mask;
    let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((d << 10) | rem) ^ 0x5412;
    const bit = (i) => (bits >>> i) & 1;
    const w = (x, y, v) => {
      target[y][x] = v ? 1 : 0;
      if (reserve) fn[y][x] = 1;
    };

    for (let i = 0; i <= 5; i++) w(8, i, bit(i));
    w(8, 7, bit(6));
    w(8, 8, bit(7));
    w(7, 8, bit(8));
    for (let i = 9; i < 15; i++) w(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) w(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) w(8, size - 15 + i, bit(i));
    w(8, size - 8, 1); // always-dark module
  };

  // Timing patterns
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  // Finder patterns + separators
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  // Alignment patterns
  const align = ALIGN[version];
  for (let i = 0; i < align.length; i++)
    for (let j = 0; j < align.length; j++) {
      const last = align.length - 1;
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++)
          set(align[i] + dx, align[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }

  // Version information (required from version 7 up)
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, dark);
      set(b, a, dark);
    }
  }

  // Reserve the format information area (real bits are drawn per mask below)
  drawFormat(mods, 0, true);

  // Data placement: two-module-wide columns, right to left, zig-zag
  let i = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!fn[y][x] && i < totalBits) {
          mods[y][x] = (codewords[i >>> 3] >>> (7 - (i & 7))) & 1;
          i++;
        }
      }
    }
  }

  // Pick the mask with the lowest penalty score
  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const cand = mods.map((row) => Uint8Array.from(row));
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (!fn[y][x] && maskBit(mask, x, y)) cand[y][x] ^= 1;
    drawFormat(cand, mask, false);
    const score = penalty(cand, size);
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  return { modules: best, size };
}

/**
 * Render `text` as a QR code SVG string.
 *
 * @param {string} text      Payload (UTF-8, up to 213 bytes at level M).
 * @param {object} [options] { moduleSize, margin, dark, light }
 * @returns {string} Complete `<svg>` markup.
 */
export function generateQR(text, options = {}) {
  const moduleSize = options.moduleSize ?? 6;
  const margin = options.margin ?? 2;
  const dark = options.dark ?? "#f5f5f5";

  const bytes = Array.from(new TextEncoder().encode(String(text)));
  const version = pickVersion(bytes.length);
  if (!version) {
    throw new RangeError(`QR payload too long: ${bytes.length} bytes (max 213 at ECC level M)`);
  }

  const words = interleave(dataCodewords(bytes, version), version);
  const { modules: matrix, size } = buildMatrix(version, words);

  const dim = (size + margin * 2) * moduleSize;
  let path = "";
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (matrix[y][x]) {
        const px = (x + margin) * moduleSize;
        const py = (y + margin) * moduleSize;
        path += `M${px} ${py}h${moduleSize}v${moduleSize}h-${moduleSize}z`;
      }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path d="${path}" fill="${dark}"/></svg>`;
}
