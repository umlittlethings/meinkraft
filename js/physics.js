// Simple AABB physics for the player
const Physics = (() => {
  const GRAVITY = -25;
  const JUMP_FORCE = 9;
  const PLAYER_WIDTH = 0.6;
  const PLAYER_HEIGHT = 1.8;
  const PLAYER_EYE_HEIGHT = 1.62;

  function collides(x, y, z) {
    // Check all blocks the player AABB overlaps
    const hw = PLAYER_WIDTH / 2;
    const minX = Math.floor(x - hw);
    const maxX = Math.floor(x + hw);
    const minY = Math.floor(y);
    const maxY = Math.floor(y + PLAYER_HEIGHT);
    const minZ = Math.floor(z - hw);
    const maxZ = Math.floor(z + hw);

    for (let bx = minX; bx <= maxX; bx++) {
      for (let by = minY; by <= maxY; by++) {
        for (let bz = minZ; bz <= maxZ; bz++) {
          const block = World.getBlock(bx, by, bz);
          if (BlockDefs.isSolid(block)) {
            // AABB overlap check
            if (x + hw > bx && x - hw < bx + 1 &&
                y + PLAYER_HEIGHT > by && y < by + 1 &&
                z + hw > bz && z - hw < bz + 1) {
              return true;
            }
          }
        }
      }
    }
    return false;
  }

  function moveAxis(pos, vel, axis, dt) {
    const delta = vel[axis] * dt;
    const newPos = { ...pos };
    newPos[axis] += delta;

    if (!collides(newPos.x, newPos.y, newPos.z)) {
      pos[axis] = newPos[axis];
      return false;
    } else {
      vel[axis] = 0;
      return true;
    }
  }

  function update(pos, vel, dt) {
    // Apply gravity
    vel.y += GRAVITY * dt;

    // Move each axis independently for proper sliding
    moveAxis(pos, vel, 'x', dt);
    const hitY = moveAxis(pos, vel, 'y', dt);
    moveAxis(pos, vel, 'z', dt);

    const onGround = hitY && vel.y === 0 && pos.y === pos.y; // hit ground
    // More reliable ground check
    const grounded = collides(pos.x, pos.y - 0.05, pos.z);

    return { grounded };
  }

  return { update, JUMP_FORCE, PLAYER_EYE_HEIGHT, PLAYER_HEIGHT, PLAYER_WIDTH };
})();
