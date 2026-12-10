import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ATELIER_COLORS, FABRICS } from '../data/atelierData';
import type {
  AtelierColor,
  DressLength,
  EmbroideryType,
  FabricId,
  GarmentType,
  NecklineType,
  SleeveType,
} from '../types/atelier';

interface ThreeGarmentViewerProps {
  garmentType: GarmentType;
  fabricId: FabricId;
  primaryColor: AtelierColor;
  neckline: NecklineType;
  sleeve: SleeveType;
  length: DressLength;
  embroidery: EmbroideryType;
  onChangeColor?: (color: AtelierColor) => void;
  onChangeFabric?: (fabricId: FabricId) => void;
  onChangeGarment?: (garment: GarmentType) => void;
  onChangeEmbroidery?: (embroidery: EmbroideryType) => void;
  compact?: boolean;
}

type CameraPreset = 'front' | 'threeQuarter' | 'back' | 'detail';

const PRESET_POSITIONS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  front: { pos: [0, 1.15, 3.15], target: [0, 0.95, 0] },
  threeQuarter: { pos: [1.95, 1.32, 2.45], target: [0, 0.95, 0] },
  back: { pos: [0, 1.18, -3.15], target: [0, 0.95, 0] },
  detail: { pos: [0.6, 1.48, 1.55], target: [0, 1.28, 0] },
};

// Reusable math objects outside animation loop (zero GC)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function createFabricTexture(hexColor: string, embroidery: EmbroideryType, fabricId: FabricId) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven textile grain
  const weaveAlpha = fabricId === 'belgian-linen' ? 0.12 : fabricId === 'silk-velvet' ? 0.08 : 0.05;
  ctx.strokeStyle = `rgba(255,255,255,${weaveAlpha})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 6) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(0,0,0,${weaveAlpha * 0.8})`;
  for (let j = 0; j < 512; j += 8) {
    ctx.beginPath();
    ctx.moveTo(j, 0);
    ctx.lineTo(j, 512);
    ctx.stroke();
  }

  // Subtle embroidery band near lower V (bottom of Lathe UV)
  if (embroidery !== 'none') {
    const bandColor =
      embroidery === 'zardozi-gold' || embroidery === 'geometric-sequin'
        ? '#D6B260'
        : embroidery === 'floral-resham'
          ? '#EFE3D4'
          : '#F7F1E8';

    ctx.strokeStyle = bandColor;
    ctx.fillStyle = bandColor;
    ctx.globalAlpha = embroidery === 'tonal-piping' ? 0.45 : 0.85;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 466);
    ctx.lineTo(512, 466);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(512, 480);
    ctx.stroke();

    for (let x = 16; x < 512; x += 32) {
      ctx.beginPath();
      ctx.arc(x, 473, embroidery === 'geometric-sequin' ? 3.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function createMannequinLinenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#E6DDD0';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(110, 98, 91, 0.14)';
  for (let i = 0; i < 256; i += 4) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function ThreeGarmentViewer({
  garmentType,
  fabricId,
  primaryColor,
  neckline,
  sleeve,
  length,
  embroidery,
  onChangeColor,
  onChangeFabric,
  onChangeGarment,
  onChangeEmbroidery,
  compact = false,
}: ThreeGarmentViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPreset>('threeQuarter');
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const garmentGroupRef = useRef<THREE.Group | null>(null);

  const transitionRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: PRESET_POSITIONS.threeQuarter.pos,
    target: PRESET_POSITIONS.threeQuarter.target,
  });

  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Build / rebuild procedural 3D garment geometry & materials whenever design specs change
  const rebuildGarment = (
    group: THREE.Group,
    renderer: THREE.WebGLRenderer,
    spec: {
      garmentType: GarmentType;
      fabricId: FabricId;
      primaryColor: AtelierColor;
      neckline: NecklineType;
      sleeve: SleeveType;
      length: DressLength;
      embroidery: EmbroideryType;
    },
  ) => {
    // Clean previous garment meshes cleanly
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
    }

    const fabric = FABRICS.find((f) => f.id === spec.fabricId) ?? FABRICS[0];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const fabricTex = createFabricTexture(spec.primaryColor.hex, spec.embroidery, spec.fabricId);
    if (fabricTex) fabricTex.anisotropy = maxAniso;

    const garmentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: fabricTex ?? undefined,
      roughness: fabric.pbr.roughness,
      metalness: fabric.pbr.metalness,
      sheen: fabric.pbr.sheen,
      sheenRoughness: fabric.pbr.sheenRoughness,
      sheenColor: new THREE.Color(spec.primaryColor.hex).lerp(new THREE.Color('#ffffff'), 0.35),
      clearcoat: fabric.pbr.clearcoat,
      transparent: fabric.pbr.opacity < 1,
      opacity: fabric.pbr.opacity,
      side: THREE.DoubleSide,
    });

    const trimHex =
      spec.embroidery === 'zardozi-gold' || spec.embroidery === 'geometric-sequin'
        ? '#C9A14A'
        : spec.embroidery === 'floral-resham'
          ? '#EADBCB'
          : spec.primaryColor.hex;

    const trimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(trimHex),
      metalness: spec.embroidery === 'zardozi-gold' || spec.embroidery === 'geometric-sequin' ? 0.85 : 0.15,
      roughness: spec.embroidery === 'zardozi-gold' ? 0.25 : 0.55,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B68D40'),
      metalness: 0.9,
      roughness: 0.22,
    });

    const linenTex = createMannequinLinenTexture();
    if (linenTex) linenTex.anisotropy = maxAniso;
    const mannequinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EDE4D7'),
      map: linenTex ?? undefined,
      roughness: 0.85,
      metalness: 0.0,
    });

    // 1. Pedestal base & brass pole (grounded at y=0)
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.035, 48), brassMat);
    basePlate.position.y = 0.0175;
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    group.add(basePlate);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.95, 24), brassMat);
    pole.position.y = 0.49;
    pole.castShadow = true;
    group.add(pole);

    // 2. Dressmaker mannequin neck & finial
    const mannequinNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 0.16, 28), mannequinMat);
    mannequinNeck.position.y = 1.63;
    mannequinNeck.castShadow = true;
    group.add(mannequinNeck);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 24), brassMat);
    finial.position.y = 1.74;
    finial.castShadow = true;
    group.add(finial);

    // 3. Tailored Bodice (LatheGeometry with anatomical contour)
    const neckOffset = spec.neckline === 'mandarin' ? 1.56 : spec.neckline === 'v-neck' || spec.neckline === 'cowl' ? 1.46 : 1.5;
    const bodicePoints = [
      new THREE.Vector2(0.145, 1.06),
      new THREE.Vector2(0.142, 1.12),
      new THREE.Vector2(0.175, 1.24),
      new THREE.Vector2(0.205, 1.36),
      new THREE.Vector2(0.19, 1.45),
      new THREE.Vector2(spec.neckline === 'halter' ? 0.095 : 0.145, neckOffset),
    ];
    const bodiceGeo = new THREE.LatheGeometry(bodicePoints, 48);
    // Subtle oval anatomical compression (wider X, trimmer Z)
    bodiceGeo.scale(1.12, 1, 0.86);
    const bodice = new THREE.Mesh(bodiceGeo, garmentMat);
    bodice.castShadow = true;
    bodice.receiveShadow = true;
    group.add(bodice);

    // 4. Neckline Collar / Trim Ring
    const neckTrimGeo = new THREE.TorusGeometry(spec.neckline === 'halter' ? 0.095 : 0.142, 0.011, 14, 48);
    neckTrimGeo.rotateX(Math.PI / 2);
    neckTrimGeo.scale(1.12, 1, 0.86);
    const neckTrim = new THREE.Mesh(neckTrimGeo, trimMat);
    neckTrim.position.y = neckOffset - 0.01;
    group.add(neckTrim);

    // 5. Waist Belt / Zardozi Sash
    const waistTrimGeo = new THREE.TorusGeometry(0.148, 0.016, 16, 48);
    waistTrimGeo.rotateX(Math.PI / 2);
    waistTrimGeo.scale(1.12, 1, 0.88);
    const waistTrim = new THREE.Mesh(waistTrimGeo, trimMat);
    waistTrim.position.y = 1.065;
    waistTrim.castShadow = true;
    group.add(waistTrim);

    // 6. Sculpted Skirt with Pleated Radial Fluting
    const hemY =
      spec.length === 'mini'
        ? 0.62
        : spec.length === 'midi'
          ? 0.4
          : spec.length === 'ankle'
            ? 0.22
            : spec.length === 'train'
              ? 0.06
              : 0.1;

    const hemRadius =
      spec.garmentType === 'anarkali'
        ? 0.62
        : spec.garmentType === 'cape-fusion'
          ? 0.54
          : spec.garmentType === 'cocktail-midi'
            ? 0.45
            : spec.garmentType === 'kurti-set'
              ? 0.28
              : 0.38;

    const skirtHeight = 1.07 - hemY;
    const radialSegs = 72;
    const heightSegs = 28;
    const skirtGeo = new THREE.CylinderGeometry(0.15, hemRadius, skirtHeight, radialSegs, heightSegs, true);
    const posAttr = skirtGeo.attributes.position;
    const pleatCount = spec.garmentType === 'anarkali' || spec.garmentType === 'cape-fusion' ? 18 : 12;

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const t = 1 - (vy + skirtHeight / 2) / skirtHeight; // 0 at waist, 1 at hem
      const angle = Math.atan2(vz, vx);
      const radius = Math.sqrt(vx * vx + vz * vz);
      const bellCurve = Math.pow(t, 0.82);
      const targetR = 0.155 + (hemRadius - 0.155) * bellCurve;
      const pleatAmp = spec.garmentType === 'kurti-set' ? 0.008 : 0.024;
      const pleat = Math.sin(angle * pleatCount) * pleatAmp * t;
      const finalR = radius > 0.001 ? targetR + pleat : 0;
      const zTrainOffset = spec.length === 'train' && Math.sin(angle) < -0.2 ? -0.18 * t * Math.abs(Math.sin(angle)) : 0;
      posAttr.setXYZ(i, Math.cos(angle) * finalR * 1.06, vy, Math.sin(angle) * finalR * 0.94 + zTrainOffset);
    }
    skirtGeo.computeVertexNormals();
    const skirt = new THREE.Mesh(skirtGeo, garmentMat);
    skirt.position.y = hemY + skirtHeight / 2;
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    group.add(skirt);

    // 7. Hemline Border Trim Ring
    if (spec.embroidery !== 'none') {
      const hemTrimGeo = new THREE.TorusGeometry(hemRadius * 0.99, 0.013, 12, 64);
      hemTrimGeo.rotateX(Math.PI / 2);
      hemTrimGeo.scale(1.06, 1, 0.94);
      const hemTrim = new THREE.Mesh(hemTrimGeo, trimMat);
      hemTrim.position.y = hemY + 0.015;
      group.add(hemTrim);
    }

    // 8. Sleeves or Draped Cape
    if (spec.sleeve === 'cape-drape' || spec.garmentType === 'cape-fusion') {
      const capeGeo = new THREE.CylinderGeometry(0.18, 0.44, 0.72, 42, 12, true, Math.PI * 0.25, Math.PI * 1.5);
      const cape = new THREE.Mesh(capeGeo, garmentMat);
      cape.position.set(0, 1.16, -0.02);
      cape.castShadow = true;
      group.add(cape);
    } else if (spec.sleeve !== 'sleeveless') {
      const sleeveLen =
        spec.sleeve === 'cap' ? 0.14 : spec.sleeve === 'elbow' ? 0.34 : 0.54;
      const cuffR = spec.sleeve === 'bell-flare' ? 0.095 : 0.048;

      [-1, 1].forEach((side) => {
        const sGeo = new THREE.CylinderGeometry(0.056, cuffR, sleeveLen, 20, 4, true);
        const sleeveMesh = new THREE.Mesh(sGeo, garmentMat);
        sleeveMesh.position.set(side * (0.23 + sleeveLen * 0.2), 1.43 - sleeveLen * 0.38, 0);
        sleeveMesh.rotation.z = side * 0.45;
        sleeveMesh.castShadow = true;
        group.add(sleeveMesh);
      });
    }

    // 9. Saree / Couture Diagonal Pallu Sash
    if (spec.garmentType === 'saree-gown') {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 1.5, 0.06),
        new THREE.Vector3(0.02, 1.25, 0.18),
        new THREE.Vector3(0.2, 1.04, 0.05),
        new THREE.Vector3(0.18, 0.65, -0.18),
        new THREE.Vector3(0.05, hemY + 0.12, -0.28),
      ]);
      const palluGeo = new THREE.TubeGeometry(curve, 32, 0.045, 12, false);
      palluGeo.scale(1.4, 1, 0.45);
      const pallu = new THREE.Mesh(palluGeo, garmentMat);
      pallu.castShadow = true;
      group.add(pallu);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL per threejs/SKILL.md
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F3EDE3');
    scene.fog = new THREE.Fog('#F3EDE3', 5.5, 12);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(...PRESET_POSITIONS.threeQuarter.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#FFFDF9', '#D6CEC2', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF3E0', 1.45);
    keyLight.position.set(2.8, 4.2, 3.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    const d = 1.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E8EEF8', 0.85);
    rimLight.position.set(-2.5, 2.8, -2.8);
    scene.add(rimLight);

    // Contact Ground Shadow Plane
    const floorGeo = new THREE.CircleGeometry(3.5, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EAE1D3'),
      roughness: 0.92,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle Atelier Floor Ring
    const ringGeo = new THREE.RingGeometry(0.75, 0.77, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#C7B8A6', transparent: true, opacity: 0.55 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.002;
    scene.add(ring);

    const garmentGroup = new THREE.Group();
    scene.add(garmentGroup);
    garmentGroupRef.current = garmentGroup;

    rebuildGarment(garmentGroup, renderer, {
      garmentType,
      fabricId,
      primaryColor,
      neckline,
      sleeve,
      length,
      embroidery,
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...PRESET_POSITIONS.threeQuarter.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.35;
    controls.maxDistance = 4.8;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.enablePan = false;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 0.85;
    controlsRef.current = controls;

    controls.addEventListener('start', () => {
      transitionRef.current.active = false;
    });

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);

      if (transitionRef.current.active) {
        _targetPos.set(...transitionRef.current.pos);
        _targetLook.set(...transitionRef.current.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 7, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 7, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 7, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 7, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 7, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 7, delta);

        if (camera.position.distanceTo(_targetPos) < 0.015) {
          transitionRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update garment geometry & materials smoothly when customization props change
  useEffect(() => {
    if (!garmentGroupRef.current || !rendererRef.current) return;
    rebuildGarment(garmentGroupRef.current, rendererRef.current, {
      garmentType,
      fabricId,
      primaryColor,
      neckline,
      sleeve,
      length,
      embroidery,
    });
  }, [garmentType, fabricId, primaryColor, neckline, sleeve, length, embroidery]);

  const setViewPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    transitionRef.current = {
      active: true,
      pos: PRESET_POSITIONS[preset].pos,
      target: PRESET_POSITIONS[preset].target,
    };
  };

  const adjustZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target);
    const nextLen = THREE.MathUtils.clamp(dir.length() * factor, 1.35, 4.8);
    dir.setLength(nextLen);
    const nextPos = ctrl.target.clone().add(dir);
    transitionRef.current = {
      active: true,
      pos: [nextPos.x, nextPos.y, nextPos.z],
      target: [ctrl.target.x, ctrl.target.y, ctrl.target.z],
    };
  };

  const handleSnapshot = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `ATELIER-${garmentType}-${primaryColor.name.replace(/\s+/g, '-').toLowerCase()}.png`;
    a.click();
  };

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#E6DDD1] bg-[#F3EDE3] ${
        compact ? 'h-[440px] md:h-[520px]' : 'h-[560px] md:h-[660px]'
      }`}
    >
      {/* Dedicated empty Three.js WebGL mount container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Minimal Spec Readout (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 bg-[#FDFBF8]/92 border border-[#E6DDD1] px-3.5 py-2 text-xs text-[#2A2220]">
        <div className="font-editorial text-base font-medium leading-tight">Interactive 3D Atelier Form</div>
        <div className="text-[#6E625B] mt-0.5">
          Drag to orbit · Scroll to zoom · {primaryColor.name}
        </div>
      </div>

      {/* Top-Right Quick Camera Controls */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-[#FDFBF8]/92 border border-[#E6DDD1] p-1">
        <button
          type="button"
          onClick={() => adjustZoom(0.82)}
          aria-label="Zoom in"
          className="p-2 text-[#2A2220] hover:text-[#752230] transition-colors"
          title="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(1.22)}
          aria-label="Zoom out"
          className="p-2 text-[#2A2220] hover:text-[#752230] transition-colors"
          title="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          aria-label="Toggle turntable rotation"
          className={`p-2 transition-colors ${autoRotate ? 'text-[#752230]' : 'text-[#6E625B] hover:text-[#2A2220]'}`}
          title={autoRotate ? 'Pause turntable' : 'Auto-rotate garment'}
        >
          {autoRotate ? <RotateCw className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={handleSnapshot}
          aria-label="Download 3D snapshot"
          className="p-2 text-[#2A2220] hover:text-[#752230] transition-colors"
          title="Export PNG Snapshot"
        >
          <Camera className="w-4 h-4" />
        </button>
      </div>

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FAF7F2]/95 p-6 text-center">
          <div>
            <p className="font-editorial text-2xl text-[#2A2220]">3D Viewport Paused</p>
            <p className="text-sm text-[#6E625B] mt-1">WebGL context was interrupted by your browser. Refresh to resume.</p>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[820px] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="pointer-events-auto mb-1.5 px-3 py-1 bg-[#FDFBF8] border border-[#E6DDD1] text-[11px] font-medium text-[#2A2220] hover:text-[#752230] flex items-center gap-1.5 whitespace-nowrap"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {dockCollapsed ? 'Show 3D Controls' : 'Hide Controls'}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full bg-[#FDFBF8]/96 border border-[#E6DDD1] px-4 py-3 shadow-sm flex flex-col gap-2.5">
            {/* Row 1: Camera Angles & Silhouette */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-[#F2ECE3] p-0.5">
                {(
                  [
                    ['front', 'Front'],
                    ['threeQuarter', '3/4 Studio'],
                    ['back', 'Back'],
                    ['detail', 'Bodice Detail'],
                  ] as [CameraPreset, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setViewPreset(key)}
                    className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      activePreset === key
                        ? 'bg-[#2A2220] text-[#FAF7F2]'
                        : 'text-[#6E625B] hover:text-[#2A2220]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {onChangeGarment && (
                <select
                  aria-label="Garment Silhouette"
                  value={garmentType}
                  onChange={(e) => onChangeGarment(e.target.value as GarmentType)}
                  className="bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1 text-xs text-[#2A2220]"
                >
                  <option value="anarkali">Heritage Anarkali</option>
                  <option value="evening-gown">Evening Gown</option>
                  <option value="cape-fusion">Cape & Pleat Fusion</option>
                  <option value="saree-gown">Pre-Draped Saree Gown</option>
                  <option value="cocktail-midi">Cocktail Midi</option>
                  <option value="kurti-set">Tailored Tunic</option>
                </select>
              )}

              {onChangeFabric && (
                <select
                  aria-label="Fabric Finish"
                  value={fabricId}
                  onChange={(e) => onChangeFabric(e.target.value as FabricId)}
                  className="bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1 text-xs text-[#2A2220]"
                >
                  {FABRICS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              )}

              {onChangeEmbroidery && (
                <select
                  aria-label="Trim Finish"
                  value={embroidery}
                  onChange={(e) => onChangeEmbroidery(e.target.value as EmbroideryType)}
                  className="bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1 text-xs text-[#2A2220]"
                >
                  <option value="none">No Trim</option>
                  <option value="zardozi-gold">Antique Zardozi Gold</option>
                  <option value="floral-resham">Botanical Resham</option>
                  <option value="geometric-sequin">Micro-Sequin</option>
                  <option value="tonal-piping">Tonal Piping</option>
                </select>
              )}
            </div>

            {/* Row 2: Color Swatches */}
            {onChangeColor && (
              <div className="flex items-center gap-2 overflow-x-auto pt-1 border-t border-[#E6DDD1]/70">
                <span className="text-[11px] text-[#6E625B] shrink-0">Hue:</span>
                {ATELIER_COLORS.slice(0, 12).map((c) => {
                  const selected = c.name === primaryColor.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      onClick={() => onChangeColor(c)}
                      aria-label={`Color ${c.name}`}
                      className={`w-5 h-5 rounded-full shrink-0 border transition-transform ${
                        selected ? 'ring-2 ring-offset-1 ring-[#752230] scale-110' : 'border-[#2A2220]/25'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
                <label className="ml-auto flex items-center gap-1.5 text-[11px] text-[#6E625B] shrink-0 cursor-pointer">
                  <span>Custom</span>
                  <input
                    type="color"
                    value={primaryColor.hex}
                    onChange={(e) =>
                      onChangeColor({ name: `Custom (${e.target.value.toUpperCase()})`, hex: e.target.value, family: 'jewel' })
                    }
                    className="w-5 h-5 border-0 bg-transparent cursor-pointer p-0"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
