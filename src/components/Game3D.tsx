import React, { useEffect, useRef, useCallback } from 'react';
import * as BABYLON from '@babylonjs/core';
import { useGameStore } from '../store/gameStore';
import type { Exhibit } from '../types/game';

const ROOM_BASE_COLORS: Record<string, [number, number, number]> = {
  hall1: [0.1, 0.1, 0.5],
  hall2: [0.05, 0.35, 0.15],
  hall3: [0.25, 0.05, 0.45],
  secret: [0.5, 0.02, 0.02],
};

interface ExhibitMesh { mesh: BABYLON.Mesh; id: string; }

export const Game3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const cameraRef = useRef<BABYLON.UniversalCamera | null>(null);
  const exhibitMeshes = useRef<ExhibitMesh[]>([]);
  const keysRef = useRef<Set<string>>(new Set());
  const playerMeshes = useRef<Map<string, BABYLON.Mesh>>(new Map());
  const glowLayerRef = useRef<BABYLON.GlowLayer | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars

  const {
    exhibits, rooms, lobbyPlayers, player, currentRoomId,
    discoverExhibit, openExhibit, setCurrentRoom, addNotification,
    showSecretRoom, unlockSecretRoom,
  } = useGameStore();

  const clampColor = (r: number, g: number, b: number): BABYLON.Color3 =>
    new BABYLON.Color3(Math.min(1, r), Math.min(1, g), Math.min(1, b));

  const createExhibitMesh = useCallback((
    scene: BABYLON.Scene,
    exhibit: Exhibit,
    offsetX: number
  ) => {
    const px = exhibit.position.x + offsetX;
    const py = exhibit.position.y;
    const pz = exhibit.position.z;

    const base = BABYLON.MeshBuilder.CreateBox(`exhibit_${exhibit.id}`, { width: 0.8, height: 1.0, depth: 0.8 }, scene);
    base.position = new BABYLON.Vector3(px, py + 0.8, pz);
    base.metadata = { exhibitId: exhibit.id };

    const mat = new BABYLON.StandardMaterial(`mat_${exhibit.id}`, scene);
    const glowColor = BABYLON.Color3.FromHexString(exhibit.glowColor);
    mat.diffuseColor = glowColor.scale(0.5);
    mat.emissiveColor = glowColor.scale(0.25);
    base.material = mat;

    // Pedestal
    const ped = BABYLON.MeshBuilder.CreateCylinder(`ped_${exhibit.id}`, { height: 0.8, diameter: 1, tessellation: 12 }, scene);
    ped.position = new BABYLON.Vector3(px, py + 0.05, pz);
    const pedMat = new BABYLON.StandardMaterial(`pedMat_${exhibit.id}`, scene);
    pedMat.diffuseColor = new BABYLON.Color3(0.3, 0.25, 0.2);
    ped.material = pedMat;

    // Glow sphere
    const gs = BABYLON.MeshBuilder.CreateSphere(`gs_${exhibit.id}`, { diameter: 0.25, segments: 8 }, scene);
    gs.position = new BABYLON.Vector3(px, py + 1.8, pz);
    const gsMat = new BABYLON.StandardMaterial(`gsMat_${exhibit.id}`, scene);
    gsMat.emissiveColor = glowColor;
    gsMat.alpha = 0.8;
    gs.material = gsMat;

    if (glowLayerRef.current) {
      glowLayerRef.current.addIncludedOnlyMesh(gs);
      glowLayerRef.current.addIncludedOnlyMesh(base);
    }

    // Animate
    let t = Math.random() * Math.PI * 2;
    scene.onBeforeRenderObservable.add(() => {
      t += 0.015;
      base.position.y = py + 0.8 + Math.sin(t) * 0.06;
      gs.position.y = py + 1.8 + Math.sin(t) * 0.06;
      base.rotation.y += 0.004;
    });

    exhibitMeshes.current.push({ mesh: base, id: exhibit.id });
  }, []);

  const buildRoom = useCallback((scene: BABYLON.Scene, roomId: string, offsetX: number) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;
    const [cr, cg, cb] = ROOM_BASE_COLORS[roomId] ?? [0.1, 0.1, 0.1];

    const floorMat = new BABYLON.StandardMaterial(`floor_${roomId}`, scene);
    floorMat.diffuseColor = clampColor(cr * 1.5, cg * 1.5, cb * 1.5);

    const wallMat = new BABYLON.StandardMaterial(`wall_${roomId}`, scene);
    wallMat.diffuseColor = clampColor(cr * 2, cg * 2, cb * 2);
    wallMat.emissiveColor = clampColor(cr * 0.4, cg * 0.4, cb * 0.4);

    const ceilMat = new BABYLON.StandardMaterial(`ceil_${roomId}`, scene);
    ceilMat.diffuseColor = clampColor(cr * 0.8, cg * 0.8, cb * 0.8);

    const floor = BABYLON.MeshBuilder.CreateBox(`floor_${roomId}`, { width: 26, height: 0.3, depth: 26 }, scene);
    floor.position = new BABYLON.Vector3(offsetX, -0.15, 0);
    floor.material = floorMat;
    floor.checkCollisions = true;

    const ceil = BABYLON.MeshBuilder.CreateBox(`ceil_${roomId}`, { width: 26, height: 0.3, depth: 26 }, scene);
    ceil.position = new BABYLON.Vector3(offsetX, 5.15, 0);
    ceil.material = ceilMat;
    ceil.checkCollisions = true;

    // North/South walls
    ['n', 's'].forEach((side) => {
      const wall = BABYLON.MeshBuilder.CreateBox(`wall_${roomId}_${side}`, { width: 26, height: 5.5, depth: 0.3 }, scene);
      wall.position = new BABYLON.Vector3(offsetX, 2.5, side === 'n' ? -13 : 13);
      wall.material = wallMat;
      wall.checkCollisions = true;
    });

    // East/West walls (partial — doors on E/W side)
    // Top segment of E wall
    const ewalls = [{ dir: 'e', xOff: -13 }, { dir: 'w', xOff: 13 }];
    ewalls.forEach(({ dir, xOff }) => {
      // Above door
      const topWall = BABYLON.MeshBuilder.CreateBox(`wall_top_${roomId}_${dir}`, { width: 0.3, height: 2, depth: 26 }, scene);
      topWall.position = new BABYLON.Vector3(offsetX + xOff, 4.5, 0);
      topWall.material = wallMat;
      topWall.checkCollisions = true;
      // Side segments
      [-9, 9].forEach(zOff => {
        const sideWall = BABYLON.MeshBuilder.CreateBox(`wall_side_${roomId}_${dir}_${zOff}`, { width: 0.3, height: 5.5, depth: 8 }, scene);
        sideWall.position = new BABYLON.Vector3(offsetX + xOff, 2.5, zOff);
        sideWall.material = wallMat;
        sideWall.checkCollisions = true;
      });
    });

    // Pillars
    for (const pi of [-1, 1]) {
      for (const pj of [-1, 1]) {
        const pillar = BABYLON.MeshBuilder.CreateCylinder(`pillar_${roomId}_${pi}_${pj}`, { height: 5.5, diameter: 0.7, tessellation: 10 }, scene);
        pillar.position = new BABYLON.Vector3(offsetX + pi * 8, 2.5, pj * 8);
        const pilMat = new BABYLON.StandardMaterial(`pilMat_${roomId}_${pi}_${pj}`, scene);
        pilMat.diffuseColor = clampColor(cr * 3, cg * 3, cb * 3);
        pilMat.emissiveColor = clampColor(cr * 0.6, cg * 0.6, cb * 0.6);
        pillar.material = pilMat;
        pillar.checkCollisions = true;

        const ring = BABYLON.MeshBuilder.CreateTorus(`ring_${roomId}_${pi}_${pj}`, { diameter: 1.1, thickness: 0.07, tessellation: 20 }, scene);
        ring.position = new BABYLON.Vector3(offsetX + pi * 8, 0.2, pj * 8);
        const ringMat = new BABYLON.StandardMaterial(`ringMat_${roomId}_${pi}_${pj}`, scene);
        ringMat.emissiveColor = clampColor(cr * 5, cg * 5, cb * 5);
        ring.material = ringMat;
        if (glowLayerRef.current) glowLayerRef.current.addIncludedOnlyMesh(ring);

        // Pulse ring animation
        let rt = Math.random() * Math.PI * 2;
        scene.onBeforeRenderObservable.add(() => {
          rt += 0.02;
          ring.scaling.x = 1 + Math.sin(rt) * 0.08;
          ring.scaling.z = 1 + Math.sin(rt) * 0.08;
        });
      }
    }

    // Room label bar
    const label = BABYLON.MeshBuilder.CreateBox(`label_${roomId}`, { width: 5, height: 0.7, depth: 0.15 }, scene);
    label.position = new BABYLON.Vector3(offsetX, 4.5, -12.85);
    const labelMat = new BABYLON.StandardMaterial(`labelMat_${roomId}`, scene);
    labelMat.diffuseColor = clampColor(cr * 2, cg * 2, cb * 2);
    labelMat.emissiveColor = clampColor(cr * 3, cg * 3, cb * 3);
    label.material = labelMat;
    if (glowLayerRef.current) glowLayerRef.current.addIncludedOnlyMesh(label);

    // Lights
    const pLight = new BABYLON.PointLight(`pLight_${roomId}`, new BABYLON.Vector3(offsetX, 4.5, 0), scene);
    pLight.diffuse = clampColor(cr * 6, cg * 6, cb * 6);
    pLight.intensity = 1.2;
    pLight.range = 30;

    // Exhibits
    exhibits.filter(e => e.roomId === roomId).forEach(ex => {
      createExhibitMesh(scene, ex, offsetX);
    });

    // Dust particles
    const ps = new BABYLON.ParticleSystem(`dust_${roomId}`, 40, scene);
    ps.particleTexture = new BABYLON.Texture('https://assets.babylonjs.com/textures/flare.png', scene);
    ps.emitter = new BABYLON.Vector3(offsetX, 2, 0);
    ps.minEmitBox = new BABYLON.Vector3(-11, -1, -11);
    ps.maxEmitBox = new BABYLON.Vector3(11, 1, 11);
    ps.color1 = new BABYLON.Color4(cr, cg, cb, 0.4);
    ps.color2 = new BABYLON.Color4(cr * 0.5, cg * 0.5, cb * 0.5, 0.1);
    ps.colorDead = new BABYLON.Color4(0, 0, 0, 0);
    ps.minSize = 0.02;
    ps.maxSize = 0.08;
    ps.minLifeTime = 4;
    ps.maxLifeTime = 8;
    ps.emitRate = 6;
    ps.gravity = new BABYLON.Vector3(0, -0.05, 0);
    ps.direction1 = new BABYLON.Vector3(-0.2, 0.5, -0.2);
    ps.direction2 = new BABYLON.Vector3(0.2, 1, 0.2);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.15;
    ps.updateSpeed = 0.01;
    ps.start();
  }, [exhibits, rooms, createExhibitMesh]);

  const createOtherPlayers = useCallback((scene: BABYLON.Scene) => {
    lobbyPlayers.forEach((lp, idx) => {
      if (lp.id === player?.id) return;
      if (playerMeshes.current.has(lp.id)) return;
      const body = BABYLON.MeshBuilder.CreateCapsule(
        `oplayer_${lp.id}`,
        { height: 1.8, radius: 0.32, tessellation: 10 },
        scene
      );
      body.position = new BABYLON.Vector3(-4 + idx * 3, 0.9, -4);
      const mat = new BABYLON.StandardMaterial(`opMat_${lp.id}`, scene);
      const col = BABYLON.Color3.FromHexString(lp.color);
      mat.diffuseColor = col;
      mat.emissiveColor = col.scale(0.3);
      body.material = mat;
      if (glowLayerRef.current) glowLayerRef.current.addIncludedOnlyMesh(body);
      playerMeshes.current.set(lp.id, body);

      let t = Math.random() * Math.PI * 2;
      scene.onBeforeRenderObservable.add(() => {
        t += 0.008;
        body.position.x = -4 + idx * 3 + Math.sin(t * 0.4) * 1.5;
        body.position.z = -4 + Math.cos(t * 0.3) * 1.5;
        body.rotation.y = t * 0.2;
      });
    });
  }, [lobbyPlayers, player?.id]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
    engineRef.current = engine;

    const scene = new BABYLON.Scene(engine);
    sceneRef.current = scene;
    scene.clearColor = new BABYLON.Color4(0.02, 0.02, 0.06, 1);
    scene.gravity = new BABYLON.Vector3(0, -0.5, 0);
    scene.collisionsEnabled = true;
    scene.fogMode = BABYLON.Scene.FOGMODE_EXP;
    scene.fogColor = new BABYLON.Color3(0.02, 0.02, 0.06);
    scene.fogDensity = 0.018;

    // Glow
    const glow = new BABYLON.GlowLayer('glow', scene);
    glow.intensity = 0.9;
    glowLayerRef.current = glow;

    // Camera
    const camera = new BABYLON.UniversalCamera('cam', new BABYLON.Vector3(0, 1.7, 8), scene);
    camera.setTarget(new BABYLON.Vector3(0, 1.7, 0));
    camera.minZ = 0.1;
    camera.speed = 0.08;
    camera.ellipsoid = new BABYLON.Vector3(0.35, 0.85, 0.35);
    camera.checkCollisions = true;
    camera.applyGravity = true;
    cameraRef.current = camera;

    // Ambient
    const ambient = new BABYLON.HemisphericLight('ambient', new BABYLON.Vector3(0, 1, 0), scene);
    ambient.intensity = 0.25;
    ambient.diffuse = new BABYLON.Color3(0.3, 0.3, 0.7);
    ambient.groundColor = new BABYLON.Color3(0.05, 0.05, 0.1);

    // Build rooms
    buildRoom(scene, 'hall1', 0);
    buildRoom(scene, 'hall2', 30);
    buildRoom(scene, 'hall3', 60);
    if (showSecretRoom) buildRoom(scene, 'secret', 90);

    // Corridors
    const corrMat = new BABYLON.StandardMaterial('corrMat', scene);
    corrMat.diffuseColor = new BABYLON.Color3(0.12, 0.12, 0.2);

    [15, 45].forEach((x, i) => {
      const cf = BABYLON.MeshBuilder.CreateBox(`corrFloor_${i}`, { width: 4, height: 0.3, depth: 6 }, scene);
      cf.position = new BABYLON.Vector3(x, -0.05, 0);
      cf.material = corrMat;
      cf.checkCollisions = true;
      const cc = BABYLON.MeshBuilder.CreateBox(`corrCeil_${i}`, { width: 4, height: 0.3, depth: 6 }, scene);
      cc.position = new BABYLON.Vector3(x, 5.05, 0);
      cc.material = corrMat;
      ['n', 's'].forEach(side => {
        const cw = BABYLON.MeshBuilder.CreateBox(`corrW_${i}_${side}`, { width: 4, height: 5.4, depth: 0.3 }, scene);
        cw.position = new BABYLON.Vector3(x, 2.5, side === 'n' ? -3 : 3);
        cw.material = corrMat;
        cw.checkCollisions = true;
      });
    });
    if (showSecretRoom) {
      const cf3 = BABYLON.MeshBuilder.CreateBox(`corrFloor_2`, { width: 4, height: 0.3, depth: 6 }, scene);
      cf3.position = new BABYLON.Vector3(75, -0.05, 0);
      cf3.material = corrMat;
      cf3.checkCollisions = true;
    }

    createOtherPlayers(scene);

    // Input
    const onKeyDown = (e: KeyboardEvent) => { keysRef.current.add(e.key.toLowerCase()); };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current.delete(e.key.toLowerCase()); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    canvas.addEventListener('click', () => {
      canvas.requestPointerLock().catch(() => {});
    });

    // Mouse look (manual, without AttachControl to avoid conflicts)
    let yaw = 0, pitch = 0;
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === canvas) {
        yaw += e.movementX * 0.002;
        pitch = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, pitch - e.movementY * 0.002));
      }
    };
    window.addEventListener('mousemove', onMouseMove);

    let lastRoomCheck = 0;
    scene.onBeforeRenderObservable.add(() => {
      const cam = cameraRef.current;
      if (!cam) return;

      // Apply look
      const fwd = new BABYLON.Vector3(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch)
      );
      cam.setTarget(cam.position.add(fwd.scale(5)));

      // right vector unused directly but fwd is used for movement
      void BABYLON.Vector3.Cross(fwd, BABYLON.Vector3.Up());
      const speed = 0.13;

      const fwdFlat = new BABYLON.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).normalize();
      const rightFlat = new BABYLON.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

      if (keysRef.current.has('w') || keysRef.current.has('ц')) cam.position.addInPlace(fwdFlat.scale(speed));
      if (keysRef.current.has('s') || keysRef.current.has('ы')) cam.position.addInPlace(fwdFlat.scale(-speed));
      if (keysRef.current.has('a') || keysRef.current.has('ф')) cam.position.addInPlace(rightFlat.scale(-speed));
      if (keysRef.current.has('d') || keysRef.current.has('в')) cam.position.addInPlace(rightFlat.scale(speed));
      if (keysRef.current.has(' ')) cam.position.y = Math.min(cam.position.y + 0.1, 3.5);

      // Keep above floor
      cam.position.y = Math.max(1.7, cam.position.y);

      // Room detection
      const now = Date.now();
      if (now - lastRoomCheck > 600) {
        lastRoomCheck = now;
        const px = cam.position.x;
        let roomId = 'hall1';
        if (px > 13 && px < 43) roomId = 'hall2';
        else if (px > 43 && px < 73) roomId = 'hall3';
        else if (px > 73 && showSecretRoom) roomId = 'secret';

        if (roomId !== currentRoomId) {
          setCurrentRoom(roomId);
          const room = rooms.find(r => r.id === roomId);
          if (room) addNotification(`📍 ${room.name}`, 'info');
          if (roomId === 'secret') unlockSecretRoom();
        }

        // Exhibit proximity
        exhibitMeshes.current.forEach(em => {
          const dist = BABYLON.Vector3.Distance(cam.position, em.mesh.position);
          if (dist < 3.5) {
            const ex = exhibits.find(e => e.id === em.id);
            if (ex && !ex.discovered) discoverExhibit(em.id);
          }
        });

        // E key — open exhibit
        if (keysRef.current.has('e') || keysRef.current.has('у')) {
          let closest: { id: string; dist: number } | null = null;
          exhibitMeshes.current.forEach(em => {
            const dist = BABYLON.Vector3.Distance(cam.position, em.mesh.position);
            if (dist < 2.8 && (!closest || dist < closest.dist)) {
              closest = { id: em.id, dist };
            }
          });
          if (closest) {
            const ex = exhibits.find(e => e.id === (closest as { id: string }).id);
            if (ex) openExhibit(ex);
          }
        }
      }
    });

    engine.runRenderLoop(() => scene.render());
    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', handleResize);
      scene.dispose();
      engine.dispose();
    };
  }, []); // eslint-disable-line

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full"
      style={{ touchAction: 'none', cursor: 'crosshair' }}
    />
  );
};
