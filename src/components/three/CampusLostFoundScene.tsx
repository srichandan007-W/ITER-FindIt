import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildFloatingCampusObjects,
  FLOATING_ITEMS,
  FloatingItemId,
} from './sceneObjects';

const DEFAULT_CAM_TARGET: [number, number, number] = [0.05, -0.05, 0.0];
const BASE_CAM_POS: [number, number, number] = [0.15, 1.45, 11.2];

function computeCameraPos(aspect: number): [number, number, number] {
  // Smoothly pull back on narrow portrait viewports so all 5 objects stay unclipped
  const scale = aspect < 1.28 ? Math.min(1.52, 1.28 / Math.max(aspect, 0.72)) : 1;
  return [
    DEFAULT_CAM_TARGET[0] + (BASE_CAM_POS[0] - DEFAULT_CAM_TARGET[0]) * scale,
    DEFAULT_CAM_TARGET[1] + (BASE_CAM_POS[1] - DEFAULT_CAM_TARGET[1]) * scale,
    DEFAULT_CAM_TARGET[2] + (BASE_CAM_POS[2] - DEFAULT_CAM_TARGET[2]) * scale,
  ];
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const _rayMouse = new THREE.Vector2();

export function CampusLostFoundScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    let renderer: THREE.WebGLRenderer;
    try {
      isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 260);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D floating campus belongings: backpack, bottle, ID badge, headphones, and notebook'
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Subtle procedural studio environment for metallic spiral rings & bottle sheen
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const initAspect = width / height;
    const camera = new THREE.PerspectiveCamera(34, initAspect, 0.1, 50);
    camera.position.set(...computeCameraPos(initAspect));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...DEFAULT_CAM_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = 0.92;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minAzimuthAngle = -0.65;
    controls.maxAzimuthAngle = 0.65;
    controls.update();

    // Crisp editorial 3-point lighting rig (one overhead shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xf6f9fc, 0x9aa4b0, 0.56);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.72);
    keyLight.position.set(2.8, 8.6, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -5.5;
      keyLight.shadow.camera.right = 5.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc9ddfa, 0.52);
    rimLight.position.set(-5.0, 3.8, -4.0);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { groups, floorElements, dispose: disposeObjects } = buildFloatingCampusObjects(
      maxAniso,
      isSoftwareGl
    );
    scene.add(floorElements);
    for (const spec of FLOATING_ITEMS) {
      scene.add(groups[spec.id]);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    const startTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    function drawFrame() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        if (!isSoftwareGl && !prefersReducedMotion) {
          const t = (performance.now() - startTime) * 0.001;
          for (const spec of FLOATING_ITEMS) {
            const g = groups[spec.id];
            g.position.y =
              spec.basePos[1] + Math.sin(t * spec.floatSpeed + spec.floatPhase) * spec.floatAmp;
            g.rotation.z =
              spec.baseRot[2] +
              Math.cos(t * spec.floatSpeed * 0.65 + spec.floatPhase) * 0.018;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const finish = () => {
          renderBusy = false;
          if (renderDirty || (!isSoftwareGl && !prefersReducedMotion)) {
            drawFrame();
          }
        };
        if (isSoftwareGl) afterDraw(finish);
        else finish();
      });
    }

    controls.addEventListener('change', drawFrame);

    // Subtle pointer click on any floating object opens Report Lost pre-filled with its category
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.abs(e.clientX - downPos.x) > 6 || Math.abs(e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(Object.values(groups), true);
      if (hits.length > 0) {
        const fid = hits[0].object.userData.floatingId as FloatingItemId | undefined;
        const spec = FLOATING_ITEMS.find((i) => i.id === fid);
        if (spec) {
          navigate(`/report/lost?category=${encodeURIComponent(spec.category)}`);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(Object.values(groups), true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      renderer.domElement.dataset.hover3d = hits.length > 0 ? 'true' : 'false';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    if (!isSoftwareGl) {
      renderer.domElement.addEventListener('pointermove', onPointerMove);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 240);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.position.set(...computeCameraPos(aspect));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      drawFrame();
    });
    resizeObserver.observe(container);

    drawFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', drawFrame);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      if (!isSoftwareGl) {
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
      }
      controls.dispose();
      disposeObjects();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [navigate]);

  if (webglFailed) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      className="relative h-full w-full min-h-[300px] cursor-grab active:cursor-grabbing"
    />
  );
}
