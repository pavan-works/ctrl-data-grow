import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Plus, RotateCcw } from 'lucide-react';
import { SESSION_DOMAINS, type CampusSession } from '../data/planner';
import { buildMonthGrid, MONTH_NAMES, sessionOverlapsDate } from '../utils/planner';

interface CampusPlanner3DProps {
  year: number;
  month: number;
  sessions: CampusSession[];
  selectedDate: string | null;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onNewSession: (dateKey?: string) => void;
  onSwitchView: (mode: 'month' | 'schedule') => void;
}

type CameraPresetKey = 'overview' | 'calendar' | 'workstation' | 'beacon';

const CAMERA_PRESETS: Record<CameraPresetKey, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  overview: { pos: [0.4, 7.2, 10.6], target: [0, 0.55, 0.15], label: 'Overview' },
  calendar: { pos: [0, 8.8, 4.9], target: [0, 0.35, 0.2], label: 'Calendar' },
  workstation: { pos: [5.9, 3.1, 4.8], target: [4.2, 0.45, 1.3], label: 'Lab Desk' },
  beacon: { pos: [-5.8, 3.2, 4.6], target: [-4.4, 1.15, -0.5], label: 'Beacon' },
};

// Module-scope scratch objects to avoid GC churn in render loop
const _tmpColor = new THREE.Color();
const _dummyObj = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(12, 34, 46, 0.36)');
  grad.addColorStop(0.5, 'rgba(12, 34, 46, 0.14)');
  grad.addColorStop(1, 'rgba(12, 34, 46, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(monthLabel: string, yearText: string, sessionCount: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f4c6b';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle decorative scallop border along bottom matching Chef reference
  ctx.fillStyle = '#eaf3f8';
  for (let x = 24; x < c.width; x += 48) {
    ctx.beginPath();
    ctx.arc(x, c.height, 14, Math.PI, 0, false);
    ctx.fill();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f7fbfe';
  ctx.font = '700 58px "Segoe UI", Arial, sans-serif';
  const monthMaxW = 390;
  const monthWidth = Math.min(ctx.measureText(monthLabel).width, monthMaxW);
  ctx.fillText(monthLabel, 48, 86, monthMaxW);

  ctx.fillStyle = '#f4cfa0';
  ctx.font = 'italic 700 58px "Times New Roman", Georgia, serif';
  ctx.fillText(yearText, 48 + monthWidth + 40, 86, 180);

  ctx.fillStyle = '#c5e8fa';
  ctx.font = '600 28px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `${sessionCount} session${sessionCount === 1 ? '' : 's'} scheduled`,
    c.width - 48,
    88,
    310,
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDayTileTexture(
  dayNum: number,
  inMonth: boolean,
  isToday: boolean,
  session: CampusSession | null,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  if (session) {
    const meta = SESSION_DOMAINS[session.domain];
    ctx.fillStyle = session.status === 'confirmed' ? meta.soft : '#f8e9c8';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle crisp border for legibility at overview distance
    ctx.strokeStyle = 'rgba(12, 28, 38, 0.2)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 252);

    ctx.fillStyle = meta.color;
    ctx.fillRect(0, 0, 256, 34);

    ctx.fillStyle = '#091822';
    ctx.font = '800 78px "Segoe UI", Arial, sans-serif';
    ctx.fillText(String(dayNum), 24, 108);

    ctx.fillStyle = meta.color;
    ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText(meta.short.toUpperCase(), 24, 158, 210);

    ctx.fillStyle = '#142d3b';
    ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText(
      session.status === 'confirmed' ? 'CONFIRMED' : 'IN TALKS',
      24,
      196,
      210,
    );

    ctx.fillStyle = '#223e4e';
    ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${session.attendees} learners`, 24, 230, 210);
  } else {
    ctx.fillStyle = inMonth ? '#e6eff5' : '#cddae4';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = inMonth ? 'rgba(15, 42, 58, 0.14)' : 'rgba(15, 42, 58, 0.08)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 252);

    ctx.fillStyle = inMonth ? '#0c1e29' : '#586e7d';
    ctx.font = '800 84px "Segoe UI", Arial, sans-serif';
    ctx.fillText(String(dayNum), 26, 112);

    if (inMonth) {
      ctx.fillStyle = '#335366';
      ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
      ctx.fillText('OPEN', 28, 178);
    }
  }

  if (isToday) {
    ctx.strokeStyle = '#0c4e70';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(72, 86, 56, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLaptopScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f202c';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#163547';
  ctx.fillRect(24, 24, 464, 40);
  ctx.fillStyle = '#b8e2f6';
  ctx.font = '700 20px Manrope, sans-serif';
  ctx.fillText('Ctrl+Data+Grow · Campus Architecture Lab', 40, 50);

  // Clean bar chart
  const bars = [48, 82, 68, 118, 96, 146, 168];
  bars.forEach((h, i) => {
    ctx.fillStyle = i >= 5 ? '#f0cfa6' : '#5bb2dc';
    ctx.fillRect(46 + i * 38, 260 - h, 24, h);
  });

  // Node diagram right side
  const nodes = [
    [356, 118],
    [438, 102],
    [412, 186],
    [340, 224],
    [454, 246],
  ];
  ctx.strokeStyle = '#5bb2dc';
  ctx.lineWidth = 3;
  [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [0, 3]].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(nodes[a][0], nodes[a][1]);
    ctx.lineTo(nodes[b][0], nodes[b][1]);
    ctx.stroke();
  });
  nodes.forEach(([nx, ny], i) => {
    ctx.fillStyle = i === 2 ? '#e98a73' : '#b8e2f6';
    ctx.beginPath();
    ctx.arc(nx, ny, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#90b4c9';
  ctx.font = '600 16px Manrope, sans-serif';
  ctx.fillText('READINESS PROGRESSION', 46, 286);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorGridTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#eaf2f7';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(17, 88, 124, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

function buildRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

interface DayTileRef {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  topMat: THREE.MeshStandardMaterial;
  bodyMat: THREE.MeshStandardMaterial;
  dateKey: string;
  baseY: number;
  targetY: number;
  baseScaleY: number;
  targetScaleY: number;
}

export function CampusPlanner3D({
  year,
  month,
  sessions,
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onNewSession,
  onSwitchView,
}: CampusPlanner3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPresetKey>('overview');
  const [dockOpen, setDockOpen] = useState(true);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const onSelectDateRef = useRef(onSelectDate);
  onSelectDateRef.current = onSelectDate;

  const sceneRefs = useRef<{
    setCameraPreset: (key: CameraPresetKey) => void;
    syncMonth: (y: number, m: number, list: CampusSession[], sel: string | null) => void;
  } | null>(null);

  // Sync keyboard shortcut H to hide/show bottom control dock
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (
        ev.target instanceof HTMLInputElement ||
        ev.target instanceof HTMLTextAreaElement ||
        ev.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (ev.key.toLowerCase() === 'h') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const horizonHex = 0xeaf2f7;
    scene.background = new THREE.Color(horizonHex);
    scene.fog = new THREE.FogExp2(horizonHex, 0.022);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 90);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Procedural Studio RoomEnvironment (zero external HDR 404s)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = Math.PI * 0.1;
    controls.minDistance = 3.8;
    controls.maxDistance = 19;
    controls.target.set(...CAMERA_PRESETS.overview.target);

    // 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(0xd9effc, 0xd8cec2, 0.62);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.75);
    keyLight.position.set(8, 12, 9);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bd2f2, 0.75);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    // Disposables registry
    const disposables: Array<{ dispose: () => void }> = [envTex];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Studio floor with procedural grid texture
    const floorTex = track(createFloorGridTexture());
    floorTex.anisotropy = maxAniso;
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.9,
        metalness: 0.02,
      }),
    );
    const floor = new THREE.Mesh(track(new THREE.CircleGeometry(42, 64)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = track(createContactShadowTexture());
    const addContactShadow = (x: number, z: number, sx: number, sz: number, opacity = 0.5) => {
      const m = new THREE.Mesh(
        track(new THREE.PlaneGeometry(sx, sz)),
        track(
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity,
          }),
        ),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.008, z);
      scene.add(m);
    };

    // Materials with varied roughness & metalness across adjacent parts
    const slateMat = track(
      new THREE.MeshStandardMaterial({ color: 0x163140, roughness: 0.68, metalness: 0.14 }),
    );
    const oakMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd9c2a4, roughness: 0.78, metalness: 0.02 }),
    );
    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc9a363, roughness: 0.24, metalness: 0.88 }),
    );
    const aluminiumMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcfd7dc, roughness: 0.28, metalness: 0.82 }),
    );
    const paperMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.92, metalness: 0.0 }),
    );
    const accentTealMat = track(
      new THREE.MeshStandardMaterial({ color: 0x11587c, roughness: 0.42, metalness: 0.15 }),
    );

    // ---------------------------------------------------------
    // 1. COMPOSITE CALENDAR PEDESTAL (Multi-part ExtrudeGroup)
    // ---------------------------------------------------------
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, 0, 0.2);

    // Tiered oak plinth base
    const baseShape = buildRoundedRectShape(7.2, 5.5, 0.34);
    const baseGeo = track(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 3,
      }),
    );
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, oakMat);
    baseMesh.position.y = 0.04;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    pedestalGroup.add(baseMesh);

    // Recessed slate tray sitting flush atop oak base
    const trayShape = buildRoundedRectShape(6.75, 4.95, 0.24);
    const trayGeo = track(
      new THREE.ExtrudeGeometry(trayShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      }),
    );
    trayGeo.rotateX(-Math.PI / 2);
    const trayMesh = new THREE.Mesh(trayGeo, slateMat);
    trayMesh.position.y = 0.29;
    trayMesh.castShadow = true;
    trayMesh.receiveShadow = true;
    pedestalGroup.add(trayMesh);

    // Brushed brass corner rails
    const railGeo = track(new THREE.BoxGeometry(6.9, 0.06, 0.06));
    const railFront = new THREE.Mesh(railGeo, brassMat);
    railFront.position.set(0, 0.31, 2.54);
    const railBack = new THREE.Mesh(railGeo, brassMat);
    railBack.position.set(0, 0.31, -2.54);
    pedestalGroup.add(railFront, railBack);

    // Upright scalloped Month Header Plaque supported on 2 brass posts
    const postGeo = track(new THREE.CylinderGeometry(0.065, 0.08, 1.05, 16));
    const postL = new THREE.Mesh(postGeo, brassMat);
    postL.position.set(-2.6, 0.85, -2.18);
    postL.castShadow = true;
    const postR = new THREE.Mesh(postGeo, brassMat);
    postR.position.set(2.6, 0.85, -2.18);
    postR.castShadow = true;
    pedestalGroup.add(postL, postR);

    const plaqueHousing = new THREE.Mesh(
      track(new THREE.BoxGeometry(6.4, 1.18, 0.16)),
      slateMat,
    );
    plaqueHousing.position.set(0, 1.54, -2.18);
    plaqueHousing.castShadow = true;
    plaqueHousing.receiveShadow = true;
    pedestalGroup.add(plaqueHousing);

    const plaqueMat = track(
      new THREE.MeshStandardMaterial({
        roughness: 0.48,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const plaqueFace = new THREE.Mesh(track(new THREE.PlaneGeometry(6.14, 1.04)), plaqueMat);
    plaqueFace.position.set(0, 1.54, -2.09);
    pedestalGroup.add(plaqueFace);

    scene.add(pedestalGroup);
    addContactShadow(0, 0.2, 8.8, 6.9, 0.48);

    // Dynamic tile group inside pedestal
    const tilesContainer = new THREE.Group();
    pedestalGroup.add(tilesContainer);
    let activeTiles: DayTileRef[] = [];
    let plaqueTex: THREE.CanvasTexture | null = null;
    const dynamicTileTextures: THREE.CanvasTexture[] = [];

    const tileShape = buildRoundedRectShape(0.84, 0.72, 0.09);
    const tileBodyGeo = track(
      new THREE.ExtrudeGeometry(tileShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      }),
    );
    tileBodyGeo.rotateX(-Math.PI / 2);
    const tileCapGeo = track(new THREE.PlaneGeometry(0.76, 0.64));
    tileCapGeo.rotateX(-Math.PI / 2);

    // ---------------------------------------------------------
    // 2. COMPOSITE TECHNICAL BOOKS STACK (Left-Front)
    // ---------------------------------------------------------
    const booksGroup = new THREE.Group();
    booksGroup.position.set(-4.35, 0, 1.55);
    booksGroup.rotation.y = 0.28;

    const addBook = (
      y: number,
      w: number,
      d: number,
      h: number,
      rotY: number,
      coverHex: number,
    ) => {
      const b = new THREE.Group();
      b.position.y = y;
      b.rotation.y = rotY;
      const coverMat = track(
        new THREE.MeshStandardMaterial({ color: coverHex, roughness: 0.62, metalness: 0.08 }),
      );
      const botCover = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.04, d)), coverMat);
      botCover.position.y = 0.02;
      botCover.castShadow = true;
      botCover.receiveShadow = true;
      const pages = new THREE.Mesh(track(new THREE.BoxGeometry(w - 0.06, h - 0.08, d - 0.06)), paperMat);
      pages.position.set(0.02, h / 2, 0);
      pages.castShadow = true;
      const topCover = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.04, d)), coverMat);
      topCover.position.y = h - 0.02;
      topCover.castShadow = true;
      topCover.receiveShadow = true;
      const spine = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, h, d)), coverMat);
      spine.position.set(-w / 2 + 0.03, h / 2, 0);
      spine.castShadow = true;
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, h * 0.14, d + 0.01)), brassMat);
      rib.position.set(-w / 2 + 0.03, h / 2, 0);
      b.add(botCover, pages, topCover, spine, rib);
      booksGroup.add(b);
    };
    addBook(0, 1.85, 1.38, 0.34, 0, 0x11587c);
    addBook(0.34, 1.66, 1.24, 0.28, -0.18, 0xa43f50);
    addBook(0.62, 1.48, 1.12, 0.24, 0.22, 0x0e6d68);
    scene.add(booksGroup);
    addContactShadow(-4.35, 1.55, 2.7, 2.2, 0.44);

    // ---------------------------------------------------------
    // 3. COMPOSITE LAPTOP WORKSTATION (Right-Front)
    // ---------------------------------------------------------
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(4.55, 0, 1.35);
    laptopGroup.rotation.y = -0.52;

    // Desk mat beneath laptop
    const matGeo = track(
      new THREE.ExtrudeGeometry(buildRoundedRectShape(2.55, 1.95, 0.18), {
        depth: 0.03,
        bevelEnabled: false,
      }),
    );
    matGeo.rotateX(-Math.PI / 2);
    const deskMat = new THREE.Mesh(matGeo, oakMat);
    deskMat.receiveShadow = true;
    laptopGroup.add(deskMat);

    // Aluminium lower chassis
    const deck = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.09, 1.3)), aluminiumMat);
    deck.position.set(0, 0.075, 0.05);
    deck.castShadow = true;
    deck.receiveShadow = true;
    laptopGroup.add(deck);

    // Recessed keyboard & trackpad
    const keysPlane = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.018, 0.62)), slateMat);
    keysPlane.position.set(0, 0.122, -0.09);
    const trackpad = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.56, 0.012, 0.34)),
      track(new THREE.MeshStandardMaterial({ color: 0x9aa9b3, roughness: 0.4, metalness: 0.5 })),
    );
    trackpad.position.set(0, 0.121, 0.41);
    laptopGroup.add(keysPlane, trackpad);

    // Hinged display lid
    const hinge = new THREE.Group();
    hinge.position.set(0, 0.11, -0.58);
    hinge.rotation.x = -0.34;
    const lid = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.24, 0.06)), aluminiumMat);
    lid.position.set(0, 0.62, 0);
    lid.castShadow = true;
    const screenTex = track(createLaptopScreenTexture());
    screenTex.anisotropy = maxAniso;
    const screen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.74, 1.08)),
      track(
        new THREE.MeshStandardMaterial({
          map: screenTex,
          roughness: 0.25,
          metalness: 0.05,
          emissive: 0x163547,
          emissiveMap: screenTex,
          emissiveIntensity: 0.35,
        }),
      ),
    );
    screen.position.set(0, 0.62, 0.032);
    hinge.add(lid, screen);
    laptopGroup.add(hinge);

    scene.add(laptopGroup);
    addContactShadow(4.55, 1.35, 3.2, 2.5, 0.45);

    // ---------------------------------------------------------
    // 4. COMPOSITE KNOWLEDGE BEACON / GLOBE TOTEM (Left-Back)
    // ---------------------------------------------------------
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(-4.45, 0, -0.75);

    // Lathe pedestal base
    const lathePts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.76, 0),
      new THREE.Vector2(0.72, 0.16),
      new THREE.Vector2(0.42, 0.28),
      new THREE.Vector2(0.2, 0.45),
      new THREE.Vector2(0.14, 0.92),
      new THREE.Vector2(0.28, 1.02),
      new THREE.Vector2(0.01, 1.04),
    ];
    const plinth = new THREE.Mesh(track(new THREE.LatheGeometry(lathePts, 32)), slateMat);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    beaconGroup.add(plinth);

    const brassRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.66, 0.045, 16, 48)), brassMat);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 0.18;
    beaconGroup.add(brassRing);

    // Floating node sculpture
    const globeCore = new THREE.Group();
    globeCore.position.y = 1.85;
    const core = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.46, 1)), accentTealMat);
    core.castShadow = true;
    const wireCage = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(0.68, 1)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x0e6d68,
          wireframe: true,
          roughness: 0.35,
          metalness: 0.65,
        }),
      ),
    );
    const orbitRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.86, 0.025, 12, 48)), brassMat);
    orbitRing.rotation.set(Math.PI * 0.36, 0.4, 0);
    globeCore.add(core, wireCage, orbitRing);

    // Instanced data satellites (> 20 repeated nodes)
    const satCount = 24;
    const satGeo = track(new THREE.OctahedronGeometry(0.048, 0));
    const satMat = track(new THREE.MeshStandardMaterial({ color: 0xf0cfa6, roughness: 0.25, metalness: 0.7 }));
    const satellites = new THREE.InstancedMesh(satGeo, satMat, satCount);
    for (let i = 0; i < satCount; i++) {
      const a = (i / satCount) * Math.PI * 2;
      const rad = 0.96 + (i % 3) * 0.1;
      _dummyObj.position.set(Math.cos(a) * rad, Math.sin(a * 2) * 0.18, Math.sin(a) * rad);
      const s = 0.8 + (i % 4) * 0.16;
      _dummyObj.scale.set(s, s, s);
      _dummyObj.updateMatrix();
      satellites.setMatrixAt(i, _dummyObj.matrix);
      _tmpColor.setHex(i % 2 === 0 ? 0xf0cfa6 : 0xb8e2f6);
      satellites.setColorAt(i, _tmpColor);
    }
    satellites.instanceMatrix.needsUpdate = true;
    if (satellites.instanceColor) satellites.instanceColor.needsUpdate = true;
    satellites.computeBoundingSphere();
    globeCore.add(satellites);

    beaconGroup.add(globeCore);
    scene.add(beaconGroup);
    addContactShadow(-4.45, -0.75, 2.2, 2.2, 0.42);

    // Small decorative campus pillar cluster (Right-Back) to balance composition
    const accentPillar = new THREE.Group();
    accentPillar.position.set(4.5, 0, -1.15);
    [
      [0, 0.55, 0, 0.34, 0x0e6d68],
      [0.62, 0.92, -0.25, 0.32, 0x11587c],
      [-0.56, 0.38, 0.28, 0.3, 0xd08926],
    ].forEach(([px, ph, pz, rad, hex]) => {
      const p = new THREE.Mesh(
        track(new THREE.CylinderGeometry(rad * 0.92, rad, ph, 24)),
        track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.48, metalness: 0.18 })),
      );
      p.position.set(px, ph / 2, pz);
      p.castShadow = true;
      p.receiveShadow = true;
      const cap = new THREE.Mesh(
        track(new THREE.CylinderGeometry(rad * 0.95, rad * 0.95, 0.04, 24)),
        brassMat,
      );
      cap.position.set(px, ph + 0.02, pz);
      accentPillar.add(p, cap);
    });
    scene.add(accentPillar);
    addContactShadow(4.5, -1.15, 2.3, 1.9, 0.4);

    // ---------------------------------------------------------
    // Render-on-demand loop with software WebGL pacing
    // ---------------------------------------------------------
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let animTargetPos: THREE.Vector3 | null = null;
    let animTargetLook: THREE.Vector3 | null = null;
    let lastTs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        renderDirty = false;
        let keepGoing = false;

        // Smooth camera preset damping
        if (animTargetPos && animTargetLook) {
          const factor = 1 - Math.exp(-6.2 * dt);
          camera.position.lerp(animTargetPos, factor);
          controls.target.lerp(animTargetLook, factor);
          if (
            camera.position.distanceTo(animTargetPos) < 0.03 &&
            controls.target.distanceTo(animTargetLook) < 0.03
          ) {
            camera.position.copy(animTargetPos);
            controls.target.copy(animTargetLook);
            animTargetPos = null;
            animTargetLook = null;
          } else {
            keepGoing = true;
          }
        }

        // Smooth day tile elevation & scale damping
        for (const tile of activeTiles) {
          const nextY = THREE.MathUtils.damp(tile.group.position.y, tile.targetY, 10, dt);
          const nextS = THREE.MathUtils.damp(tile.group.scale.y, tile.targetScaleY, 10, dt);
          tile.group.position.y = nextY;
          tile.group.scale.y = nextS;
          if (Math.abs(nextY - tile.targetY) > 0.003 || Math.abs(nextS - tile.targetScaleY) > 0.003) {
            keepGoing = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const finish = () => {
          renderBusy = false;
          if (renderDirty || keepGoing) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(finish);
        else finish();
      });
    }

    // Cancel scripted camera transition when user interacts
    const onControlsStart = () => {
      animTargetPos = null;
      animTargetLook = null;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', requestRender);

    // Sync calendar tiles dynamically
    const syncMonth = (y: number, m: number, list: CampusSession[], sel: string | null) => {
      // Clear previous tiles & textures
      while (tilesContainer.children.length > 0) {
        tilesContainer.remove(tilesContainer.children[0]);
      }
      activeTiles.forEach((t) => {
        t.topMat.dispose();
        t.bodyMat.dispose();
      });
      activeTiles = [];
      dynamicTileTextures.forEach((tx) => tx.dispose());
      dynamicTileTextures.length = 0;

      const weeks = buildMonthGrid(y, m);
      const monthCount = list.filter((s) => {
        const prefix = `${y}-${String(m + 1).padStart(2, '0')}`;
        return s.startDate.startsWith(prefix) || s.endDate.startsWith(prefix);
      }).length;

      if (plaqueTex) plaqueTex.dispose();
      plaqueTex = createPlaqueTexture(MONTH_NAMES[m], String(y), monthCount);
      plaqueTex.anisotropy = maxAniso;
      plaqueMat.map = plaqueTex;
      plaqueMat.needsUpdate = true;

      const rows = weeks.length;
      const cellW = 0.92;
      const cellD = rows > 5 ? 0.74 : 0.84;
      const startX = -((7 - 1) * cellW) / 2;
      const startZ = -((rows - 1) * cellD) / 2 + 0.16;

      weeks.forEach((week, rowIdx) => {
        week.forEach((cell, colIdx) => {
          const matching = list.find((s) => sessionOverlapsDate(s, cell.dateKey)) || null;
          const isSelected = sel === cell.dateKey;
          const group = new THREE.Group();

          const heightFactor = matching
            ? matching.status === 'confirmed'
              ? 2.15
              : 1.55
            : cell.inMonth
              ? 0.92
              : 0.56;

          const baseY = 0.37;
          const targetY = baseY + (isSelected ? 0.22 : 0);

          const bodyColor = matching
            ? SESSION_DOMAINS[matching.domain].hex
            : cell.inMonth
              ? 0xdce8ef
              : 0xc2d0da;

          const bodyMat = new THREE.MeshStandardMaterial({
            color: bodyColor,
            roughness: matching ? 0.36 : 0.72,
            metalness: matching ? 0.18 : 0.04,
          });

          const tileTex = createDayTileTexture(cell.day, cell.inMonth, cell.isToday, matching);
          tileTex.anisotropy = maxAniso;
          dynamicTileTextures.push(tileTex);

          const topMat = new THREE.MeshStandardMaterial({
            map: tileTex,
            color: 0xd8dee4,
            roughness: 0.9,
            metalness: 0.0,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          });

          const bodyMesh = new THREE.Mesh(tileBodyGeo, bodyMat);
          bodyMesh.castShadow = true;
          bodyMesh.receiveShadow = true;
          bodyMesh.userData.dateKey = cell.dateKey;

          const capMesh = new THREE.Mesh(tileCapGeo, topMat);
          capMesh.position.y = 0.182;
          capMesh.receiveShadow = true;
          capMesh.userData.dateKey = cell.dateKey;

          group.add(bodyMesh, capMesh);
          group.position.set(startX + colIdx * cellW, targetY, startZ + rowIdx * cellD);
          group.scale.set(1, heightFactor, rows > 5 ? 0.88 : 1);

          tilesContainer.add(group);
          activeTiles.push({
            group,
            hitMesh: capMesh,
            topMat,
            bodyMat,
            dateKey: cell.dateKey,
            baseY,
            targetY,
            baseScaleY: heightFactor,
            targetScaleY: heightFactor,
          });
        });
      });

      requestRender();
    };

    const setCameraPreset = (key: CameraPresetKey) => {
      const p = CAMERA_PRESETS[key];
      animTargetPos = new THREE.Vector3(...p.pos);
      animTargetLook = new THREE.Vector3(...p.target);
      requestRender();
    };

    sceneRefs.current = { setCameraPreset, syncMonth };

    // Raycasting for clicking/hovering 3D calendar day tiles
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTs = 0;

    const getHitDate = (ev: PointerEvent): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = activeTiles.map((t) => t.hitMesh);
      const hits = raycaster.intersectObjects(targets, false);
      return hits.length > 0 ? (hits[0].object.userData.dateKey as string) : null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return; // drag/orbit, not click
      const hit = getHitDate(ev);
      if (hit) onSelectDateRef.current(hit);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 60) return;
      lastHoverTs = now;
      const hit = getHitDate(ev);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      setHoveredDate((prev) => (prev === hit ? prev : hit));
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Pre-warm shaders once on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    syncMonth(year, month, sessions, selectedDate);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      activeTiles.forEach((t) => {
        t.topMat.dispose();
        t.bodyMat.dispose();
      });
      dynamicTileTextures.forEach((tx) => tx.dispose());
      if (plaqueTex) plaqueTex.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, []);

  // Re-sync tile geometry/textures when month, sessions, or selectedDate changes
  useEffect(() => {
    sceneRefs.current?.syncMonth(year, month, sessions, selectedDate);
  }, [year, month, sessions, selectedDate]);

  const handlePreset = (key: CameraPresetKey) => {
    setPreset(key);
    sceneRefs.current?.setCameraPreset(key);
  };

  const activeDateLabel = hoveredDate || selectedDate;
  const activeDaySession = activeDateLabel
    ? sessions.find((s) => sessionOverlapsDate(s, activeDateLabel)) || null
    : null;

  return (
    <div className="cdg-3d-shell" aria-label="Interactive 3D Campus Session Studio">
      {/* Dedicated WebGL canvas mount container isolated from React HUD */}
      <div ref={mountRef} className="cdg-3d-canvas" />

      {/* Minimal top-left title badge */}
      <div className="cdg-3d-badge">
        <span className="cdg-3d-badge__eyebrow">3D Campus Studio</span>
        <strong className="cdg-3d-badge__title">
          {MONTH_NAMES[month]} <em>{year}</em>
        </strong>
        {activeDateLabel && (
          <span className="cdg-3d-badge__hint">
            {activeDateLabel}
            {activeDaySession ? ` · ${activeDaySession.code} (${activeDaySession.status})` : ' · Open date'}
          </span>
        )}
      </div>

      {/* Collapsible bottom control dock (solid rgba, zero backdrop-filter over WebGL) */}
      <div className={`cdg-3d-dock-wrap${dockOpen ? ' is-open' : ' is-collapsed'}`}>
        <button
          type="button"
          className="cdg-3d-dock-toggle"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
        >
          {dockOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
        </button>

        {dockOpen && (
          <div className="cdg-3d-dock" role="toolbar" aria-label="3D Studio Controls">
            <div className="cdg-3d-dock__group">
              <button
                type="button"
                className="cdg-3d-btn"
                onClick={() => onSwitchView('month')}
                title="Back to Month view"
              >
                <Calendar size={14} />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                className="cdg-3d-btn cdg-3d-btn--icon"
                onClick={onPrevMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="cdg-3d-month-pill">
                {MONTH_NAMES[month].slice(0, 3)} {year}
              </span>
              <button
                type="button"
                className="cdg-3d-btn cdg-3d-btn--icon"
                onClick={onNextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="cdg-3d-dock__sep" aria-hidden="true" />

            <div className="cdg-3d-dock__group" role="group" aria-label="Camera views">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`cdg-3d-btn${preset === key ? ' is-active' : ''}`}
                  onClick={() => handlePreset(key)}
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              ))}
              <button
                type="button"
                className="cdg-3d-btn cdg-3d-btn--icon"
                onClick={() => handlePreset('overview')}
                aria-label="Reset camera"
                title="Reset view"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            <div className="cdg-3d-dock__sep" aria-hidden="true" />

            <button
              type="button"
              className="cdg-3d-btn cdg-3d-btn--primary"
              onClick={() => onNewSession(selectedDate || undefined)}
            >
              <Plus size={15} />
              <span>New session</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
