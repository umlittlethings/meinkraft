// Main game loop and initialization
(function () {
  console.log('Main.js loaded, starting initialization...');
  
  // Check if required modules exist
  if (typeof TextureManager === 'undefined') {
    console.error('TextureManager not found - check if textures.js is loaded');
    return;
  }
  if (typeof World === 'undefined') {
    console.error('World not found - check if world.js is loaded');
    return;
  }
  if (typeof Player === 'undefined') {
    console.error('Player not found - check if player.js is loaded');
    return;
  }
  if (typeof Mobs === 'undefined') {
    console.error('Mobs not found - check if mobs.js is loaded');
    return;
  }
  if (typeof THREE === 'undefined') {
    console.error('THREE.js not found - check if Three.js CDN link is correct');
    return;
  }
  
  console.log('✓ All modules found, starting Three.js scene setup...');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 40, 70);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.body.appendChild(renderer.domElement);

  // Lighting
  const ambient = new THREE.AmbientLight(0xccccff, 0.6);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(50, 100, 30);
  scene.add(sun);

  // Hemisphere light for sky/ground color
  const hemi = new THREE.HemisphereLight(0x87CEEB, 0x556B2F, 0.3);
  scene.add(hemi);

  // Init systems
  try {
    console.log('Initializing TextureManager...');
    TextureManager.init();
    console.log('✓ TextureManager initialized');
  } catch(e) { console.error('TextureManager init failed:', e); }
  
  try {
    console.log('Initializing World...');
    World.init(scene);
    console.log('✓ World initialized');
  } catch(e) { console.error('World init failed:', e); }
  
  try {
    console.log('Initializing Player...');
    Player.init(camera);
    console.log('✓ Player initialized');
  } catch(e) { console.error('Player init failed:', e); }
  
  try {
    console.log('Initializing Mobs...');
    Mobs.init(scene);
    console.log('✓ Mobs initialized');
  } catch(e) { console.error('Mobs init failed:', e); }

  // Pointer lock
  const blocker = document.getElementById('blocker');
  const crosshair = document.getElementById('crosshair');
  const hotbar = document.getElementById('hotbar');
  const debug = document.getElementById('debug');

  blocker.addEventListener('click', () => {
    console.log('Click detected on blocker');
    renderer.domElement.requestPointerLock = renderer.domElement.requestPointerLock || 
                                              renderer.domElement.mozRequestPointerLock;
    if (renderer.domElement.requestPointerLock) {
      renderer.domElement.requestPointerLock();
      console.log('Pointer lock requested');
    } else {
      console.error('Pointer lock not supported');
    }
  });

  document.addEventListener('pointerlockchange', () => {
    console.log('Pointer lock change detected');
    const isLocked = document.pointerLockElement === renderer.domElement;
    console.log('Is locked:', isLocked);
    Player.setLocked(isLocked);
    blocker.classList.toggle('hidden', isLocked);
    crosshair.classList.toggle('hidden', !isLocked);
    hotbar.classList.toggle('hidden', !isLocked);
    debug.classList.toggle('hidden', !isLocked);
  });

  document.addEventListener('pointerlockerror', () => {
    console.error('Pointer lock failed');
  });

  // Prevent context menu
  renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Game loop
  let lastTime = performance.now();
  let frameCount = 0;
  let fps = 0;
  let fpsTime = 0;

  function gameLoop(time) {
    requestAnimationFrame(gameLoop);

    const dt = Math.min((time - lastTime) / 1000, 0.05); // cap dt
    lastTime = time;

    // FPS counter
    frameCount++;
    fpsTime += dt;
    if (fpsTime >= 1) {
      fps = frameCount;
      frameCount = 0;
      fpsTime = 0;
    }

    Player.update(dt);
    Mobs.update(dt, Player.getPos());

    // Debug info
    const p = Player.getPos();
    debug.textContent = `FPS: ${fps} | XYZ: ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)}`;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(gameLoop);
  console.log('✓ Game loop started successfully');
})();
