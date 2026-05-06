// World generation and chunk management
const World = (() => {
  const CHUNK_SIZE = 16;
  const WORLD_HEIGHT = 64;
  const SEA_LEVEL = 20;
  const RENDER_DISTANCE = 4;

  const chunks = {};
  const chunkMeshes = {};
  let scene = null;

  function init(sceneRef) {
    scene = sceneRef;
  }

  function chunkKey(cx, cz) {
    return `${cx},${cz}`;
  }

  // Simple 2D noise for terrain
  function hash(x, y) {
    let n = x * 374761393 + y * 668265263;
    n = (n ^ (n >> 13)) * 1274126177;
    return (n ^ (n >> 16)) / 2147483648;
  }

  function smoothNoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function octaveNoise(x, y, octaves, persistence, scale) {
    let total = 0, frequency = scale, amplitude = 1, maxVal = 0;
    for (let i = 0; i < octaves; i++) {
      total += smoothNoise(x * frequency, y * frequency) * amplitude;
      maxVal += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }
    return total / maxVal;
  }

  function getHeight(wx, wz) {
    const h1 = octaveNoise(wx, wz, 6, 0.5, 0.01) * 20;
    const h2 = octaveNoise(wx + 500, wz + 500, 4, 0.5, 0.005) * 15;
    return Math.floor(SEA_LEVEL + h1 + h2);
  }

  function shouldPlaceTree(wx, wz) {
    const v = hash(wx * 13.7, wz * 17.3);
    return v > 0.97;
  }

  function generateChunk(cx, cz) {
    const key = chunkKey(cx, cz);
    if (chunks[key]) return chunks[key];

    const data = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);
    const BT = BlockDefs.BLOCK_TYPES;

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx = cx * CHUNK_SIZE + lx;
        const wz = cz * CHUNK_SIZE + lz;
        const height = getHeight(wx, wz);

        for (let y = 0; y < WORLD_HEIGHT; y++) {
          let block = BT.AIR;
          if (y === 0) {
            block = BT.BEDROCK;
          } else if (y < height - 4) {
            block = BT.STONE;
          } else if (y < height - 1) {
            block = height < SEA_LEVEL + 2 ? BT.SAND : BT.DIRT;
          } else if (y === height - 1) {
            block = height < SEA_LEVEL + 2 ? BT.SAND : BT.GRASS;
          } else if (y < SEA_LEVEL && y >= height) {
            block = BT.WATER;
          }
          data[lx * WORLD_HEIGHT * CHUNK_SIZE + y * CHUNK_SIZE + lz] = block;
        }
      }
    }

    chunks[key] = data;

    // Place trees (after chunk data exists)
    for (let lx = 2; lx < CHUNK_SIZE - 2; lx++) {
      for (let lz = 2; lz < CHUNK_SIZE - 2; lz++) {
        const wx = cx * CHUNK_SIZE + lx;
        const wz = cz * CHUNK_SIZE + lz;
        const height = getHeight(wx, wz);
        if (height >= SEA_LEVEL + 2 && shouldPlaceTree(wx, wz)) {
          placeTree(data, lx, height, lz);
        }
      }
    }

    return data;
  }

  function placeTree(data, lx, groundY, lz) {
    const BT = BlockDefs.BLOCK_TYPES;
    const trunkHeight = 5;

    // Trunk
    for (let i = 0; i < trunkHeight; i++) {
      const y = groundY + i;
      if (y < WORLD_HEIGHT) {
        setLocal(data, lx, y, lz, BT.WOOD);
      }
    }

    // Leaves
    const leafStart = groundY + 3;
    for (let dy = 0; dy < 3; dy++) {
      const radius = dy === 2 ? 1 : 2;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx === 0 && dz === 0 && dy < 2) continue; // trunk space
          const nx = lx + dx, ny = leafStart + dy, nz = lz + dz;
          if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && ny < WORLD_HEIGHT) {
            if (getLocal(data, nx, ny, nz) === BT.AIR) {
              setLocal(data, nx, ny, nz, BT.LEAVES);
            }
          }
        }
      }
    }
  }

  function getLocal(data, lx, y, lz) {
    if (lx < 0 || lx >= CHUNK_SIZE || y < 0 || y >= WORLD_HEIGHT || lz < 0 || lz >= CHUNK_SIZE) return 0;
    return data[lx * WORLD_HEIGHT * CHUNK_SIZE + y * CHUNK_SIZE + lz];
  }

  function setLocal(data, lx, y, lz, val) {
    if (lx < 0 || lx >= CHUNK_SIZE || y < 0 || y >= WORLD_HEIGHT || lz < 0 || lz >= CHUNK_SIZE) return;
    data[lx * WORLD_HEIGHT * CHUNK_SIZE + y * CHUNK_SIZE + lz] = val;
  }

  function getBlock(wx, wy, wz) {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const key = chunkKey(cx, cz);
    const data = chunks[key];
    if (!data) return 0;
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    if (wy < 0 || wy >= WORLD_HEIGHT) return 0;
    return data[lx * WORLD_HEIGHT * CHUNK_SIZE + wy * CHUNK_SIZE + lz];
  }

  function setBlock(wx, wy, wz, type) {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const key = chunkKey(cx, cz);
    let data = chunks[key];
    if (!data) return;
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    if (wy < 0 || wy >= WORLD_HEIGHT) return;
    data[lx * WORLD_HEIGHT * CHUNK_SIZE + wy * CHUNK_SIZE + lz] = type;
    rebuildChunkMesh(cx, cz);
    // Rebuild neighbors if on edge
    if (lx === 0) rebuildChunkMesh(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) rebuildChunkMesh(cx + 1, cz);
    if (lz === 0) rebuildChunkMesh(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) rebuildChunkMesh(cx, cz + 1);
  }

  // Build mesh for a chunk using greedy-ish face merging
  function buildChunkMesh(cx, cz) {
    const key = chunkKey(cx, cz);
    const data = chunks[key];
    if (!data) return null;

    // Group faces by texture
    const facesByTexture = {};

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let y = 0; y < WORLD_HEIGHT; y++) {
        for (let lz = 0; lz < CHUNK_SIZE; lz++) {
          const block = getLocal(data, lx, y, lz);
          if (block === BlockDefs.BLOCK_TYPES.AIR) continue;
          if (block === BlockDefs.BLOCK_TYPES.WATER) continue; // skip water mesh for now

          const faces = BlockDefs.getFaces(block);
          if (!faces) continue;

          const wx = cx * CHUNK_SIZE + lx;
          const wz = cz * CHUNK_SIZE + lz;

          // Check 6 neighbors
          const neighbors = [
            [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]
          ];

          for (let f = 0; f < 6; f++) {
            const [dx, dy, dz] = neighbors[f];
            const nx = wx + dx, ny = y + dy, nz = wz + dz;
            const neighbor = getBlock(nx, ny, nz);

            if (BlockDefs.isTransparent(neighbor) && neighbor !== block) {
              const texName = faces[f];
              if (!facesByTexture[texName]) facesByTexture[texName] = [];
              facesByTexture[texName].push({ x: lx, y, z: lz, face: f });
            }
          }
        }
      }
    }

    const meshGroup = new THREE.Group();
    meshGroup.position.set(cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE);

    for (const texName in facesByTexture) {
      const faceList = facesByTexture[texName];
      const positions = [];
      const uvs = [];
      const indices = [];

      for (const { x, y, z, face } of faceList) {
        const vi = positions.length / 3;
        const verts = getFaceVertices(x, y, z, face);
        positions.push(...verts);
        uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
        indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3);
      }

      if (positions.length === 0) continue;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mat = new THREE.MeshLambertMaterial({
        map: TextureManager.get(texName),
        transparent: texName === 'leaves',
        alphaTest: texName === 'leaves' ? 0.5 : 0,
        side: texName === 'leaves' ? THREE.DoubleSide : THREE.FrontSide,
      });

      meshGroup.add(new THREE.Mesh(geo, mat));
    }

    return meshGroup;
  }

  function getFaceVertices(x, y, z, face) {
    // Returns 4 vertices for a face — CCW winding facing outward
    switch (face) {
      case 0: // +x (right)
        return [x+1,y,z+1, x+1,y,z, x+1,y+1,z, x+1,y+1,z+1];
      case 1: // -x (left)
        return [x,y,z, x,y,z+1, x,y+1,z+1, x,y+1,z];
      case 2: // +y (top)
        return [x,y+1,z+1, x+1,y+1,z+1, x+1,y+1,z, x,y+1,z];
      case 3: // -y (bottom)
        return [x,y,z, x+1,y,z, x+1,y,z+1, x,y,z+1];
      case 4: // +z (front)
        return [x+1,y,z+1, x,y,z+1, x,y+1,z+1, x+1,y+1,z+1];
      case 5: // -z (back)
        return [x,y,z, x+1,y,z, x+1,y+1,z, x,y+1,z];
    }
  }

  function rebuildChunkMesh(cx, cz) {
    const key = chunkKey(cx, cz);
    if (!chunks[key]) return;

    // Remove old mesh
    if (chunkMeshes[key]) {
      scene.remove(chunkMeshes[key]);
      disposeGroup(chunkMeshes[key]);
      delete chunkMeshes[key];
    }

    const mesh = buildChunkMesh(cx, cz);
    if (mesh) {
      scene.add(mesh);
      chunkMeshes[key] = mesh;
    }
  }

  function disposeGroup(group) {
    group.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
    });
  }

  function updateChunks(playerX, playerZ) {
    const pcx = Math.floor(playerX / CHUNK_SIZE);
    const pcz = Math.floor(playerZ / CHUNK_SIZE);

    const needed = new Set();

    for (let dx = -RENDER_DISTANCE; dx <= RENDER_DISTANCE; dx++) {
      for (let dz = -RENDER_DISTANCE; dz <= RENDER_DISTANCE; dz++) {
        const cx = pcx + dx, cz = pcz + dz;
        const key = chunkKey(cx, cz);
        needed.add(key);

        if (!chunks[key]) {
          generateChunk(cx, cz);
          rebuildChunkMesh(cx, cz);
        }
      }
    }

    // Remove far chunks
    for (const key in chunkMeshes) {
      if (!needed.has(key)) {
        scene.remove(chunkMeshes[key]);
        disposeGroup(chunkMeshes[key]);
        delete chunkMeshes[key];
        delete chunks[key];
      }
    }
  }

  function getSpawnHeight(wx, wz) {
    const h = getHeight(wx, wz);
    return Math.max(h, SEA_LEVEL) + 2;
  }

  return {
    init, getBlock, setBlock, updateChunks, getSpawnHeight,
    CHUNK_SIZE, WORLD_HEIGHT, SEA_LEVEL
  };
})();
