SOL — ANIMATED SUN

Open Sun_Viewer.html directly in a modern WebGL 2 browser. No server, network connection, installation or external assets are required. Drag to orbit; scroll to zoom. Controls: play/pause, reset, speed, corona intensity and embedded GLB download. Reduced-motion preferences start the animation paused.

Sun_Animated.glb includes a vertex-colored solar sphere and 28 three-strand prominence loops. A 32-second glTF animation rotates the assembly and animates the prominence meshes using morph targets. Import into Blender with File > Import > glTF 2.0, then play the timeline. In Three.js, use GLTFLoader and AnimationMixer, play gltf.animations[0], and update the mixer each frame. Some viewers require explicitly starting animations.

The HTML adds procedural surface turbulence and a corona shader. Those custom shader effects are NOT part of the portable GLB. The GLB contains animated flame geometry and a static granulated surface. It uses KHR_materials_unlit for a luminous appearance; external applications can add bloom for stronger glow.

This is a stylized procedural visualization, not NASA imagery or a simulation of solar physics. Orange color, flame scale, loop movement and rotation speed are artistic choices. Model radius = 1 unit; Y is the rotation axis. All geometry, colors and animation data were generated procedurally; no external image assets are required.

Rebuild: install numpy and run python build_sun.py alongside viewer_template.html. Output: GLB and self-contained HTML.
