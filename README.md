# Meinkraft

A Minecraft-inspired 3D voxel game built with **Three.js**, featuring block building, exploration, and interactive gameplay mechanics.

## 🎮 Features

- **3D Voxel World**: Generate and explore an infinite voxel-based world
- **Block Building System**: Place and destroy blocks to create structures
- **Player Movement**: Smooth first-person camera controls with physics-based movement
- **Mob System**: Interactive AI creatures roaming the world
- **Texture Management**: Custom block textures and visual effects
- **Physics Engine**: Collision detection and gravity simulation
- **Hotbar System**: Quick access to different block types
- **Crosshair & UI**: Intuitive interface for gameplay
- **Day/Night Cycle**: Dynamic lighting with hemisphere lighting system

## 📋 Project Structure

```
meinkraft/
├── index.html              # Main HTML entry point
├── README.md              # This file
└── js/
    ├── main.js            # Game loop and initialization
    ├── player.js          # Player mechanics and camera control
    ├── world.js           # World generation and management
    ├── blocks.js          # Block definitions and interactions
    ├── physics.js         # Physics engine and collision detection
    ├── mobs.js            # AI mob system
    └── textures.js        # Texture manager and rendering
```

## 🚀 Getting Started

### Prerequisites
- A modern web browser with WebGL support
- Three.js library (included in HTML)

### Installation

1. Clone or download the project:
```bash
git clone <repository-url>
cd meinkraft
```

2. Open `index.html` in your web browser:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Or simply open the file directly in your browser
```

3. Click to unlock mouse pointer and start playing!

## 🎮 Controls

| Key | Action |
|-----|--------|
| **WASD** | Move forward/left/backward/right |
| **Space** | Jump |
| **Left Shift** | Sprint (hold) |
| **Left Click** | Break block |
| **Right Click** | Place block |
| **1-9** | Select block from hotbar |
| **Mouse** | Look around (after clicking to unlock) |
| **ESC** | Pause/unlock mouse pointer |

## 📁 File Documentation

### `main.js`
- Scene, camera, and renderer setup with Three.js
- Lighting system (ambient, directional, hemisphere)
- Main game loop and system initialization
- Event listeners for responsive design

### `player.js`
- First-person camera controls
- Player movement and jumping mechanics
- Collision detection with world
- Block interaction (place/destroy)

### `world.js`
- Procedural world generation using perlin noise (if applicable)
- Chunk management and loading/unloading
- Block storage and management
- World rendering and updates

### `blocks.js`
- Block type definitions
- Block properties (solid, textured, etc.)
- Block interaction logic
- Block rendering

### `physics.js`
- Collision detection system
- Gravity and velocity simulation
- Player movement physics
- Raycasting for block interactions

### `mobs.js`
- AI mob spawning and management
- Mob AI behavior (movement, pathfinding)
- Mob-world interaction
- Animation and rendering

### `textures.js`
- Texture loading and caching
- Texture UV mapping for blocks
- Material creation and management
- Texture optimization

## 🛠️ Development

### Adding New Blocks
1. Define block properties in `blocks.js`
2. Add texture in `textures.js`
3. Update block types constants

### Customizing World Generation
- Modify parameters in `world.js`
- Adjust terrain height and features
- Change biome distribution

### Tweaking Physics
- Edit collision detection in `physics.js`
- Adjust gravity and movement speed
- Modify jump height and acceleration

## 🎨 Customization

- **Sky Color**: Edit fog color in `main.js` (default: 0x87CEEB - sky blue)
- **Lighting**: Adjust ambient, sun, and hemisphere light values
- **Draw Distance**: Modify fog far distance in `main.js`
- **Movement Speed**: Update player speed in `player.js`

## ⚡ Performance Tips

- Use `setPixelRatio(1)` for better performance on lower-end devices
- Adjust fog distance for faster rendering
- Optimize chunk size and render distance
- Use WebWorkers for world generation

## 🐛 Known Issues & Future Improvements

- [ ] Implement complete world persistence
- [ ] Add sound effects and music
- [ ] Optimize chunk rendering
- [ ] Add more block types and biomes
- [ ] Implement save/load system
- [ ] Add multiplayer support
- [ ] Better mob AI and pathfinding
- [ ] Combat system

## 📦 Dependencies

- **Three.js** - WebGL 3D library
- **Modern Browser** - ES6 JavaScript support

## 📄 License

This project is provided as-is for educational and personal use.

## 🤝 Contributing

Feel free to fork, modify, and improve the project. Submit pull requests with enhancements!

## 💬 Support

For issues, bugs, or feature requests, please open an issue or contact the developer.

---

**Enjoy building in Meinkraft!** 🎮✨
