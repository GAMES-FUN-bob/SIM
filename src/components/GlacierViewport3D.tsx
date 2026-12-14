import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Snowflake, Camera, AlertTriangle, MapPin } from 'lucide-react';
import { GraphicsQuality, SimulationRegionId } from '../types/simulation';
import { SIMULATION_REGIONS } from '../data/regionsData';
import { getLandscapeParameters } from '../utils/climateMath';

interface GlacierViewport3DProps {
  yearBP: number;
  region: SimulationRegionId;
  snowfallEnabled: boolean;
  onToggleSnowfall: () => void;
  graphicsQuality: GraphicsQuality;
}

function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function ridgedAlpineNoise(x: number, z: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 0.062;
  for (let oct = 0; oct < 4; oct++) {
    const n = valueNoise2D(x * freq + oct * 13.7, z * freq - oct * 9.2);
    const ridge = 1 - Math.abs(n * 2 - 1);
    sum += ridge * ridge * amp;
    freq *= 2.04;
    amp *= 0.48;
  }
  return sum;
}

function fbmAlpineNoise(x: number, z: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 0.045;
  for (let oct = 0; oct < 4; oct++) {
    sum += (valueNoise2D(x * freq + 4.1, z * freq - 2.3) - 0.5) * 2 * amp;
    freq *= 2.1;
    amp *= 0.48;
  }
  return sum;
}

export function terrainHeightAt(
  x: number,
  z: number,
  region: SimulationRegionId = 'alpine-valley'
): number {
  if (region === 'laurentide-shield') {
    // Broad rolling Precambrian granite shield with northern upland and southern Lake Agassiz basin
    const undulation = fbmAlpineNoise(x * 0.9, z * 0.9) * 1.9;
    const shieldHills = ridgedAlpineNoise(x * 0.6, z * 0.6) * 2.4;
    const northSlope = z < 5 ? Math.pow((5 - z) / 55, 1.35) * 4.2 : 0;
    const lakeBasin = z > 10 ? -Math.min(2.4, (z - 10) * 0.1) * Math.max(0, 1 - Math.abs(x) / 48) : 0;
    const outerRim = Math.pow(Math.min(1.3, Math.abs(x) / 68), 2.2) * 2.5;
    return undulation + shieldHills + northSlope + lakeBasin + outerRim - 0.65;
  }

  if (region === 'beringia-steppe') {
    // Chukotka coastal hills on west (-x), Alaska range on east (+x), shallow shelf corridor in center
    const shelfDist = Math.abs(x) / 26;
    const coastalRises = Math.pow(Math.min(1.5, shelfDist), 1.9) * 5.8;
    const steppeRidges =
      ridgedAlpineNoise(x * 0.75, z * 0.75) * (0.9 + Math.min(1.4, shelfDist) * 2.6) +
      fbmAlpineNoise(x * 1.1, z * 1.1) * 0.9;
    // Central shallow continental shelf plateau + meandering Yukon-Beringia meltwater channel
    const shelfChannel = Math.max(0, 1 - shelfDist) * -0.82;
    const riverCenterX = Math.sin(z * 0.055) * 3.2;
    const riverCarve = Math.exp(-Math.pow((x - riverCenterX) / 4.4, 2)) * -0.75;
    const farMassifs = z < -28 ? Math.pow((-28 - z) / 44, 1.4) * 5.2 * Math.min(1, shelfDist * 1.2) : 0;
    return coastalRises + steppeRidges * 0.75 + shelfChannel + riverCarve + farMassifs - 0.55;
  }

  if (region === 'patagonia-fjord') {
    // Dramatic steep basalt fjord walls framing a wide Southern Ocean inlet & open Andean sky
    const fjordHalfWidth = 17.5 + Math.max(0, z * 0.34);
    const lateral = Math.min(1.22, Math.abs(x) / fjordHalfWidth);
    const southFade = z > 12 ? Math.max(0.28, 1 - (z - 12) / 60) : 1;
    const steepWalls = Math.pow(lateral, 1.95) * 8.4 * southFade;
    const jaggedSpurs = ridgedAlpineNoise(x * 0.95, z * 0.95) * (0.9 + lateral * 3.4) * southFade;
    const northIcefield = z < -18 ? Math.pow((-18 - z) / 44, 1.3) * 6.8 : 0;
    const deepFjordFloor = z > -14 ? -Math.min(2.8, (z + 14) * 0.12) * Math.max(0, 1 - lateral * 0.9) : 0;
    return steepWalls + jaggedSpurs + northIcefield + deepFjordFloor - 1.25;
  }

  // Default: Grand Alpine Valley & Cirque Glacier (154x154 scale)
  const valleyCenterX = Math.sin(z * 0.038) * 3.8;
  const dx = x - valleyCenterX;
  const valleyHalfWidth = 18.5 + Math.max(0, z * 0.36);
  const lateral = Math.min(1.48, Math.abs(dx) / valleyHalfWidth);
  const southFade = z > 8 ? Math.max(0.18, 1 - (z - 8) / 62) : 1;

  const valleyWalls = Math.pow(lateral, 2.05) * 8.8 * southFade;
  const northFactor = z < -18 ? Math.pow((-18 - z) / 48, 1.32) : 0;
  const ridgeCrags = ridgedAlpineNoise(x * 0.95, z * 0.95);
  const peakSilhouettes =
    northFactor * (6.2 + ridgeCrags * 7.8 + Math.cos(x * 0.1 - 0.3) * 2.2);

  const slopeSculpt =
    (ridgeCrags * 2.1 + fbmAlpineNoise(x * 1.1, z * 1.1) * 0.95) *
    (0.36 + lateral * 1.55) *
    southFade;

  const basinDepth =
    z > 8 ? -Math.min(2.6, (z - 8) * 0.12) * Math.max(0, 1 - lateral * 0.94) : 0;

  const valleySlope = -z * 0.034;

  return valleyWalls + peakSilhouettes + slopeSculpt + basinDepth + valleySlope - 1.3;
}

// Procedural high-detail PBR textures
function createTerrainDetailTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const strata = valueNoise2D(x * 0.08, y * 0.25) * 0.55;
        const grit = valueNoise2D(x * 0.45 + 11, y * 0.45 + 7) * 0.3;
        const micro = hash2D(x, y) * 0.15;
        const v = Math.round(202 + (strata + grit + micro) * 53);
        const idx = (y * size + x) * 4;
        img.data[idx] = v;
        img.data[idx + 1] = v;
        img.data[idx + 2] = Math.min(255, v + 3);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

function createTerrainBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n1 = valueNoise2D(x * 0.11, y * 0.18);
        const n2 = valueNoise2D(x * 0.38 + 31, y * 0.38 - 17);
        const lum = Math.round((n1 * 0.6 + n2 * 0.4) * 255);
        const idx = (y * size + x) * 4;
        img.data[idx] = lum;
        img.data[idx + 1] = lum;
        img.data[idx + 2] = lum;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function createWaterRippleTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const tau = Math.PI * 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * tau;
        const v = (y / size) * tau;
        const w1 = Math.sin(u * 3 + Math.sin(v * 2)) * 0.4;
        const w2 = Math.cos(v * 5 - Math.cos(u * 3)) * 0.35;
        const w3 = Math.sin((u + v) * 8) * 0.25;
        const lum = Math.round(128 + (w1 + w2 + w3) * 95);
        const idx = (y * size + x) * 4;
        img.data[idx] = lum;
        img.data[idx + 1] = lum;
        img.data[idx + 2] = lum;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 10);
  return tex;
}

function createIceBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const flow = valueNoise2D(x * 0.08, y * 0.28);
        const fracture = 1 - Math.abs(valueNoise2D(x * 0.22 + 5, y * 0.14) * 2 - 1);
        const lum = Math.round((flow * 0.55 + fracture * 0.45) * 255);
        const idx = (y * size + x) * 4;
        img.data[idx] = lum;
        img.data[idx + 1] = lum;
        img.data[idx + 2] = lum;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 6);
  return tex;
}

function createCloudTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, 128);
    const blobs = [
      [74, 72, 48],
      [122, 54, 56],
      [172, 68, 46],
      [104, 76, 44],
      [148, 78, 42],
    ];
    for (const [cx, cy, r] of blobs) {
      const grad = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      grad.addColorStop(0.55, 'rgba(241, 248, 255, 0.34)');
      grad.addColorStop(1, 'rgba(241, 248, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMistTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
    grad.addColorStop(0, 'rgba(226, 239, 255, 0.42)');
    grad.addColorStop(0.55, 'rgba(226, 239, 255, 0.16)');
    grad.addColorStop(1, 'rgba(226, 239, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSnowflakeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.42, 'rgba(226, 242, 255, 0.85)');
    grad.addColorStop(1, 'rgba(226, 242, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();
const _tmpMatrix = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _camTargetDefault = new THREE.Vector3(0, 2.2, -14);
const _camPosDefault = new THREE.Vector3(5.5, 14.5, 44.0);
const _sunDirection = new THREE.Vector3(38, 46, 30).normalize();

export const GlacierViewport3D: React.FC<GlacierViewport3DProps> = ({
  yearBP,
  region,
  snowfallEnabled,
  onToggleSnowfall,
  graphicsQuality,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    yearBP,
    region,
    snowfallEnabled,
    graphicsQuality,
  });
  stateRef.current = { yearBP, region, snowfallEnabled, graphicsQuality };

  const resetCamFnRef = useRef<(() => void) | null>(null);
  const presetCamFnRef = useRef<((preset: 'overview' | 'terminus' | 'ridge') => void) | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hudCompact, setHudCompact] = useState(false);

  const landscape = getLandscapeParameters(yearBP);
  const regionMeta = SIMULATION_REGIONS.find((r) => r.id === region) ?? SIMULATION_REGIONS[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const q = stateRef.current.graphicsQuality;
    const activeRegion = region;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && q !== 'simplified',
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    const maxPixelRatio = q === 'high' ? 2 : q === 'balanced' ? 1.5 : 1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.shadowMap.enabled = !isSoftwareGl && q === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const initialParams = getLandscapeParameters(stateRef.current.yearBP);
    const initialHorizonHex = initialParams.glacierExtentNormalized > 0.5 ? 0x7ba2c9 : 0x99cef7;
    const initialZenithHex = initialParams.glacierExtentNormalized > 0.5 ? 0x153052 : 0x144888;
    scene.fog = new THREE.FogExp2(initialHorizonHex, initialParams.fogDensity * 0.11);

    // Physical atmospheric Rayleigh/Mie sky dome (260m radius)
    const skyUniforms = {
      uZenithColor: { value: new THREE.Color(initialZenithHex) },
      uHorizonColor: { value: new THREE.Color(initialHorizonHex) },
      uSunDir: { value: _sunDirection.clone() },
      uSunColor: { value: new THREE.Color(0xfff4dd) },
    };
    const skyGeo = new THREE.SphereGeometry(275, 36, 22);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying vec3 vWorldDir;
        void main() {
          vec3 d = normalize(vWorldDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uZenithColor, pow(h, 0.52));
          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSunColor * (pow(sunDot, 22.0) * 0.2 + pow(sunDot, 160.0) * 0.44);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.28;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 420);
    camera.position.copy(_camPosDefault);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_camTargetDefault);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 16;
    controls.maxDistance = 88;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2.24;
    controls.update();

    // Outdoor Sun + Sky Hemisphere + Cool Rim Lighting
    const hemiLight = new THREE.HemisphereLight(0xd0ebff, 0x2c3645, 0.94);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.3);
    sunLight.position.set(38, 46, 30);
    sunLight.castShadow = !isSoftwareGl && q === 'high';
    sunLight.shadow.mapSize.set(1536, 1536);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 170;
    const d = 64;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimLight.position.set(-40, 24, -46);
    scene.add(rimLight);

    // 1. Expanded 154x154 Procedural World Terrain for Selected Geographic Region
    const segs = q === 'high' ? 120 : q === 'balanced' ? 88 : 56;
    const terrainSize = 154;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const vertexCount = posAttr.count;
    const baseHeights = new Float32Array(vertexCount);
    const baseSlopes = new Float32Array(vertexCount);

    for (let i = 0; i < vertexCount; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = terrainHeightAt(vx, vz, activeRegion);
      posAttr.setY(i, vy);
      baseHeights[i] = vy;

      const hx = terrainHeightAt(vx + 0.85, vz, activeRegion);
      const hz = terrainHeightAt(vx, vz + 0.85, activeRegion);
      baseSlopes[i] = Math.hypot(hx - vy, hz - vy) / 0.85;
    }
    terrainGeo.computeVertexNormals();

    const colorArray = new Float32Array(vertexCount * 3);
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    const terrainDetailTex = createTerrainDetailTexture();
    const terrainBumpTex = createTerrainBumpTexture();
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: terrainDetailTex,
      bumpMap: terrainBumpTex,
      bumpScale: 0.45,
      roughness: 0.9,
      metalness: 0.03,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const updateTerrainColors = (snowline: number, veg: number, glacierNorm: number, seaNorm: number) => {
      const cSnow = _tmpColorA.setHex(0xedf4fc);
      const cRockDark = new THREE.Color(
        activeRegion === 'patagonia-fjord' ? 0x22262d : 0x2c3442
      );
      const cRockMid = new THREE.Color(
        activeRegion === 'laurentide-shield' ? 0x5c5852 : 0x4b5563
      );
      const cMoraine = new THREE.Color(0x5e574e);
      const cSteppeGrass = new THREE.Color(
        activeRegion === 'beringia-steppe' ? 0x9b8648 : 0x7b714d
      );
      const cMeadow = new THREE.Color(
        activeRegion === 'patagonia-fjord' ? 0x1f492d : 0x275432
      );
      const cWetShelf = new THREE.Color(0x3f4c45);
      const cTemp = _tmpColorB;

      const colors = terrainGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < vertexCount; i++) {
        const y = baseHeights[i];
        const slope = baseSlopes[i];
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const micro = valueNoise2D(vx * 0.18 + 9, vz * 0.18 - 4);

        const valleyWarmth = smoothstep(5.5, -0.5, y);
        const steppeBias = activeRegion === 'beringia-steppe' ? veg * 0.45 : veg;
        cTemp.copy(cSteppeGrass).lerp(cMeadow, steppeBias * valleyWarmth);

        // Wet coastal mud/peat along newly exposed shelf or fjord edges
        if ((activeRegion === 'beringia-steppe' || activeRegion === 'patagonia-fjord') && y < -0.45) {
          cTemp.lerp(cWetShelf, smoothstep(-0.35, -1.2, y) * (0.5 + seaNorm * 0.35));
        }

        // Exposed granite / basalt cliff strata
        const rockTint = smoothstep(0.24, 0.62, slope);
        const strataColor = micro > 0.5 ? cRockMid : cRockDark;
        const altitudeRock = smoothstep(3.0, 7.5, y) * 0.82;
        cTemp.lerp(strataColor, Math.max(rockTint, altitudeRock));

        // Moraine gravel near ice margins
        if (activeRegion !== 'beringia-steppe' && vz < 14 && Math.abs(vx) < 16 && glacierNorm > 0.35) {
          const moraineBlend = (1 - Math.abs(vx) / 16) * 0.55 * smoothstep(3.6, 0.2, y);
          cTemp.lerp(cMoraine, moraineBlend);
        }

        // Snowpack distribution adjusted by region latitude
        const regionSnowShift =
          activeRegion === 'laurentide-shield'
            ? -0.35
            : activeRegion === 'beringia-steppe'
            ? 1.15
            : activeRegion === 'patagonia-fjord'
            ? 0.25
            : 0.45;
        const localSnowLine =
          snowline + regionSnowShift + smoothstep(0.32, 0.85, slope) * 2.4 + (micro - 0.5) * 0.9;
        const snowFactor =
          smoothstep(localSnowLine - 1.8, localSnowLine + 1.8, y) *
          (1 - smoothstep(0.45, 0.92, slope) * 0.82);
        cTemp.lerp(cSnow, snowFactor);

        colors.setXYZ(i, cTemp.r, cTemp.g, cTemp.b);
      }
      colors.needsUpdate = true;
    };

    // 2. Sculpted Region-Specific Ice Formations (Valley Glacier / Laurentide Continental Wall / Tidewater Fjord)
    const iceBump = createIceBumpTexture();
    const glacierMat = new THREE.MeshPhysicalMaterial({
      color: 0x7fd2fa,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
      bumpMap: iceBump,
      bumpScale: 0.34,
      reflectivity: 0.9,
    });
    const firnCapMat = new THREE.MeshStandardMaterial({
      color: 0xe6f2fc,
      roughness: 0.58,
      metalness: 0.02,
      bumpMap: iceBump,
      bumpScale: 0.24,
    });
    const deepCrevasseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c6396,
      roughness: 0.26,
      metalness: 0.05,
      clearcoat: 0.75,
      emissive: 0x063d61,
      emissiveIntensity: 0.24,
      bumpMap: iceBump,
      bumpScale: 0.26,
    });

    const glacierGroup = new THREE.Group();
    scene.add(glacierGroup);

    const isContinental = activeRegion === 'laurentide-shield';
    const isBeringia = activeRegion === 'beringia-steppe';

    // Continental ice wall (Laurentide) vs. sweeping valley/fjord glacier tongue
    const glacierWidth = isContinental ? 142 : activeRegion === 'patagonia-fjord' ? 20 : 17.5;
    const glacierLength = isContinental ? 58 : 48;
    const glacierHeight = isContinental ? 8.2 : 3.8;
    const glacierGeo = new THREE.BoxGeometry(glacierWidth, glacierHeight, glacierLength, 32, 5, 36);
    const gPos = glacierGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < gPos.count; i++) {
      const gx = gPos.getX(i);
      const gy = gPos.getY(i);
      const gz = gPos.getZ(i);
      const normZ = (gz + glacierLength / 2) / glacierLength;
      const normX = Math.abs(gx) / (glacierWidth / 2);

      if (isContinental) {
        // Towering curving Laurentide ice cliff front + rolling high dome behind
        const frontCliff = normZ > 0.85 ? Math.cos(((normZ - 0.85) / 0.15) * (Math.PI / 2.2)) : 1;
        const domeRise = gy > 0 ? Math.pow(1 - normZ * 0.7, 0.55) * gy * frontCliff : gy;
        const flutes =
          gy > 0
            ? (valueNoise2D(gx * 0.14, gz * 0.18) - 0.5) * 1.15 + Math.sin(gx * 0.35) * 0.25
            : 0;
        const curvedFrontZ = gz + Math.sin(gx * 0.055) * 3.8 * normZ;
        gPos.setXYZ(i, gx, domeRise + flutes, curvedFrontZ);
      } else {
        const snoutTaper = normZ > 0.72 ? Math.cos(((normZ - 0.72) / 0.28) * (Math.PI / 2)) : 1;
        const edgeTaper = Math.max(0.14, Math.cos(normX * (Math.PI / 2.1)));
        const ogives =
          gy > 0
            ? Math.sin(gz * 1.3 - Math.abs(gx) * 0.38) * 0.26 +
              (valueNoise2D(gx * 0.45, gz * 0.4) - 0.5) * 0.35
            : 0;
        const archY = gy > 0 ? gy * snoutTaper * edgeTaper + ogives : gy;
        const bendX = gx * (1 - normZ * 0.12) + Math.sin(normZ * Math.PI) * 1.8;
        gPos.setXYZ(i, bendX, archY, gz);
      }
    }
    glacierGeo.computeVertexNormals();

    const glacierBody = new THREE.Mesh(glacierGeo, glacierMat);
    glacierBody.position.set(0, isContinental ? 1.8 : 0.4, isContinental ? -22 : -22);
    glacierBody.castShadow = true;
    glacierBody.receiveShadow = true;
    glacierGroup.add(glacierBody);

    // Fractured angular ice serac spires & crevasse ridges (low profile, zero floating egg shapes)
    const seracGeo = new THREE.ConeGeometry(1.4, 2.4, 5);
    const seracCount = isContinental ? 12 : 12;
    for (let s = 0; s < seracCount; s++) {
      const mat = s % 3 === 0 ? deepCrevasseMat : s % 3 === 1 ? glacierMat : firnCapMat;
      const serac = new THREE.Mesh(seracGeo, mat);
      if (isContinental) {
        const hRand = hash2D(s * 3.7, 9.1);
        serac.position.set(-46 + s * 8.2 + (hRand - 0.5) * 3, 1.35, 3.5 + Math.sin(s * 0.9) * 2.5);
        serac.scale.set(2.2 + hRand * 0.9, 0.75 + (s % 2) * 0.35, 1.8);
      } else {
        const sz = -34 + s * 2.6;
        const sx = Math.sin(s * 2.1) * 4.6;
        serac.position.set(sx, 1.35 + (s % 2) * 0.25, sz);
        serac.scale.set(0.95 + (s % 3) * 0.28, 0.7 + (s % 2) * 0.35, 1.25);
      }
      serac.rotation.set((s % 3 - 1) * 0.16, s * 1.15, (s % 2 - 0.5) * 0.2);
      serac.castShadow = true;
      glacierGroup.add(serac);
    }

    // Beringia only gets small distant snowfields rather than a huge valley-filling trunk glacier
    glacierGroup.visible = !isBeringia;

    // Floating / calving icebergs & sea ice floes
    const icebergGroup = new THREE.Group();
    const bergGeo = new THREE.DodecahedronGeometry(1.15, 1);
    const bPosAttr = bergGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bPosAttr.count; i++) {
      const bx = bPosAttr.getX(i);
      const by = bPosAttr.getY(i);
      const bz = bPosAttr.getZ(i);
      const j = 0.78 + hash2D(i * 5, 19) * 0.44;
      bPosAttr.setXYZ(i, bx * j, by * (by > 0 ? 0.8 : 0.5), bz * j);
    }
    bergGeo.computeVertexNormals();

    const icebergs: THREE.Mesh[] = [];
    for (let b = 0; b < 11; b++) {
      const berg = new THREE.Mesh(bergGeo, b % 2 === 0 ? firnCapMat : glacierMat);
      berg.position.set(-14 + b * 2.8, -0.68, 16 + (b % 4) * 5.2);
      berg.scale.set(1.1 + (b % 3) * 0.55, 0.55 + (b % 3) * 0.22, 1.0 + (b % 2) * 0.45);
      berg.rotation.y = b * 1.15;
      berg.castShadow = true;
      icebergs.push(berg);
      icebergGroup.add(berg);
    }
    scene.add(icebergGroup);

    // 3. Expanded Ocean / Fjord / Lake & Winding Braided River System
    const waterRippleTex = createWaterRippleTexture();
    const lakeSizeW = activeRegion === 'beringia-steppe' || isContinental ? 152 : 98;
    const lakeSizeD = activeRegion === 'beringia-steppe' ? 152 : activeRegion === 'patagonia-fjord' ? 112 : 76;
    const lakeGeo = new THREE.PlaneGeometry(lakeSizeW, lakeSizeD, 36, 36);
    lakeGeo.rotateX(-Math.PI / 2);
    const lakeMat = new THREE.MeshPhysicalMaterial({
      color: 0x083a59,
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.44,
      clearcoatRoughness: 0.16,
      bumpMap: waterRippleTex,
      bumpScale: 0.18,
      transparent: true,
      opacity: 0.94,
    });
    const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
    const lakeCenterZ =
      activeRegion === 'beringia-steppe'
        ? 0
        : activeRegion === 'patagonia-fjord'
        ? 24
        : isContinental
        ? 38
        : 36;
    lakeMesh.position.set(0, -0.75, lakeCenterZ);
    lakeMesh.receiveShadow = true;
    scene.add(lakeMesh);

    const riverRippleTex = waterRippleTex.clone();
    riverRippleTex.repeat.set(2, 14);
    riverRippleTex.needsUpdate = true;

    const riverPoints = isBeringia
      ? [
          new THREE.Vector3(Math.sin(-58 * 0.055) * 3.2, -0.62, -58),
          new THREE.Vector3(Math.sin(-26 * 0.055) * 3.2, -0.68, -26),
          new THREE.Vector3(Math.sin(4 * 0.055) * 3.2, -0.74, 4),
          new THREE.Vector3(Math.sin(36 * 0.055) * 3.2, -0.8, 36),
          new THREE.Vector3(Math.sin(72 * 0.055) * 3.2, -0.84, 72),
        ]
      : [
          new THREE.Vector3(0.8, -0.35, -14),
          new THREE.Vector3(-2.4, -0.5, -4),
          new THREE.Vector3(1.6, -0.65, 3),
          new THREE.Vector3(0.2, -0.88, 10.5),
        ];
    const riverCurve = new THREE.CatmullRomCurve3(riverPoints);
    const riverGeo = new THREE.TubeGeometry(riverCurve, 48, 1.15, 8, false);
    riverGeo.scale(1.85, 0.14, 1);
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a4968,
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.42,
      bumpMap: riverRippleTex,
      bumpScale: 0.16,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.visible = activeRegion === 'alpine-valley' || activeRegion === 'beringia-steppe';
    riverMesh.receiveShadow = true;
    scene.add(riverMesh);

    // 4. Expanded Multi-Tier Evergreen & Boreal Taiga Forests (130+ trees scaled to region)
    const treeCoords: { x: number; z: number; scale: number; rot: number }[] = [];
    const maxTrees = activeRegion === 'beringia-steppe' ? 42 : 132;
    for (let i = 0; i < 240 && treeCoords.length < maxTrees; i++) {
      const h1 = hash2D(i * 3.1, 7.3);
      const h2 = hash2D(i * 5.9, 2.1);
      const side = i % 2 === 0 ? -1 : 1;
      const minX = activeRegion === 'beringia-steppe' ? 22 : isContinental ? 4 : 11.5;
      const tx = side * (minX + h1 * 36);
      const tz = -18 + h2 * 76;
      const ty = terrainHeightAt(tx, tz, activeRegion);
      const slopeX = Math.abs(terrainHeightAt(tx + 0.8, tz, activeRegion) - ty) / 0.8;
      const slopeZ = Math.abs(terrainHeightAt(tx, tz + 0.8, activeRegion) - ty) / 0.8;
      if (ty > -0.15 && ty < 5.5 && Math.hypot(slopeX, slopeZ) < 0.72) {
        treeCoords.push({
          x: tx,
          z: tz,
          scale: 0.75 + (i % 5) * 0.16,
          rot: h1 * Math.PI * 2,
        });
      }
    }

    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.16, 0.9, 6);
    trunkGeo.translate(0, 0.45, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.94 });

    const tier1Geo = new THREE.ConeGeometry(0.82, 1.45, 8);
    tier1Geo.translate(0, 1.25, 0);
    const tier2Geo = new THREE.ConeGeometry(0.62, 1.28, 8);
    tier2Geo.translate(0, 2.05, 0);
    const tier3Geo = new THREE.ConeGeometry(0.4, 1.1, 7);
    tier3Geo.translate(0, 2.75, 0);
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1a4227, roughness: 0.88 });

    const countT = Math.max(1, treeCoords.length);
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, countT);
    const tier1Inst = new THREE.InstancedMesh(tier1Geo, foliageMat, countT);
    const tier2Inst = new THREE.InstancedMesh(tier2Geo, foliageMat, countT);
    const tier3Inst = new THREE.InstancedMesh(tier3Geo, foliageMat, countT);
    trunkInst.frustumCulled = false;
    tier1Inst.frustumCulled = false;
    tier2Inst.frustumCulled = false;
    tier3Inst.frustumCulled = false;

    for (let i = 0; i < treeCoords.length; i++) {
      const shade = 0.76 + hash2D(i, 12) * 0.38;
      _tmpColorA.setRGB(0.09 * shade, 0.28 * shade, 0.15 * shade);
      tier1Inst.setColorAt(i, _tmpColorA);
      tier2Inst.setColorAt(i, _tmpColorA);
      tier3Inst.setColorAt(i, _tmpColorA);
    }
    if (tier1Inst.instanceColor) tier1Inst.instanceColor.needsUpdate = true;
    if (tier2Inst.instanceColor) tier2Inst.instanceColor.needsUpdate = true;
    if (tier3Inst.instanceColor) tier3Inst.instanceColor.needsUpdate = true;
    scene.add(trunkInst, tier1Inst, tier2Inst, tier3Inst);

    const updateTreeInstances = (vegFactor: number) => {
      const sFactor = Math.max(0.001, Math.min(1, (vegFactor - 0.16) / 0.54));
      for (let i = 0; i < treeCoords.length; i++) {
        const tc = treeCoords[i];
        const gy = terrainHeightAt(tc.x, tc.z, activeRegion);
        _tmpPos.set(tc.x, gy - 0.12, tc.z);
        _tmpQuat.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, tc.rot);
        const s = tc.scale * sFactor;
        _tmpScale.set(s, s, s);
        _tmpMatrix.compose(_tmpPos, _tmpQuat, _tmpScale);
        trunkInst.setMatrixAt(i, _tmpMatrix);
        tier1Inst.setMatrixAt(i, _tmpMatrix);
        tier2Inst.setMatrixAt(i, _tmpMatrix);
        tier3Inst.setMatrixAt(i, _tmpMatrix);
      }
      trunkInst.instanceMatrix.needsUpdate = true;
      tier1Inst.instanceMatrix.needsUpdate = true;
      tier2Inst.instanceMatrix.needsUpdate = true;
      tier3Inst.instanceMatrix.needsUpdate = true;
      const visible = sFactor > 0.05 && treeCoords.length > 0;
      trunkInst.visible = visible;
      tier1Inst.visible = visible;
      tier2Inst.visible = visible;
      tier3Inst.visible = visible;
    };

    // 5. Fractured Granite Erratic Boulders (grounded strictly on gentle terrain)
    const boulderGeo = new THREE.IcosahedronGeometry(0.55, 1);
    const bGeoPos = boulderGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bGeoPos.count; i++) {
      const vx = bGeoPos.getX(i);
      const vy = bGeoPos.getY(i);
      const vz = bGeoPos.getZ(i);
      const dFactor = 0.78 + hash2D(i * 7, 3) * 0.42;
      bGeoPos.setXYZ(i, vx * dFactor, vy * dFactor, vz * dFactor);
    }
    boulderGeo.computeVertexNormals();
    const boulderMat = new THREE.MeshStandardMaterial({
      color: 0x525b66,
      roughness: 0.94,
      bumpMap: terrainBumpTex,
      bumpScale: 0.28,
    });
    const boulderCoords: { x: number; y: number; z: number; scale: number; rot: number }[] = [];
    for (let i = 0; i < 120 && boulderCoords.length < 30; i++) {
      const rx = (hash2D(i * 7.1, 3.7) - 0.5) * 2;
      const rz = hash2D(i * 4.3, 11.9);
      const bx = rx * (isContinental ? 42 : 20);
      const bz = -14 + rz * 50;
      const by = terrainHeightAt(bx, bz, activeRegion);
      const hdx = Math.abs(terrainHeightAt(bx + 0.8, bz, activeRegion) - by) / 0.8;
      const hdz = Math.abs(terrainHeightAt(bx, bz + 0.8, activeRegion) - by) / 0.8;
      if (by > -0.55 && by < 3.4 && Math.hypot(hdx, hdz) < 0.42) {
        boulderCoords.push({
          x: bx,
          y: by - 0.18,
          z: bz,
          scale: 0.65 + (i % 4) * 0.25,
          rot: i * 1.15,
        });
      }
    }
    const boulderInst = new THREE.InstancedMesh(
      boulderGeo,
      boulderMat,
      Math.max(1, boulderCoords.length)
    );
    for (let i = 0; i < boulderCoords.length; i++) {
      const bc = boulderCoords[i];
      _tmpPos.set(bc.x, bc.y, bc.z);
      _tmpQuat.setFromEuler(new THREE.Euler(i * 0.22, bc.rot, 0));
      _tmpScale.set(bc.scale * 1.3, bc.scale * 0.74, bc.scale);
      _tmpMatrix.compose(_tmpPos, _tmpQuat, _tmpScale);
      boulderInst.setMatrixAt(i, _tmpMatrix);
    }
    boulderInst.instanceMatrix.needsUpdate = true;
    boulderInst.computeBoundingSphere();
    scene.add(boulderInst);

    // 6. High-Altitude Atmospheric Clouds + Lower Drifting Valley Mist
    const cloudTex = createCloudTexture();
    const cloudPlaneGeo = new THREE.PlaneGeometry(28, 13);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const clouds: { mesh: THREE.Mesh; speed: number }[] = [];
    for (let c = 0; c < 8; c++) {
      const cm = new THREE.Mesh(cloudPlaneGeo, cloudMat);
      cm.position.set(-56 + c * 17, 22 + (c % 3) * 2.8, -62 + (c % 3) * 14);
      cm.scale.setScalar(0.9 + (c % 3) * 0.35);
      scene.add(cm);
      clouds.push({ mesh: cm, speed: 0.45 + (c % 3) * 0.2 });
    }

    const mistTex = createMistTexture();
    const mistGeo = new THREE.PlaneGeometry(42, 42);
    mistGeo.rotateX(-Math.PI / 2);
    const mistMat = new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const mists: { mesh: THREE.Mesh; speed: number }[] = [];
    for (let m = 0; m < 4; m++) {
      const mm = new THREE.Mesh(mistGeo, mistMat);
      mm.position.set(-24 + m * 16, 1.3 + (m % 2) * 0.6, -24 + m * 12);
      scene.add(mm);
      mists.push({ mesh: mm, speed: 0.25 + (m % 2) * 0.14 });
    }

    // 7. Wide-Field Snowfall & Spindrift Particles
    const snowCount = q === 'high' ? 880 : q === 'balanced' ? 520 : 240;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 96;
      snowPositions[i * 3 + 1] = 2 + Math.random() * 34;
      snowPositions[i * 3 + 2] = -46 + Math.random() * 76;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowTex = createSnowflakeTexture();
    const snowMat = new THREE.PointsMaterial({
      size: 0.2,
      map: snowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      color: 0xffffff,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Camera presets
    let camTransition: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    controls.addEventListener('start', () => {
      camTransition = null;
    });

    resetCamFnRef.current = () => {
      camTransition = {
        pos: _camPosDefault.clone(),
        target: _camTargetDefault.clone(),
      };
    };

    presetCamFnRef.current = (preset) => {
      if (preset === 'overview') {
        camTransition = { pos: _camPosDefault.clone(), target: _camTargetDefault.clone() };
      } else if (preset === 'terminus') {
        camTransition = {
          pos: new THREE.Vector3(16, 7.5, 16),
          target: new THREE.Vector3(0, 1.2, -6),
        };
      } else {
        camTransition = {
          pos: new THREE.Vector3(-34, 24, 6),
          target: new THREE.Vector3(0, 2, -6),
        };
      }
    };

    let lastAppliedYear = -1;
    let currentGlacierNorm = initialParams.glacierExtentNormalized;
    let currentVeg = initialParams.vegetationCoverage;
    let currentSnowline = initialParams.snowlineHeight;
    let currentWaterLevel = initialParams.meltwaterLevel;
    let currentFreeze = initialParams.lakeFreezeFactor;
    let currentSeaNorm = initialParams.seaLevelNormalized;

    updateTerrainColors(currentSnowline, currentVeg, currentGlacierNorm, currentSeaNorm);
    updateTreeInstances(currentVeg);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastTimeMs = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.12);
      lastTimeMs = nowMs;
      elapsed += dt;
      const { yearBP: targetYear, snowfallEnabled: snowOn } = stateRef.current;

      const targetParams = getLandscapeParameters(targetYear);
      const dampLambda = 6.5;

      currentGlacierNorm = THREE.MathUtils.damp(
        currentGlacierNorm,
        targetParams.glacierExtentNormalized,
        dampLambda,
        dt
      );
      currentVeg = THREE.MathUtils.damp(currentVeg, targetParams.vegetationCoverage, dampLambda, dt);
      currentSnowline = THREE.MathUtils.damp(
        currentSnowline,
        targetParams.snowlineHeight,
        dampLambda,
        dt
      );
      currentWaterLevel = THREE.MathUtils.damp(
        currentWaterLevel,
        targetParams.meltwaterLevel,
        dampLambda,
        dt
      );
      currentFreeze = THREE.MathUtils.damp(
        currentFreeze,
        targetParams.lakeFreezeFactor,
        dampLambda,
        dt
      );
      currentSeaNorm = THREE.MathUtils.damp(
        currentSeaNorm,
        targetParams.seaLevelNormalized,
        dampLambda,
        dt
      );

      // Update ice mass geometry based on region type
      if (isContinental) {
        glacierGroup.scale.set(1, 0.25 + currentGlacierNorm * 1.1, 0.22 + currentGlacierNorm * 0.95);
        glacierGroup.position.set(0, -1.2 + currentGlacierNorm * 1.2, -32 + currentGlacierNorm * 28);
      } else if (!isBeringia) {
        glacierGroup.scale.set(
          0.55 + currentGlacierNorm * 0.55,
          0.42 + currentGlacierNorm * 0.98,
          0.22 + currentGlacierNorm * 1.15
        );
        glacierGroup.position.set(0, -0.45 + currentGlacierNorm * 0.55, -26 + currentGlacierNorm * 22);
      }

      // Dynamic water elevation: Beringia & Patagonia reflect global sea-level change (-125m to +5m)!
      const seaWaterY = -1.65 + currentSeaNorm * 1.48;
      const effectiveWaterY =
        activeRegion === 'beringia-steppe' || activeRegion === 'patagonia-fjord'
          ? seaWaterY
          : currentWaterLevel;

      waterRippleTex.offset.x = (elapsed * 0.035) % 1;
      waterRippleTex.offset.y = (elapsed * 0.055 * (1 - currentFreeze * 0.85)) % 1;
      riverRippleTex.offset.y = -(elapsed * 0.28) % 1;

      lakeMesh.position.y = effectiveWaterY;
      if (activeRegion === 'beringia-steppe') {
        lakeMesh.visible = effectiveWaterY > -1.42;
      }
      if (riverMesh.visible) {
        riverMesh.visible = currentGlacierNorm < 0.86 || activeRegion === 'beringia-steppe';
        riverMesh.position.y =
          activeRegion === 'beringia-steppe'
            ? -0.78 + (1 - currentSeaNorm) * 0.1
            : currentWaterLevel + 0.02;
      }

      _tmpColorA.setHex(0x0a3d59).lerp(_tmpColorB.setHex(0xa8d4f0), currentFreeze * 0.85);
      lakeMat.color.copy(_tmpColorA);
      lakeMat.roughness = 0.07 + currentFreeze * 0.42;
      lakeMat.bumpScale = 0.16 + currentFreeze * 0.16;

      icebergGroup.visible =
        currentGlacierNorm > 0.15 && (activeRegion !== 'beringia-steppe' || effectiveWaterY > -1.1);
      icebergGroup.position.y = effectiveWaterY + 0.14;
      for (let i = 0; i < icebergs.length; i++) {
        icebergs[i].position.y = 0.06 + Math.sin(elapsed * 0.9 + i) * 0.05;
      }

      // Sky dome, horizon fog & subtle valley mist
      const isCold = currentGlacierNorm > 0.5;
      _tmpColorA.setHex(isCold ? 0x153052 : 0x144888);
      skyUniforms.uZenithColor.value.lerp(_tmpColorA, Math.min(1, dt * 4));
      _tmpColorA.setHex(isCold ? 0x7ba2c9 : 0x99cef7);
      skyUniforms.uHorizonColor.value.lerp(_tmpColorA, Math.min(1, dt * 4));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_tmpColorA, Math.min(1, dt * 4));
        scene.fog.density = THREE.MathUtils.damp(
          scene.fog.density,
          targetParams.fogDensity * 0.11,
          4,
          dt
        );
      }
      mistMat.opacity = 0.14 + currentGlacierNorm * 0.14;

      if (
        Math.abs(targetYear - lastAppliedYear) >= 120 ||
        Math.abs(currentGlacierNorm - targetParams.glacierExtentNormalized) > 0.01
      ) {
        lastAppliedYear = targetYear;
        updateTerrainColors(currentSnowline, currentVeg, currentGlacierNorm, currentSeaNorm);
        updateTreeInstances(currentVeg);
      }

      for (let c = 0; c < clouds.length; c++) {
        const cl = clouds[c];
        cl.mesh.position.x += cl.speed * dt;
        cl.mesh.lookAt(camera.position.x, cl.mesh.position.y, camera.position.z);
        if (cl.mesh.position.x > 74) cl.mesh.position.x = -74;
      }
      for (let m = 0; m < mists.length; m++) {
        const mm = mists[m];
        mm.mesh.position.x += mm.speed * dt;
        if (mm.mesh.position.x > 54) mm.mesh.position.x = -54;
      }

      snowPoints.visible = snowOn;
      if (snowOn) {
        snowMat.opacity = 0.34 + targetParams.snowfallIntensity * 0.56;
        const arr = snowGeo.attributes.position as THREE.BufferAttribute;
        const fallSpeed = 2.8 + targetParams.snowfallIntensity * 3.4;
        for (let i = 0; i < snowCount; i++) {
          let sy = arr.getY(i) - fallSpeed * dt;
          let sx = arr.getX(i) + (0.65 + Math.sin(elapsed + i) * 0.55) * dt;
          if (sy < -1) sy = 34;
          if (sx > 48) sx = -48;
          arr.setXY(i, sx, sy);
        }
        arr.needsUpdate = true;
      }

      if (camTransition) {
        camera.position.lerp(camTransition.pos, Math.min(1, dt * 6));
        controls.target.lerp(camTransition.target, Math.min(1, dt * 6));
        if (camera.position.distanceTo(camTransition.pos) < 0.1) {
          camTransition = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      skyGeo.dispose();
      skyMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      terrainDetailTex.dispose();
      terrainBumpTex.dispose();
      glacierGeo.dispose();
      glacierMat.dispose();
      firnCapMat.dispose();
      deepCrevasseMat.dispose();
      seracGeo.dispose();
      bergGeo.dispose();
      lakeGeo.dispose();
      lakeMat.dispose();
      waterRippleTex.dispose();
      riverRippleTex.dispose();
      riverGeo.dispose();
      riverMat.dispose();
      trunkGeo.dispose();
      trunkMat.dispose();
      tier1Geo.dispose();
      tier2Geo.dispose();
      tier3Geo.dispose();
      foliageMat.dispose();
      boulderGeo.dispose();
      boulderMat.dispose();
      cloudPlaneGeo.dispose();
      cloudMat.dispose();
      cloudTex.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      mistTex.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      snowTex.dispose();
      iceBump.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [graphicsQuality, region]);

  const beringiaBridgeDry =
    region === 'beringia-steppe' && landscape.seaLevelM < -48;

  return (
    <div
      className="relative w-full h-[400px] sm:h-[490px] lg:h-[580px] rounded-xl overflow-hidden border border-slate-200 dark:border-sky-400/20 bg-slate-900 select-none"
      data-testid="glacier-3d-viewport"
      data-year-bp={yearBP}
      data-region={region}
      data-glacier-extent={landscape.glacierExtentNormalized.toFixed(2)}
    >
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 text-slate-200 p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-amber-400 mb-3" />
          <p className="font-display font-semibold text-base">3D Graphics Context Unavailable</p>
          <p className="text-sm text-slate-400 max-w-md mt-1">
            Switch to Simplified graphics in Settings or reload the page to reinitialize WebGL rendering.
          </p>
        </div>
      )}

      {/* Top-Left Region & Paleoclimate Telemetry Overlay */}
      <div className="absolute top-3 left-3 pointer-events-none max-w-sm">
        <div className="bg-slate-950/88 border border-sky-400/25 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 space-y-1">
          <div className="flex items-center gap-1.5 font-medium text-sky-300">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{regionMeta.name}</span>
          </div>
          <div className="font-mono text-[11px] text-slate-300">
            Ice Advance: {Math.round(landscape.glacierExtentNormalized * 100)}% · Sea Level:{' '}
            {landscape.seaLevelM > 0 ? `+${landscape.seaLevelM.toFixed(0)} m` : `${landscape.seaLevelM.toFixed(0)} m`}
          </div>
          {region === 'beringia-steppe' && (
            <div className="text-[11px] font-medium text-amber-300">
              {beringiaBridgeDry
                ? 'Land Bridge Exposed: Asia–Alaska steppe corridor open'
                : 'Bering Strait Flooded: Ocean waters cover continental shelf'}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Camera & Atmosphere Controls Bar */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {!hudCompact ? (
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-slate-950/88 border border-sky-400/25 rounded-lg p-1.5">
            <button
              type="button"
              onClick={() => presetCamFnRef.current?.('overview')}
              className="px-2.5 py-1.5 rounded text-xs font-medium text-slate-200 hover:bg-sky-500/20 hover:text-sky-200 transition-colors whitespace-nowrap"
            >
              Wide Overview
            </button>
            <button
              type="button"
              onClick={() => presetCamFnRef.current?.('terminus')}
              className="px-2.5 py-1.5 rounded text-xs font-medium text-slate-200 hover:bg-sky-500/20 hover:text-sky-200 transition-colors whitespace-nowrap"
            >
              Ice / Coastline
            </button>
            <button
              type="button"
              onClick={() => presetCamFnRef.current?.('ridge')}
              className="px-2.5 py-1.5 rounded text-xs font-medium text-slate-200 hover:bg-sky-500/20 hover:text-sky-200 transition-colors whitespace-nowrap"
            >
              West Ridge
            </button>
            <span className="h-4 w-px bg-slate-700 mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => resetCamFnRef.current?.()}
              aria-label="Reset 3D camera"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-slate-200 hover:bg-sky-500/20 hover:text-sky-200 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Camera</span>
            </button>
            <button
              type="button"
              onClick={onToggleSnowfall}
              aria-pressed={snowfallEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                snowfallEnabled
                  ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
              <span>Snowfall {snowfallEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>
        ) : (
          <div />
        )}

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="hidden md:inline-block bg-slate-950/85 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300">
            Drag to rotate · Scroll to zoom · Right-drag to pan
          </span>
          <button
            type="button"
            onClick={() => setHudCompact((v) => !v)}
            aria-label={hudCompact ? 'Show 3D viewport controls' : 'Hide 3D viewport controls'}
            className="inline-flex items-center gap-1.5 bg-slate-950/88 border border-sky-400/25 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-sky-200 transition-colors whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{hudCompact ? 'Show Controls' : 'Clean View'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
