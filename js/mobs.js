// Mob/NPC system — Creepers, Pigs, Sheep that wander the world
const Mobs = (() => {
  const entities = [];
  let scene = null;
  const MAX_MOBS = 30;
  const SPAWN_RADIUS = 40;
  const DESPAWN_RADIUS = 60;
  const MOB_TYPES = ['pig', 'sheep', 'creeper'];

  function init(sceneRef) {
    scene = sceneRef;
  }

  // --- Geometry builders ---

  function makeBoxMesh(w, h, d, color) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshLambertMaterial({ color });
    return new THREE.Mesh(geo, mat);
  }

  function buildPig() {
    const group = new THREE.Group();

    // Body
    const body = makeBoxMesh(0.75, 0.5, 0.45, 0xE8A0A0);
    body.position.set(0, 0.45, 0);
    group.add(body);

    // Head
    const head = makeBoxMesh(0.4, 0.4, 0.4, 0xF0B0B0);
    head.position.set(0.45, 0.55, 0);
    group.add(head);

    // Snout
    const snout = makeBoxMesh(0.15, 0.12, 0.2, 0xE89090);
    snout.position.set(0.65, 0.5, 0);
    group.add(snout);

    // Eyes
    const eyeL = makeBoxMesh(0.06, 0.06, 0.06, 0x222222);
    eyeL.position.set(0.62, 0.62, 0.12);
    group.add(eyeL);
    const eyeR = makeBoxMesh(0.06, 0.06, 0.06, 0x222222);
    eyeR.position.set(0.62, 0.62, -0.12);
    group.add(eyeR);

    // Legs
    const legPositions = [
      [0.22, 0.1, 0.15], [0.22, 0.1, -0.15],
      [-0.22, 0.1, 0.15], [-0.22, 0.1, -0.15]
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = makeBoxMesh(0.15, 0.2, 0.15, 0xE89090);
      leg.position.set(lx, ly, lz);
      group.add(leg);
    });

    return group;
  }

  function buildSheep() {
    const group = new THREE.Group();

    // Woolly body
    const body = makeBoxMesh(0.8, 0.6, 0.55, 0xEEEEEE);
    body.position.set(0, 0.5, 0);
    group.add(body);

    // Head
    const head = makeBoxMesh(0.35, 0.35, 0.35, 0xCCCCCC);
    head.position.set(0.5, 0.55, 0);
    group.add(head);

    // Eyes
    const eyeL = makeBoxMesh(0.06, 0.06, 0.06, 0x222222);
    eyeL.position.set(0.65, 0.6, 0.1);
    group.add(eyeL);
    const eyeR = makeBoxMesh(0.06, 0.06, 0.06, 0x222222);
    eyeR.position.set(0.65, 0.6, -0.1);
    group.add(eyeR);

    // Legs
    const legPositions = [
      [0.25, 0.12, 0.18], [0.25, 0.12, -0.18],
      [-0.25, 0.12, 0.18], [-0.25, 0.12, -0.18]
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = makeBoxMesh(0.12, 0.25, 0.12, 0xAAAAAA);
      leg.position.set(lx, ly, lz);
      group.add(leg);
    });

    return group;
  }

  function buildCreeper() {
    const group = new THREE.Group();

    // Body
    const body = makeBoxMesh(0.4, 0.7, 0.4, 0x4CAF50);
    body.position.set(0, 0.75, 0);
    group.add(body);

    // Head
    const head = makeBoxMesh(0.45, 0.45, 0.45, 0x5CBF60);
    head.position.set(0, 1.32, 0);
    group.add(head);

    // Face — dark pixels for the iconic creeper face
    const faceColor = 0x1A1A1A;
    // Eyes
    const eyeL = makeBoxMesh(0.1, 0.1, 0.05, faceColor);
    eyeL.position.set(-0.1, 1.4, 0.23);
    group.add(eyeL);
    const eyeR = makeBoxMesh(0.1, 0.1, 0.05, faceColor);
    eyeR.position.set(0.1, 1.4, 0.23);
    group.add(eyeR);

    // Mouth
    const mouthTop = makeBoxMesh(0.08, 0.08, 0.05, faceColor);
    mouthTop.position.set(0, 1.28, 0.23);
    group.add(mouthTop);
    const mouthL = makeBoxMesh(0.08, 0.12, 0.05, faceColor);
    mouthL.position.set(-0.08, 1.2, 0.23);
    group.add(mouthL);
    const mouthR = makeBoxMesh(0.08, 0.12, 0.05, faceColor);
    mouthR.position.set(0.08, 1.2, 0.23);
    group.add(mouthR);

    // Legs (4 short ones)
    const legPositions = [
      [0.12, 0.15, 0.12], [0.12, 0.15, -0.12],
      [-0.12, 0.15, 0.12], [-0.12, 0.15, -0.12]
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = makeBoxMesh(0.18, 0.3, 0.18, 0x3E9B42);
      leg.position.set(lx, ly, lz);
      group.add(leg);
    });

    return group;
  }

  function buildMobModel(type) {
    switch (type) {
      case 'pig': return buildPig();
      case 'sheep': return buildSheep();
      case 'creeper': return buildCreeper();
    }
  }

  // --- AI & Spawning ---

  function spawnMob(playerPos) {
    if (entities.length >= MAX_MOBS) return;

    const angle = Math.random() * Math.PI * 2;
    const dist = 15 + Math.random() * (SPAWN_RADIUS - 15);
    const wx = Math.floor(playerPos.x + Math.cos(angle) * dist);
    const wz = Math.floor(playerPos.z + Math.sin(angle) * dist);

    // Find ground level
    let groundY = -1;
    for (let y = World.WORLD_HEIGHT - 1; y >= 0; y--) {
      if (BlockDefs.isSolid(World.getBlock(wx, y, wz))) {
        groundY = y + 1;
        break;
      }
    }
    if (groundY < World.SEA_LEVEL || groundY < 0) return; // Don't spawn in water or void

    // Check there's space (2 blocks of air above ground)
    if (BlockDefs.isSolid(World.getBlock(wx, groundY, wz))) return;
    if (BlockDefs.isSolid(World.getBlock(wx, groundY + 1, wz))) return;

    const type = MOB_TYPES[Math.floor(Math.random() * MOB_TYPES.length)];
    const model = buildMobModel(type);
    model.position.set(wx + 0.5, groundY, wz + 0.5);
    scene.add(model);

    entities.push({
      type,
      model,
      x: wx + 0.5,
      y: groundY,
      z: wz + 0.5,
      vx: 0,
      vz: 0,
      targetYaw: Math.random() * Math.PI * 2,
      yaw: Math.random() * Math.PI * 2,
      moveTimer: Math.random() * 3,
      idleTimer: 0,
      state: 'idle', // idle, walking
      speed: type === 'creeper' ? 1.2 : 1.5,
      animTime: 0,
    });
  }

  function update(dt, playerPos) {
    // Spawn check
    if (entities.length < MAX_MOBS && Math.random() < 0.02) {
      spawnMob(playerPos);
    }

    for (let i = entities.length - 1; i >= 0; i--) {
      const mob = entities[i];

      // Despawn if too far
      const dx = mob.x - playerPos.x;
      const dz = mob.z - playerPos.z;
      const distSq = dx * dx + dz * dz;
      if (distSq > DESPAWN_RADIUS * DESPAWN_RADIUS) {
        scene.remove(mob.model);
        disposeMob(mob);
        entities.splice(i, 1);
        continue;
      }

      // AI state machine
      updateAI(mob, dt, playerPos);

      // Movement
      updateMovement(mob, dt);

      // Animation
      updateAnimation(mob, dt);

      // Update model position and rotation
      mob.model.position.set(mob.x, mob.y, mob.z);
      mob.model.rotation.y = mob.yaw;
    }
  }

  function updateAI(mob, dt, playerPos) {
    if (mob.state === 'idle') {
      mob.idleTimer -= dt;
      if (mob.idleTimer <= 0) {
        mob.state = 'walking';
        mob.targetYaw = Math.random() * Math.PI * 2;
        mob.moveTimer = 2 + Math.random() * 4;
      }

      // Creepers chase the player if close
      if (mob.type === 'creeper') {
        const dx = playerPos.x - mob.x;
        const dz = playerPos.z - mob.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 15) {
          mob.targetYaw = Math.atan2(dx, dz);
          mob.state = 'walking';
          mob.moveTimer = 1;
          mob.speed = 2.5;
        } else {
          mob.speed = 1.2;
        }
      }
    } else if (mob.state === 'walking') {
      mob.moveTimer -= dt;
      if (mob.moveTimer <= 0) {
        mob.state = 'idle';
        mob.idleTimer = 1 + Math.random() * 3;
        mob.vx = 0;
        mob.vz = 0;
      }

      // Creeper keeps tracking player
      if (mob.type === 'creeper') {
        const dx = playerPos.x - mob.x;
        const dz = playerPos.z - mob.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 15) {
          mob.targetYaw = Math.atan2(dx, dz);
          mob.speed = 2.5;
        }
      }
    }
  }

  function updateMovement(mob, dt) {
    // Smooth yaw rotation
    let yawDiff = mob.targetYaw - mob.yaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    mob.yaw += yawDiff * dt * 3;

    if (mob.state === 'walking') {
      mob.vx = Math.sin(mob.yaw) * mob.speed;
      mob.vz = Math.cos(mob.yaw) * mob.speed;
    }

    // Apply movement
    const newX = mob.x + mob.vx * dt;
    const newZ = mob.z + mob.vz * dt;

    // Simple ground following + collision
    const bx = Math.floor(newX);
    const bz = Math.floor(newZ);
    const curY = Math.floor(mob.y);

    // Check if can walk forward
    const blockAhead = World.getBlock(bx, curY, bz);
    const blockAbove = World.getBlock(bx, curY + 1, bz);

    if (!BlockDefs.isSolid(blockAhead)) {
      mob.x = newX;
      mob.z = newZ;
    } else if (!BlockDefs.isSolid(blockAbove) && BlockDefs.isSolid(blockAhead)) {
      // Step up one block
      mob.x = newX;
      mob.z = newZ;
      mob.y = curY + 1;
    } else {
      // Blocked — turn around
      mob.targetYaw += Math.PI * 0.5 + Math.random() * Math.PI;
      mob.state = 'idle';
      mob.idleTimer = 0.5;
      mob.vx = 0;
      mob.vz = 0;
    }

    // Gravity — find ground
    let groundY = mob.y;
    for (let checkY = Math.floor(mob.y); checkY >= 0; checkY--) {
      if (BlockDefs.isSolid(World.getBlock(Math.floor(mob.x), checkY, Math.floor(mob.z)))) {
        groundY = checkY + 1;
        break;
      }
    }

    // Smooth fall
    if (mob.y > groundY) {
      mob.y = Math.max(groundY, mob.y - 10 * dt);
    } else {
      mob.y = groundY;
    }
  }

  function updateAnimation(mob, dt) {
    if (mob.state === 'walking') {
      mob.animTime += dt * 5;
    } else {
      mob.animTime *= 0.9; // Slow down animation when idle
    }

    // Animate legs (children index 4-7 for most mobs)
    const legStart = mob.type === 'creeper' ? 7 : (mob.type === 'pig' ? 6 : 6);
    const children = mob.model.children;
    const swing = Math.sin(mob.animTime) * 0.4;

    // Legs swing in pairs
    for (let i = legStart; i < children.length; i++) {
      const legIndex = i - legStart;
      const dir = (legIndex % 2 === 0) ? 1 : -1;
      children[i].rotation.x = swing * dir;
    }
  }

  function disposeMob(mob) {
    mob.model.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    });
  }

  function getEntities() {
    return entities;
  }

  return { init, update, getEntities };
})();
