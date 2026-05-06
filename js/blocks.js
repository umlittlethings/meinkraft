// Block type definitions
// Face order: +x, -x, +y, -y, +z, -z (right, left, top, bottom, front, back)
const BlockDefs = (() => {
  const BLOCK_TYPES = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    SAND: 4,
    WOOD: 5,
    LEAVES: 6,
    WATER: 7,
    BEDROCK: 8,
    PLANKS: 9,
    COBBLESTONE: 10,
    BRICK: 11,
  };

  // Texture faces: [+x, -x, +y, -y, +z, -z]
  const BLOCK_FACES = {
    [BLOCK_TYPES.GRASS]: ['grass_side', 'grass_side', 'grass_top', 'dirt', 'grass_side', 'grass_side'],
    [BLOCK_TYPES.DIRT]: ['dirt', 'dirt', 'dirt', 'dirt', 'dirt', 'dirt'],
    [BLOCK_TYPES.STONE]: ['stone', 'stone', 'stone', 'stone', 'stone', 'stone'],
    [BLOCK_TYPES.SAND]: ['sand', 'sand', 'sand', 'sand', 'sand', 'sand'],
    [BLOCK_TYPES.WOOD]: ['wood_side', 'wood_side', 'wood_top', 'wood_top', 'wood_side', 'wood_side'],
    [BLOCK_TYPES.LEAVES]: ['leaves', 'leaves', 'leaves', 'leaves', 'leaves', 'leaves'],
    [BLOCK_TYPES.WATER]: ['water', 'water', 'water', 'water', 'water', 'water'],
    [BLOCK_TYPES.BEDROCK]: ['bedrock', 'bedrock', 'bedrock', 'bedrock', 'bedrock', 'bedrock'],
    [BLOCK_TYPES.PLANKS]: ['planks', 'planks', 'planks', 'planks', 'planks', 'planks'],
    [BLOCK_TYPES.COBBLESTONE]: ['cobblestone', 'cobblestone', 'cobblestone', 'cobblestone', 'cobblestone', 'cobblestone'],
    [BLOCK_TYPES.BRICK]: ['brick', 'brick', 'brick', 'brick', 'brick', 'brick'],
  };

  const HOTBAR_BLOCKS = [
    BLOCK_TYPES.GRASS,
    BLOCK_TYPES.DIRT,
    BLOCK_TYPES.STONE,
    BLOCK_TYPES.COBBLESTONE,
    BLOCK_TYPES.WOOD,
    BLOCK_TYPES.PLANKS,
    BLOCK_TYPES.BRICK,
    BLOCK_TYPES.SAND,
    BLOCK_TYPES.LEAVES,
  ];

  function isSolid(type) {
    return type !== BLOCK_TYPES.AIR && type !== BLOCK_TYPES.WATER;
  }

  function isTransparent(type) {
    return type === BLOCK_TYPES.AIR || type === BLOCK_TYPES.WATER || type === BLOCK_TYPES.LEAVES;
  }

  function getFaces(type) {
    return BLOCK_FACES[type];
  }

  return { BLOCK_TYPES, BLOCK_FACES, HOTBAR_BLOCKS, isSolid, isTransparent, getFaces };
})();
