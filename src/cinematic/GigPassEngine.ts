import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CINEMATIC_SKILLS } from './data';
import {
  createBrandSymbolTexture,
  createCapabilityBackTexture,
  createEarningsCardTexture,
  createSkillPassTexture,
  createSoftShadowTexture,
} from './gigPassTextures';

export type GigPassFaceMode = 'skill' | 'earnings' | 'brand';

export interface AnchorBox {
  x: number;
  y: number;
  h: number;
  visible: boolean;
}

export interface CinematicEngineState {
  activeSkill: number;
  heroPos: number;
  introProgress: number; // 0 -> 1
  introActive: boolean;
  skillsStep: number; // 0..3
  skillsProgress: number;
  journeyStage: number; // 0..4
  sectionMode: 'intro' | 'hero' | 'skills' | 'journey' | 'earnings' | 'smartmatch' | 'trust' | 'final';
  faceMode: GigPassFaceMode;
  targetFlipY: number;
  heroVisibility: number;
  travAnchor: AnchorBox;
  reducedMotion: boolean;
  hoveredCard: number;
  pointerX: number;
  pointerY: number;
  burstTime: number;
}

interface ArcSlot {
  dx: number;
  dy: number;
  h: number;
  rz: number;
  ry: number;
}

const HERO_SLOTS: ArcSlot[] = [
  { dx: -0.44, dy: 0.055, h: 0.27, rz: 0.14, ry: 0.56 },
  { dx: -0.245, dy: 0.015, h: 0.35, rz: 0.075, ry: 0.34 },
  { dx: 0, dy: 0, h: 0.49, rz: 0, ry: 0 },
  { dx: 0.245, dy: 0.015, h: 0.35, rz: -0.075, ry: -0.34 },
  { dx: 0.44, dy: 0.055, h: 0.27, rz: -0.14, ry: -0.56 },
];

const HERO_SLOTS_MOBILE: ArcSlot[] = [
  { dx: -0.78, dy: 0.06, h: 0.21, rz: 0.14, ry: 0.52 },
  { dx: -0.42, dy: 0.02, h: 0.27, rz: 0.08, ry: 0.32 },
  { dx: 0, dy: 0, h: 0.38, rz: 0, ry: 0 },
  { dx: 0.42, dy: 0.02, h: 0.27, rz: -0.08, ry: -0.32 },
  { dx: 0.78, dy: 0.06, h: 0.21, rz: -0.14, ry: -0.52 },
];

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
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

function createBezelShape(outerW: number, outerH: number, outerR: number, thick: number): THREE.Shape {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const hole = createRoundedRectShape(
    outerW - thick * 2,
    outerH - thick * 2,
    Math.max(0.02, outerR - thick)
  );
  const path = new THREE.Path(hole.getPoints(28));
  outer.holes.push(path);
  return outer;
}

function sampleSlot(k: number, isMobile: boolean): ArcSlot {
  const table = isMobile ? HERO_SLOTS_MOBILE : HERO_SLOTS;
  const idx = k + 2;
  const clamped = Math.max(0, Math.min(table.length - 1, idx));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(table.length - 1, i0 + 1);
  const t = clamped - i0;
  const a = table[i0];
  const b = table[i1];
  return {
    dx: a.dx + (b.dx - a.dx) * t,
    dy: a.dy + (b.dy - a.dy) * t,
    h: a.h + (b.h - a.h) * t,
    rz: a.rz + (b.rz - a.rz) * t,
    ry: a.ry + (b.ry - a.ry) * t,
  };
}

interface PassRig {
  root: THREE.Group;
  bodyMesh: THREE.Mesh;
  bezelMesh: THREE.Mesh;
  bezelMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshBasicMaterial;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  shadowMesh: THREE.Mesh;
  haloMesh?: THREE.Mesh;
  haloMat?: THREE.MeshBasicMaterial;
}

export class GigPassEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private isSoftwareGl: boolean;
  private disposables: Array<{ dispose: () => void }> = [];

  private skillTextures: THREE.CanvasTexture[] = [];
  private backTexture!: THREE.CanvasTexture;
  private earningsTexture!: THREE.CanvasTexture;
  private brandTexture!: THREE.CanvasTexture;
  private shadowTexture!: THREE.CanvasTexture;

  private sharedGeos: {
    body: THREE.ExtrudeGeometry;
    bezel: THREE.ExtrudeGeometry;
    edgeStrip: THREE.ExtrudeGeometry;
    facePlane: THREE.PlaneGeometry;
    cornerPin: THREE.BoxGeometry;
    shadow: THREE.PlaneGeometry;
    halo: THREE.TorusGeometry;
    shard: THREE.OctahedronGeometry;
  };

  private travRig!: PassRig;
  private arcRigs: PassRig[] = [];
  private arcHitMeshes: THREE.Mesh[] = [];
  private particles!: THREE.InstancedMesh;
  private particleSeeds: Array<{
    angle: number;
    radius: number;
    yOffset: number;
    zOffset: number;
    speed: number;
    scale: number;
  }> = [];

  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private accentColor = new THREE.Color('#D71920');
  private targetAccentColor = new THREE.Color('#D71920');

  // Pre-allocated animation state & helpers
  private curX = 0;
  private curY = 0;
  private curZ = 0;
  private curScale = 1;
  private curRotX = 0;
  private curRotY = 0;
  private curRotZ = 0;
  private lastTravFaceKey = '';

  private dummy = new THREE.Object3D();
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private rafId = 0;
  private timeoutId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private viewportW = 1;
  private viewportH = 1;
  private camZ = 6.2;

  private state: CinematicEngineState = {
    activeSkill: 0,
    heroPos: 0,
    introProgress: 0,
    introActive: true,
    skillsStep: 0,
    skillsProgress: 0,
    journeyStage: 0,
    sectionMode: 'intro',
    faceMode: 'skill',
    targetFlipY: 0,
    heroVisibility: 1,
    travAnchor: { x: 0.5, y: 0.5, h: 0.5, visible: true },
    reducedMotion: false,
    hoveredCard: -1,
    pointerX: 0,
    pointerY: 0,
    burstTime: -10000,
  };

  constructor(container: HTMLElement) {
    this.container = container;
    this.viewportW = Math.max(1, window.innerWidth);
    this.viewportH = Math.max(1, window.innerHeight);

    const probeCanvas = document.createElement('canvas');
    const glProbe = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    let rendererStr = '';
    if (glProbe) {
      const dbg = glProbe.getExtension('WEBGL_debug_renderer_info');
      rendererStr = dbg ? String(glProbe.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    }
    this.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.viewportW, this.viewportH, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = false;
    this.renderer.setClearColor(0x000000, 0);

    const dom = this.renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    dom.style.pointerEvents = 'none';
    dom.setAttribute('aria-hidden', 'true');
    container.appendChild(dom);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, this.viewportW / this.viewportH, 0.1, 60);
    this.camera.position.set(0, 0, this.camZ);

    // Crisp monochrome studio reflections via RoomEnvironment
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();

    // Red / White / Black 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xffffff, 0x1a0608, 0.68);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    this.keyLight.position.set(4, 5, 6);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xd71920, 2.2);
    this.rimLight.position.set(-5, -2.5, 2.5);
    this.scene.add(this.rimLight);

    const topRim = new THREE.DirectionalLight(0xff3038, 1.05);
    topRim.position.set(0, 6, -4);
    this.scene.add(topRim);

    // Procedural textures for all 12 skills
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.skillTextures = CINEMATIC_SKILLS.map((skill, idx) =>
      createSkillPassTexture(skill, idx, maxAniso)
    );
    this.backTexture = createCapabilityBackTexture(maxAniso);
    this.earningsTexture = createEarningsCardTexture(maxAniso);
    this.brandTexture = createBrandSymbolTexture(maxAniso);
    this.shadowTexture = createSoftShadowTexture();

    this.disposables.push(
      ...this.skillTextures,
      this.backTexture,
      this.earningsTexture,
      this.brandTexture,
      this.shadowTexture
    );

    // Composite 3D Gig Pass parts
    const cw = 0.995;
    const ch = 1.4;
    const cr = 0.088;

    const bodyShape = createRoundedRectShape(cw, ch, cr);
    const body = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 16,
    });
    body.center();

    const bezelShape = createBezelShape(cw + 0.056, ch + 0.056, cr + 0.02, 0.026);
    const bezel = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 16,
    });
    bezel.center();

    const edgeStripShape = createBezelShape(cw + 0.068, ch + 0.068, cr + 0.024, 0.008);
    const edgeStrip = new THREE.ExtrudeGeometry(edgeStripShape, {
      depth: 0.016,
      bevelEnabled: false,
      curveSegments: 16,
    });
    edgeStrip.center();

    const facePlane = new THREE.PlaneGeometry(cw - 0.008, ch - 0.008);
    const cornerPin = new THREE.BoxGeometry(0.095, 0.018, 0.086);
    const shadow = new THREE.PlaneGeometry(1.48, 0.56);
    const halo = new THREE.TorusGeometry(0.96, 0.007, 10, 72);
    const shard = new THREE.OctahedronGeometry(0.026, 0);

    this.sharedGeos = { body, bezel, edgeStrip, facePlane, cornerPin, shadow, halo, shard };
    this.disposables.push(body, bezel, edgeStrip, facePlane, cornerPin, shadow, halo, shard);

    // Build 12 arc card rigs (only the 5 nearest to heroPos remain visible!)
    CINEMATIC_SKILLS.forEach((skill, idx) => {
      const rig = this.buildPassRig(this.skillTextures[idx], this.backTexture, skill.edgeHex, false);
      rig.root.visible = false;
      this.scene.add(rig.root);
      this.arcRigs.push(rig);
      this.arcHitMeshes.push(rig.bodyMesh);
      rig.bodyMesh.userData = { skillIndex: idx };
    });

    // Build the ONE single travelling hero Gig Pass (black glass + glowing red edges)
    this.travRig = this.buildPassRig(
      this.skillTextures[0],
      this.backTexture,
      '#D71920',
      true
    );
    this.scene.add(this.travRig.root);

    // Subtle red holographic particles (InstancedMesh)
    const pCount = this.viewportW < 768 ? 20 : this.isSoftwareGl ? 24 : 44;
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xff3038,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.particles = new THREE.InstancedMesh(this.sharedGeos.shard, pMat, pCount);
    this.particles.frustumCulled = false;
    this.scene.add(this.particles);
    this.disposables.push(pMat);

    for (let i = 0; i < pCount; i++) {
      this.particleSeeds.push({
        angle: (i / pCount) * Math.PI * 2 + Math.random() * 0.6,
        radius: 0.92 + Math.random() * 1.42,
        yOffset: (Math.random() - 0.5) * 1.85,
        zOffset: (Math.random() - 0.5) * 1.5,
        speed: 0.14 + Math.random() * 0.3,
        scale: 0.4 + Math.random() * 1.05,
      });
    }

    this.handleResize = this.handleResize.bind(this);
    this.handleVisibility = this.handleVisibility.bind(this);
    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibility);

    this.scheduleNextFrame();
  }

  private buildPassRig(
    frontTex: THREE.CanvasTexture,
    backTex: THREE.CanvasTexture,
    edgeHex: string,
    isHero: boolean
  ): PassRig {
    const root = new THREE.Group();

    // Black smoked glass body
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0b,
      metalness: 0.25,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.94,
      envMapIntensity: 1.25,
    });
    const bodyMesh = new THREE.Mesh(this.sharedGeos.body, bodyMat);
    root.add(bodyMesh);

    // Metallic red anodized bezel
    const bezelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isHero ? '#D71920' : '#262626'),
      metalness: 0.9,
      roughness: 0.22,
      emissive: new THREE.Color(edgeHex),
      emissiveIntensity: isHero ? 0.55 : 0.18,
      transparent: true,
      opacity: 0.98,
      envMapIntensity: 1.4,
    });
    const bezelMesh = new THREE.Mesh(this.sharedGeos.bezel, bezelMat);
    root.add(bezelMesh);

    // Glowing red perimeter edge strip
    const glowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isHero ? '#FF3038' : '#D71920'),
      transparent: true,
      opacity: isHero ? 0.85 : 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const strip = new THREE.Mesh(this.sharedGeos.edgeStrip, glowMat);
    root.add(strip);

    // 4 machined corner pins
    const cornerOffsets: Array<[number, number, number]> = [
      [-0.43, 0.728, 0],
      [0.43, 0.728, 0],
      [-0.43, -0.728, 0],
      [0.43, -0.728, 0],
    ];
    cornerOffsets.forEach(([x, y, z]) => {
      const pin = new THREE.Mesh(this.sharedGeos.cornerPin, bezelMat);
      pin.position.set(x, y, z);
      root.add(pin);
    });

    const frontMat = new THREE.MeshPhysicalMaterial({
      map: frontTex,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      envMapIntensity: 0.72,
    });
    const front = new THREE.Mesh(this.sharedGeos.facePlane, frontMat);
    front.position.z = 0.036;
    root.add(front);

    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTex,
      roughness: 0.24,
      metalness: 0.1,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      transparent: true,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      envMapIntensity: 0.72,
    });
    const back = new THREE.Mesh(this.sharedGeos.facePlane, backMat);
    back.position.z = -0.036;
    back.rotation.y = Math.PI;
    root.add(back);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTexture,
      transparent: true,
      opacity: isHero ? 0.6 : 0.3,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(this.sharedGeos.shadow, shadowMat);
    shadowMesh.position.set(0, -0.94, -0.18);
    shadowMesh.rotation.x = -0.22;
    root.add(shadowMesh);

    let haloMesh: THREE.Mesh | undefined;
    let haloMat: THREE.MeshBasicMaterial | undefined;
    if (isHero) {
      haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FF3038'),
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      haloMesh = new THREE.Mesh(this.sharedGeos.halo, haloMat);
      haloMesh.rotation.x = Math.PI * 0.4;
      haloMesh.position.z = -0.06;
      root.add(haloMesh);
      this.disposables.push(haloMat);
    }

    this.disposables.push(bodyMat, bezelMat, glowMat, frontMat, backMat, shadowMat);

    return {
      root,
      bodyMesh,
      bezelMesh,
      bezelMat,
      glowMat,
      frontMat,
      backMat,
      shadowMesh,
      haloMesh,
      haloMat,
    };
  }

  public updateState(partial: Partial<CinematicEngineState>) {
    Object.assign(this.state, partial);
  }

  public triggerBurst() {
    this.state.burstTime = performance.now();
  }

  public pickSkillAt(clientX: number, clientY: number): number {
    if (this.state.heroVisibility < 0.25) return -1;
    this.ndc.x = (clientX / this.viewportW) * 2 - 1;
    this.ndc.y = -(clientY / this.viewportH) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const visibleMeshes = this.arcHitMeshes.filter((_, i) => this.arcRigs[i].root.visible);
    const hits = this.raycaster.intersectObjects(visibleMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData?.skillIndex;
      if (typeof idx === 'number') return idx;
    }
    return -1;
  }

  private getWorldSizeAtZ(z: number): { w: number; h: number } {
    const dist = this.camZ - z;
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * dist;
    return { w: h * this.camera.aspect, h };
  }

  private screenToWorld(nx: number, ny: number, z: number) {
    const { w, h } = this.getWorldSizeAtZ(z);
    return {
      x: (nx - 0.5) * w,
      y: (0.5 - ny) * h,
      ww: w,
      wh: h,
    };
  }

  private applyRigOpacity(rig: PassRig, op: number, isHero = false) {
    rig.root.visible = op > 0.015;
    if (!rig.root.visible) return;
    rig.frontMat.opacity = op;
    rig.backMat.opacity = op;
    rig.bezelMat.opacity = Math.min(0.98, op * 0.98);
    rig.glowMat.opacity = op * (isHero ? 0.8 : 0.34);
    (rig.shadowMesh.material as THREE.MeshBasicMaterial).opacity = op * 0.45;
    if (rig.haloMat) {
      rig.haloMat.opacity = op * 0.28;
    }
  }

  private handleResize() {
    if (this.disposed) return;
    this.viewportW = Math.max(1, window.innerWidth);
    this.viewportH = Math.max(1, window.innerHeight);
    this.camera.aspect = this.viewportW / this.viewportH;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.viewportW, this.viewportH, false);
  }

  private handleVisibility() {
    if (this.disposed) return;
    if (document.hidden) {
      cancelAnimationFrame(this.rafId);
      window.clearTimeout(this.timeoutId);
      this.rafId = 0;
      this.timeoutId = 0;
    } else if (!this.rafId && !this.timeoutId) {
      this.lastTime = performance.now();
      this.scheduleNextFrame();
    }
  }

  private scheduleNextFrame() {
    if (this.disposed || document.hidden) return;
    if (this.isSoftwareGl) {
      this.timeoutId = window.setTimeout(() => {
        this.timeoutId = 0;
        if (!this.disposed && !document.hidden) {
          this.rafId = requestAnimationFrame((t) => this.tick(t));
        }
      }, 68);
    } else {
      this.rafId = requestAnimationFrame((t) => this.tick(t));
    }
  }

  private tick(now: number) {
    this.rafId = 0;
    if (this.disposed || document.hidden) return;

    const dt = Math.min(0.06, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const elapsed = now * 0.001;
    const st = this.state;
    const isMobile = this.viewportW < 768;
    const activeSkill = CINEMATIC_SKILLS[st.activeSkill] ?? CINEMATIC_SKILLS[0];

    // Strict Red accent shifts (#D71920 <-> #FF3038 <-> #A30F18)
    if (st.sectionMode === 'earnings' || st.sectionMode === 'final') {
      this.targetAccentColor.set('#FF3038');
    } else {
      this.targetAccentColor.set(activeSkill.edgeHex);
    }

    const lerpRate = 1 - Math.exp(-dt * 6.5);
    this.accentColor.lerp(this.targetAccentColor, lerpRate);
    this.rimLight.color.copy(this.accentColor);
    this.travRig.bezelMat.color.copy(this.accentColor);
    this.travRig.bezelMat.emissive.copy(this.accentColor);
    this.travRig.glowMat.color.copy(this.accentColor);
    if (this.travRig.haloMat) {
      this.travRig.haloMat.color.copy(this.accentColor);
    }

    const faceKey = st.faceMode === 'skill' ? `skill-${st.activeSkill}` : st.faceMode;
    if (faceKey !== this.lastTravFaceKey) {
      this.lastTravFaceKey = faceKey;
      const nextTex =
        st.faceMode === 'earnings'
          ? this.earningsTexture
          : st.faceMode === 'brand'
            ? this.brandTexture
            : this.skillTextures[st.activeSkill] ?? this.skillTextures[0];
      this.travRig.frontMat.map = nextTex;
      this.travRig.frontMat.needsUpdate = true;
    }

    // Update 12-skill hero arc (smoothly wraps into [-6, 6], shows flanking 5 cards)
    const arcVis = st.introActive ? 0 : st.heroVisibility;
    const { w: worldW, h: worldH } = this.getWorldSizeAtZ(0);
    const count = this.arcRigs.length;

    for (let j = 0; j < count; j++) {
      const rig = this.arcRigs[j];
      let k = j - st.heroPos;
      k = ((((k + count / 2) % count) + count) % count) - count / 2;

      const distCenter = Math.abs(k);
      if (distCenter > 2.65) {
        rig.root.visible = false;
        continue;
      }

      const slot = sampleSlot(k, isMobile);
      const centerMask = THREE.MathUtils.smoothstep(distCenter, 0.25, 0.75);
      const edgeFade = 1 - THREE.MathUtils.smoothstep(distCenter, 1.9, 2.55);
      const cardOp = arcVis * centerMask * edgeFade * 0.9;

      this.applyRigOpacity(rig, cardOp, false);
      if (!rig.root.visible) continue;

      const targetScale = (slot.h * worldH) / 1.4;
      const floatY = st.reducedMotion ? 0 : Math.sin(elapsed * 1.3 + j * 0.9) * 0.032;
      const hoverBoost = st.hoveredCard === j ? 1.07 : 1.0;

      rig.root.position.set(
        slot.dx * worldW * (isMobile ? 0.62 : 0.92),
        -slot.dy * worldH * 0.9 + floatY - 0.02,
        -Math.abs(k) * 0.56 - 0.35
      );
      rig.root.scale.setScalar(targetScale * hoverBoost);
      rig.root.rotation.set(
        st.reducedMotion ? 0 : st.pointerY * 0.055,
        slot.ry + (st.reducedMotion ? 0 : st.pointerX * 0.085),
        slot.rz
      );
    }

    // Update the ONE single travelling Gig Pass
    const anchor = st.travAnchor;
    let tx = 0;
    let ty = 0;
    let tz = 0.25;
    let tScale = 1;
    let tRotX = 0;
    let tRotY = st.targetFlipY;
    let tRotZ = 0;
    let tOp = anchor.visible ? 1 : 0;

    if (st.introActive) {
      const p = THREE.MathUtils.clamp(st.introProgress, 0, 1);
      const easeOut = 1 - Math.pow(1 - p, 3);
      tx = 0;
      ty = (1 - easeOut) * -0.45 + (st.reducedMotion ? 0 : Math.sin(elapsed * 1.2) * 0.04);
      tz = -1.6 + easeOut * 1.95;
      tScale = ((isMobile ? 0.36 : 0.46) * worldH) / 1.4 * (0.65 + easeOut * 0.35);
      tRotY = (1 - easeOut) * Math.PI * 1.35 + (st.reducedMotion ? 0 : st.pointerX * 0.16);
      tRotX = (1 - easeOut) * -0.22 + (st.reducedMotion ? 0 : st.pointerY * 0.1);
      tRotZ = (1 - easeOut) * -0.12;
      tOp = THREE.MathUtils.smoothstep(p, 0, 0.28);
    } else if (st.sectionMode === 'hero') {
      const pos = this.screenToWorld(anchor.x, anchor.y, 0.25);
      tx = pos.x;
      ty = pos.y + (st.reducedMotion ? 0 : Math.sin(elapsed * 1.25) * 0.04);
      tz = 0.3;
      tScale = (anchor.h * pos.wh) / 1.4;
      tRotY = st.targetFlipY + (st.reducedMotion ? 0 : st.pointerX * 0.18 + Math.sin(elapsed * 0.6) * 0.05);
      tRotX = st.reducedMotion ? 0 : -st.pointerY * 0.1 + Math.cos(elapsed * 0.5) * 0.025;
      tRotZ = st.reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.02;
    } else if (st.sectionMode === 'skills') {
      const pos = this.screenToWorld(anchor.x, anchor.y, 0.2);
      tx = pos.x;
      ty = pos.y + (st.reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.032);
      tz = 0.25;
      tScale = (anchor.h * pos.wh) / 1.4;
      tRotY = st.targetFlipY + (st.reducedMotion ? 0 : st.pointerX * 0.16);
      tRotX = st.reducedMotion ? 0 : -st.pointerY * 0.08 + 0.04;
      tRotZ = st.skillsStep % 2 === 0 ? -0.05 : 0.05;
    } else if (st.sectionMode === 'journey') {
      const pos = this.screenToWorld(anchor.x, anchor.y, 0.1);
      tx = pos.x;
      ty = pos.y + (st.reducedMotion ? 0 : Math.sin(elapsed * 1.35) * 0.03);
      tz = 0.1;
      tScale = (anchor.h * pos.wh) / 1.4;
      tRotY = st.targetFlipY + (st.reducedMotion ? 0 : st.pointerX * 0.16);
      tRotX = 0.05;
      tRotZ = -0.04 + st.journeyStage * 0.02;
    } else if (st.sectionMode === 'earnings') {
      const pos = this.screenToWorld(anchor.x, anchor.y, 0.15);
      tx = pos.x;
      ty = pos.y + (st.reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.028);
      tz = 0.18;
      tScale = (anchor.h * pos.wh) / 1.4;
      tRotY = st.targetFlipY + (st.reducedMotion ? 0 : st.pointerX * 0.14);
      tRotX = st.reducedMotion ? 0 : -st.pointerY * 0.08 + 0.04;
      tRotZ = -0.03;
    } else if (st.sectionMode === 'final') {
      const pos = this.screenToWorld(anchor.x, anchor.y, 0.2);
      tx = pos.x;
      ty = pos.y + (st.reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.035);
      tz = 0.22;
      tScale = (anchor.h * pos.wh) / 1.4;
      tRotY = st.reducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.22 + st.pointerX * 0.16;
      tRotX = st.reducedMotion ? 0 : -st.pointerY * 0.08;
      tRotZ = 0;
    } else {
      const pos = this.screenToWorld(anchor.x, anchor.y, -0.8);
      tx = pos.x;
      ty = pos.y;
      tz = -0.9;
      tScale = (anchor.h * pos.wh) / 1.4;
      tOp = anchor.visible ? 0.14 : 0;
    }

    const smooth = st.reducedMotion ? 1 : 1 - Math.exp(-dt * 7.2);
    this.curX = THREE.MathUtils.lerp(this.curX, tx, smooth);
    this.curY = THREE.MathUtils.lerp(this.curY, ty, smooth);
    this.curZ = THREE.MathUtils.lerp(this.curZ, tz, smooth);
    this.curScale = THREE.MathUtils.lerp(this.curScale, tScale, smooth);
    this.curRotX = THREE.MathUtils.lerp(this.curRotX, tRotX, smooth);
    this.curRotY = THREE.MathUtils.lerp(this.curRotY, tRotY, smooth);
    this.curRotZ = THREE.MathUtils.lerp(this.curRotZ, tRotZ, smooth);

    this.travRig.root.position.set(this.curX, this.curY, this.curZ);
    this.travRig.root.scale.setScalar(Math.max(0.01, this.curScale));
    this.travRig.root.rotation.set(this.curRotX, this.curRotY, this.curRotZ);
    this.applyRigOpacity(this.travRig, tOp, true);

    if (this.travRig.haloMesh && !st.reducedMotion) {
      this.travRig.haloMesh.rotation.z = elapsed * 0.32;
    }

    // Subtle red particles orbiting the Gig Pass
    const burstAge = (now - st.burstTime) / 1000;
    const burstBoost =
      burstAge >= 0 && burstAge < 1.1 ? Math.sin((burstAge / 1.1) * Math.PI) * 0.9 : 0;
    const pMat = this.particles.material as THREE.MeshBasicMaterial;
    pMat.color.set('#FF3038');
    pMat.opacity = (tOp > 0.1 ? 0.44 : 0.12) + burstBoost * 0.3;

    const pCount = this.particleSeeds.length;
    for (let i = 0; i < pCount; i++) {
      const seed = this.particleSeeds[i];
      const ang = seed.angle + (st.reducedMotion ? 0 : elapsed * seed.speed);
      const r = (seed.radius + burstBoost * 0.8) * (isMobile ? 0.72 : 1);
      const px = this.curX + Math.cos(ang) * r * Math.max(0.55, this.curScale * 0.75);
      const py =
        this.curY +
        seed.yOffset * Math.max(0.55, this.curScale * 0.65) +
        Math.sin(ang * 1.4) * 0.12;
      const pz = this.curZ + Math.sin(ang) * 0.55 + seed.zOffset * 0.4;

      this.dummy.position.set(px, py, pz);
      this.dummy.rotation.set(elapsed * 0.9 + i, elapsed * 1.1 + i * 0.4, 0);
      this.dummy.scale.setScalar(seed.scale * (0.65 + burstBoost * 0.6));
      this.dummy.updateMatrix();
      this.particles.setMatrixAt(i, this.dummy.matrix);
    }
    this.particles.instanceMatrix.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.timeoutId);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);

    this.disposables.forEach((d) => {
      try {
        d.dispose();
      } catch {
        // ignore
      }
    });
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
