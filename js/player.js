// Player controller with first-person camera
const Player = (() => {
  let camera, yaw = 0, pitch = 0;
  const pos = { x: 0, y: 0, z: 0 };
  const vel = { x: 0, y: 0, z: 0 };
  let grounded = false;
  let selectedSlot = 0;
  let locked = false;

  const keys = {};
  const WALK_SPEED = 4.3;
  const SPRINT_SPEED = 5.6;

  function init(cam) {
    camera = cam;
    pos.x = 8;
    pos.z = 8;
    pos.y = World.getSpawnHeight(8, 8);

    document.addEventListener('keydown', e => {
      keys[e.code] = true;
      // Number keys for hotbar
      if (e.code >= 'Digit1' && e.code <= 'Digit9') {
        selectedSlot = parseInt(e.code.charAt(5)) - 1;
        updateHotbar();
      }
    });
    document.addEventListener('keyup', e => { keys[e.code] = false; });
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mousedown', onMouseDown);

    setupHotbar();
  }

  function onMouseMove(e) {
    if (!locked) return;
    yaw -= e.movementX * 0.002;
    pitch -= e.movementY * 0.002;
    pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, pitch));
  }

  function onMouseDown(e) {
    if (!locked) return;
    e.preventDefault();
    if (e.button === 0) breakBlock();
    else if (e.button === 2) placeBlock();
  }

  function raycast(maxDist) {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));

    const eyePos = new THREE.Vector3(pos.x, pos.y + Physics.PLAYER_EYE_HEIGHT, pos.z);
    const step = 0.05;
    const point = eyePos.clone();
    let prevBlock = null;

    for (let d = 0; d < maxDist; d += step) {
      point.copy(eyePos).addScaledVector(dir, d);
      const bx = Math.floor(point.x);
      const by = Math.floor(point.y);
      const bz = Math.floor(point.z);

      const block = World.getBlock(bx, by, bz);
      if (BlockDefs.isSolid(block)) {
        return { x: bx, y: by, z: bz, block, prev: prevBlock };
      }
      prevBlock = { x: bx, y: by, z: bz };
    }
    return null;
  }

  function breakBlock() {
    const hit = raycast(6);
    if (hit && hit.block !== BlockDefs.BLOCK_TYPES.BEDROCK) {
      World.setBlock(hit.x, hit.y, hit.z, BlockDefs.BLOCK_TYPES.AIR);
    }
  }

  function placeBlock() {
    const hit = raycast(6);
    if (hit && hit.prev) {
      const blockType = BlockDefs.HOTBAR_BLOCKS[selectedSlot];
      // Don't place inside the player
      const hw = Physics.PLAYER_WIDTH / 2;
      const px = hit.prev.x, py = hit.prev.y, pz = hit.prev.z;
      if (pos.x + hw > px && pos.x - hw < px + 1 &&
          pos.y + Physics.PLAYER_HEIGHT > py && pos.y < py + 1 &&
          pos.z + hw > pz && pos.z - hw < pz + 1) {
        return;
      }
      World.setBlock(px, py, pz, blockType);
    }
  }

  function update(dt) {
    // Movement
    const sprint = keys['ShiftLeft'] || keys['ShiftRight'];
    const speed = sprint ? SPRINT_SPEED : WALK_SPEED;

    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    const move = new THREE.Vector3(0, 0, 0);
    if (keys['KeyW']) move.add(forward);
    if (keys['KeyS']) move.sub(forward);
    if (keys['KeyD']) move.add(right);
    if (keys['KeyA']) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
    }

    vel.x = move.x;
    vel.z = move.z;

    // Jump
    if ((keys['Space']) && grounded) {
      vel.y = Physics.JUMP_FORCE;
    }

    // Physics
    const result = Physics.update(pos, vel, dt);
    grounded = result.grounded;

    // Update camera
    camera.position.set(pos.x, pos.y + Physics.PLAYER_EYE_HEIGHT, pos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    // Update chunks around player
    World.updateChunks(pos.x, pos.z);
  }

  function setupHotbar() {
    const hotbar = document.getElementById('hotbar');
    for (let i = 0; i < BlockDefs.HOTBAR_BLOCKS.length; i++) {
      const slot = document.createElement('div');
      slot.className = 'hotbar-slot' + (i === 0 ? ' active' : '');
      const preview = TextureManager.getPreviewCanvas(BlockDefs.HOTBAR_BLOCKS[i]);
      slot.appendChild(preview);
      hotbar.appendChild(slot);
    }
  }

  function updateHotbar() {
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((s, i) => s.classList.toggle('active', i === selectedSlot));
  }

  function setLocked(val) {
    locked = val;
  }

  function getPos() { return pos; }

  return { init, update, setLocked, getPos };
})();
