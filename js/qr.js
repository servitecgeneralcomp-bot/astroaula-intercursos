(() => {
  const VERSIONS = [
    null,
    { blocks: [19], ecc: 7, align: [], rem: 0 },
    { blocks: [34], ecc: 10, align: [18], rem: 7 },
    { blocks: [55], ecc: 15, align: [22], rem: 7 },
    { blocks: [80], ecc: 20, align: [26], rem: 7 },
    { blocks: [108], ecc: 26, align: [30], rem: 7 },
    { blocks: [68, 68], ecc: 18, align: [34], rem: 7 }
  ];

  const BYTE_CAPACITY = [0, 17, 32, 53, 78, 106, 134];

  const GF_EXP = new Array(512);
  const GF_LOG = new Array(256);
  (function initField() {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(nsym) {
    let poly = [1];
    for (let i = 0; i < nsym; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, nsym) {
    const gen = rsGenerator(nsym);
    const res = data.concat(new Array(nsym).fill(0));
    for (let i = 0; i < data.length; i += 1) {
      const coef = res[i];
      if (coef === 0) continue;
      for (let j = 1; j < gen.length; j += 1) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
    return res.slice(data.length);
  }

  function chooseVersion(byteLength) {
    for (let version = 1; version < BYTE_CAPACITY.length; version += 1) {
      if (byteLength <= BYTE_CAPACITY[version]) return version;
    }
    return 0;
  }

  function pushBits(bits, value, length) {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  }

  function encodeBytes(text, version) {
    const spec = VERSIONS[version];
    const capacity = spec.blocks.reduce((sum, n) => sum + n, 0);
    const bytes = Array.from(new TextEncoder().encode(text));
    const bits = [];
    pushBits(bits, 0b0100, 4);
    pushBits(bits, bytes.length, 8);
    bytes.forEach((byte) => pushBits(bits, byte, 8));
    const terminator = Math.min(4, capacity * 8 - bits.length);
    if (terminator > 0) pushBits(bits, 0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    for (let pad = 0; data.length < capacity; pad += 1) {
      data.push(pad % 2 === 0 ? 0xec : 0x11);
    }
    return data;
  }

  function buildCodewords(text, version) {
    const spec = VERSIONS[version];
    const data = encodeBytes(text, version);
    const blocks = [];
    let offset = 0;
    spec.blocks.forEach((len) => {
      blocks.push(data.slice(offset, offset + len));
      offset += len;
    });
    const eccBlocks = blocks.map((block) => rsRemainder(block, spec.ecc));
    const out = [];
    const maxData = Math.max(...blocks.map((b) => b.length));
    for (let i = 0; i < maxData; i += 1) {
      blocks.forEach((block) => {
        if (i < block.length) out.push(block[i]);
      });
    }
    for (let i = 0; i < spec.ecc; i += 1) {
      eccBlocks.forEach((block) => out.push(block[i]));
    }
    return { bytes: out, remainder: spec.rem };
  }

  function emptyMatrix(size) {
    return {
      modules: Array.from({ length: size }, () => Array(size).fill(false)),
      isFunc: Array.from({ length: size }, () => Array(size).fill(false))
    };
  }

  function setFunc(grid, row, col, dark) {
    grid.modules[row][col] = dark;
    grid.isFunc[row][col] = true;
  }

  function drawFinder(grid, row, col) {
    const size = grid.modules.length;
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark = inside && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFunc(grid, rr, cc, dark);
      }
    }
  }

  function drawAlignment(grid, cx, cy) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const dark = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
        setFunc(grid, cy + dy, cx + dx, dark);
      }
    }
  }

  function drawFunctionPatterns(grid, version) {
    const size = grid.modules.length;
    drawFinder(grid, 0, 0);
    drawFinder(grid, 0, size - 7);
    drawFinder(grid, size - 7, 0);

    const positions = [6].concat(VERSIONS[version].align);
    positions.forEach((r) => {
      positions.forEach((c) => {
        if (grid.isFunc[r][c]) return;
        drawAlignment(grid, c, r);
      });
    });

    for (let i = 0; i < size; i += 1) {
      if (!grid.isFunc[6][i]) setFunc(grid, 6, i, i % 2 === 0);
      if (!grid.isFunc[i][6]) setFunc(grid, i, 6, i % 2 === 0);
    }

    setFunc(grid, size - 8, 8, true);
    reserveFormat(grid);
  }

  function reserveFormat(grid) {
    const size = grid.modules.length;
    for (let i = 0; i <= 8; i += 1) {
      if (i !== 6) grid.isFunc[8][i] = true;
      if (i !== 6) grid.isFunc[i][8] = true;
    }
    for (let i = 0; i < 8; i += 1) {
      grid.isFunc[size - 1 - i][8] = true;
      grid.isFunc[8][size - 1 - i] = true;
    }
  }

  function drawFormat(grid, mask) {
    const size = grid.modules.length;
    const data = (1 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i += 1) {
      rem = (rem << 1) ^ (((rem >>> 9) & 1) * 0x537);
    }
    const bits = ((data << 10) | (rem & 0x3ff)) ^ 0x5412;
    const bit = (i) => ((bits >>> i) & 1) === 1;

    for (let i = 0; i <= 5; i += 1) setFunc(grid, i, 8, bit(i));
    setFunc(grid, 7, 8, bit(6));
    setFunc(grid, 8, 8, bit(7));
    setFunc(grid, 8, 7, bit(8));
    for (let i = 9; i < 15; i += 1) setFunc(grid, 8, 14 - i, bit(i));

    for (let i = 0; i < 8; i += 1) setFunc(grid, 8, size - 1 - i, bit(i));
    for (let i = 8; i < 15; i += 1) setFunc(grid, size - 15 + i, 8, bit(i));
    setFunc(grid, size - 8, 8, true);
  }

  function placeData(grid, bytes, remainder) {
    const size = grid.modules.length;
    const bits = [];
    bytes.forEach((byte) => {
      for (let i = 7; i >= 0; i -= 1) bits.push(((byte >>> i) & 1) === 1);
    });
    for (let i = 0; i < remainder; i += 1) bits.push(false);

    let index = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < size; vert += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const y = upward ? size - 1 - vert : vert;
          if (grid.isFunc[y][x]) continue;
          grid.modules[y][x] = index < bits.length ? bits[index] : false;
          index += 1;
        }
      }
    }
  }

  function maskFlips(mask, row, col) {
    switch (mask) {
      case 0: return (row + col) % 2 === 0;
      case 1: return row % 2 === 0;
      case 2: return col % 3 === 0;
      case 3: return (row + col) % 3 === 0;
      case 4: return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
      case 5: return ((row * col) % 2) + ((row * col) % 3) === 0;
      case 6: return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
      default: return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    }
  }

  function applyMask(grid, mask) {
    const size = grid.modules.length;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!grid.isFunc[r][c] && maskFlips(mask, r, c)) {
          grid.modules[r][c] = !grid.modules[r][c];
        }
      }
    }
  }

  function penalty(modules) {
    const size = modules.length;
    let score = 0;

    function runScore(line) {
      let run = 1;
      for (let i = 1; i < line.length; i += 1) {
        if (line[i] === line[i - 1]) {
          run += 1;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          run = 1;
        }
      }
    }

    for (let r = 0; r < size; r += 1) runScore(modules[r]);
    for (let c = 0; c < size; c += 1) {
      const col = [];
      for (let r = 0; r < size; r += 1) col.push(modules[r][c]);
      runScore(col);
    }

    for (let r = 0; r < size - 1; r += 1) {
      for (let c = 0; c < size - 1; c += 1) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    function finderScore(line) {
      const pattern = [true, false, true, true, true, false, true];
      for (let i = 0; i <= line.length - 7; i += 1) {
        let match = true;
        for (let j = 0; j < 7; j += 1) {
          if (line[i + j] !== pattern[j]) {
            match = false;
            break;
          }
        }
        if (!match) continue;
        const left = line.slice(Math.max(0, i - 4), i);
        const right = line.slice(i + 7, i + 11);
        if (left.length === 4 && left.every((bit) => !bit)) score += 40;
        if (right.length === 4 && right.every((bit) => !bit)) score += 40;
      }
    }

    for (let r = 0; r < size; r += 1) finderScore(modules[r]);
    for (let c = 0; c < size; c += 1) {
      const col = [];
      for (let r = 0; r < size; r += 1) col.push(modules[r][c]);
      finderScore(col);
    }

    let dark = 0;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) if (modules[r][c]) dark += 1;
    }
    const percent = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;
    return score;
  }

  function renderMask(text, version, mask) {
    const size = 17 + version * 4;
    const grid = emptyMatrix(size);
    drawFunctionPatterns(grid, version);
    const code = buildCodewords(text, version);
    placeData(grid, code.bytes, code.remainder);
    applyMask(grid, mask);
    drawFormat(grid, mask);
    return grid.modules;
  }

  function renderVersion(text, version) {
    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask += 1) {
      const modules = renderMask(text, version, mask);
      const score = penalty(modules);
      if (score < bestScore) {
        bestScore = score;
        best = modules;
      }
    }
    return best;
  }

  function withQuietZone(modules, quiet) {
    const size = modules.length + quiet * 2;
    const out = Array.from({ length: size }, () => Array(size).fill(false));
    for (let r = 0; r < modules.length; r += 1) {
      for (let c = 0; c < modules.length; c += 1) out[r + quiet][c + quiet] = modules[r][c];
    }
    return out;
  }

  function make(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    const version = chooseVersion(bytes.length);
    if (!version) return null;
    return withQuietZone(renderVersion(String(text), version), 4);
  }

  window.AstroQr = { make };
})();
