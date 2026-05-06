// Procedural texture generation for Minecraft-style blocks
const TextureManager = (() => {
  const textures = {};
  const SIZE = 16;

  function createCanvas() {
    const c = document.createElement('canvas');
    c.width = SIZE;
    c.height = SIZE;
    return c;
  }

  function noise(x, y, seed) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 43.12) * 43758.5453;
    return n - Math.floor(n);
  }

  function drawPixel(ctx, x, y, r, g, b) {
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 1, 1);
  }

  function makeGrass() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 1) * 40;
        drawPixel(ctx, x, y, 76 + n, 140 + n, 36 + n);
      }
    }
    return c;
  }

  function makeGrassSide() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 2) * 20;
        if (y < 3) {
          drawPixel(ctx, x, y, 76 + n * 2, 140 + n * 2, 36 + n);
        } else {
          drawPixel(ctx, x, y, 134 + n, 96 + n, 67 + n);
        }
      }
    }
    return c;
  }

  function makeDirt() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 3) * 25;
        drawPixel(ctx, x, y, 134 + n, 96 + n, 67 + n);
      }
    }
    return c;
  }

  function makeStone() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 4) * 30;
        const base = 128 + n;
        drawPixel(ctx, x, y, base, base, base);
      }
    }
    // Add some cracks
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(3, 4, 5, 1);
    ctx.fillRect(9, 10, 4, 1);
    ctx.fillRect(2, 13, 6, 1);
    return c;
  }

  function makeSand() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 5) * 20;
        drawPixel(ctx, x, y, 214 + n, 207 + n, 160 + n);
      }
    }
    return c;
  }

  function makeWood() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 6) * 15;
        const stripe = Math.sin(y * 1.5) * 8;
        drawPixel(ctx, x, y, 156 + n + stripe, 110 + n + stripe, 60 + n);
      }
    }
    return c;
  }

  function makeWoodTop() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    const cx = SIZE / 2, cy = SIZE / 2;
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        const ring = Math.sin(dist * 2) * 10;
        const n = noise(x, y, 7) * 10;
        drawPixel(ctx, x, y, 156 + n + ring, 110 + n + ring, 60 + n);
      }
    }
    return c;
  }

  function makeLeaves() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 8) * 40;
        if (noise(x, y, 80) > 0.3) {
          drawPixel(ctx, x, y, 40 + n, 100 + n, 20 + n);
        } else {
          drawPixel(ctx, x, y, 30 + n, 80 + n, 15 + n);
        }
      }
    }
    return c;
  }

  function makeWater() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 9) * 20;
        drawPixel(ctx, x, y, 30 + n, 60 + n, 180 + n);
      }
    }
    return c;
  }

  function makeBedrock() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 10) * 40;
        const base = 50 + n;
        drawPixel(ctx, x, y, base, base, base);
      }
    }
    return c;
  }

  function makePlanks() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 11) * 15;
        const plank = (Math.floor(y / 4) % 2) * 5;
        drawPixel(ctx, x, y, 180 + n + plank, 140 + n + plank, 90 + n);
      }
    }
    // Plank lines
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let i = 0; i < SIZE; i += 4) {
      ctx.fillRect(0, i, SIZE, 1);
    }
    return c;
  }

  function makeCobblestone() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 12) * 35;
        const base = 120 + n;
        drawPixel(ctx, x, y, base, base, base);
      }
    }
    // Stone pattern
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, 8, 1); ctx.fillRect(0, 0, 1, 4);
    ctx.fillRect(8, 0, 1, 5); ctx.fillRect(0, 4, 5, 1);
    ctx.fillRect(5, 4, 1, 4); ctx.fillRect(8, 5, 8, 1);
    ctx.fillRect(0, 8, 9, 1); ctx.fillRect(12, 5, 1, 4);
    ctx.fillRect(5, 8, 1, 4); ctx.fillRect(0, 12, 6, 1);
    ctx.fillRect(12, 9, 1, 4); ctx.fillRect(5, 12, 8, 1);
    ctx.fillRect(12, 13, 4, 1);
    return c;
  }

  function makeBrick() {
    const c = createCanvas();
    const ctx = c.getContext('2d');
    // Base
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        const n = noise(x, y, 13) * 20;
        drawPixel(ctx, x, y, 150 + n, 90 + n, 70 + n);
      }
    }
    // Mortar lines
    ctx.fillStyle = 'rgb(200,195,180)';
    for (let row = 0; row < 4; row++) {
      ctx.fillRect(0, row * 4, SIZE, 1);
    }
    ctx.fillRect(0, 0, 1, 4);
    ctx.fillRect(8, 0, 1, 4);
    ctx.fillRect(4, 4, 1, 4);
    ctx.fillRect(12, 4, 1, 4);
    ctx.fillRect(0, 8, 1, 4);
    ctx.fillRect(8, 8, 1, 4);
    ctx.fillRect(4, 12, 1, 4);
    ctx.fillRect(12, 12, 1, 4);
    return c;
  }

  function canvasToTexture(canvas) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function init() {
    textures.grass_top = canvasToTexture(makeGrass());
    textures.grass_side = canvasToTexture(makeGrassSide());
    textures.dirt = canvasToTexture(makeDirt());
    textures.stone = canvasToTexture(makeStone());
    textures.sand = canvasToTexture(makeSand());
    textures.wood_side = canvasToTexture(makeWood());
    textures.wood_top = canvasToTexture(makeWoodTop());
    textures.leaves = canvasToTexture(makeLeaves());
    textures.water = canvasToTexture(makeWater());
    textures.bedrock = canvasToTexture(makeBedrock());
    textures.planks = canvasToTexture(makePlanks());
    textures.cobblestone = canvasToTexture(makeCobblestone());
    textures.brick = canvasToTexture(makeBrick());
  }

  function get(name) {
    return textures[name];
  }

  // Get a small preview canvas for the hotbar
  function getPreviewCanvas(blockType) {
    const faces = BlockDefs.getFaces(blockType);
    // Return the side texture canvas or top
    const name = faces ? faces[2] : blockType; // side face
    switch (name) {
      case 'grass_side': return makeGrassSide();
      case 'dirt': return makeDirt();
      case 'stone': return makeStone();
      case 'sand': return makeSand();
      case 'wood_side': return makeWood();
      case 'wood_top': return makeWoodTop();
      case 'leaves': return makeLeaves();
      case 'water': return makeWater();
      case 'bedrock': return makeBedrock();
      case 'planks': return makePlanks();
      case 'cobblestone': return makeCobblestone();
      case 'brick': return makeBrick();
      case 'grass_top': return makeGrass();
      default: return makeStone();
    }
  }

  return { init, get, getPreviewCanvas };
})();
