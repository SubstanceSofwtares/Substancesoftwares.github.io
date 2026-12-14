import {
  AgXToneMapping, DirectionalLight, GLTFLoader, HemisphereLight,
  OrthographicCamera, PCFShadowMap, Scene, Vector3, WebGLRenderer
} from "./assets/vendor/three-gltf-0.187.0.min.js";

const modelURL = new URL("./assets/sediments-m09-v3.glb", import.meta.url);

export async function createLayerViewer(canvas, stage, onFailure) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  let model;
  function dispose() {
    const geometry = new Set();
    const materials = new Set();
    const textures = new Set();
    model?.traverse((object) => {
      if (!object.isMesh) return;
      geometry.add(object.geometry);
      for (const material of [object.material].flat()) materials.add(material);
    });
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value?.isTexture) textures.add(value);
      }
      material.dispose();
    }
    for (const value of geometry) value.dispose();
    for (const value of textures) {
      value.source.data?.close?.();
      value.dispose();
    }
    renderer.dispose();
    renderer.forceContextLoss();
  }

  try {
    model = (await new GLTFLoader().loadAsync(modelURL.href)).scene;
    if (!renderer.getContext() || renderer.getContext().isContextLost()) {
      throw new Error("The graphics context is unavailable.");
    }
  } catch (error) {
    dispose();
    throw error;
  }

  const top = model.getObjectByName("disc_top");
  const middle = model.getObjectByName("disc_middle");
  if (!top || !middle || !model.getObjectByName("disc_bottom")) {
    dispose();
    throw new Error("The layer model is incomplete.");
  }

  const scene = new Scene();
  scene.add(model, new HemisphereLight(0xe4eaff, 0x33394d, 1.7));
  const key = new DirectionalLight(0xe4eaff, 2.45);
  key.position.set(-3.75, 6, 3.2);
  key.target.position.set(0, 1, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(256, 256);
  key.shadow.camera.left = -3;
  key.shadow.camera.right = 3;
  key.shadow.camera.top = 3;
  key.shadow.camera.bottom = -3;
  key.shadow.camera.far = 14;
  key.shadow.normalBias = .018;
  key.shadow.autoUpdate = false;
  const edge = new DirectionalLight(0xc8d4ff, .55);
  edge.position.set(-1, 4.5, -3.4);
  scene.add(key, key.target, edge);
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
  });

  const half = 3.47 / 2;
  const camera = new OrthographicCamera(-half, half, half, -half, .1, 18);
  camera.position.set(0, 3.78, 8);
  camera.lookAt(0, 1.10, 0);
  const closedTop = top.position.clone();
  const closedMiddle = middle.position.clone();
  const openTop = new Vector3(0, 1.91, 0);
  const openMiddle = new Vector3(.19, 1.045, .035);

  let connected = true;
  let active = false;
  let visible = true;
  let queued = 0;
  let width = 0;
  let height = 0;
  let ratio = 0;
  let slowDraws = 0;
  let lightRendering = false;
  let requestedAt = 0;
  let warmupFrames = 2;

  function draw() {
    queued = 0;
    if (!connected || !active || !visible || document.hidden) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, lightRendering || w < 290 ? 1 : 1.3);
    if (w !== width || h !== height || ratio !== dpr) {
      ratio = dpr;
      width = w;
      height = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    }
    try {
      const start = performance.now();
      renderer.render(scene, camera);
      if (warmupFrames > 0) {
        warmupFrames--;
        return;
      }
      const frameCost = Math.max(start - requestedAt, performance.now() - start);
      slowDraws = frameCost > (lightRendering ? 75 : 40) ? slowDraws + 1 : 0;
      if (slowDraws >= 3) {
        slowDraws = 0;
        if (lightRendering) {
          onFailure("performance");
        } else {
          lightRendering = true;
          renderer.shadowMap.enabled = false;
          key.castShadow = false;
          schedule();
        }
      }
    } catch {
      onFailure();
    }
  }

  function schedule() {
    if (connected && active && visible && !document.hidden && !queued) {
      requestedAt = performance.now();
      queued = requestAnimationFrame(draw);
    }
  }
  const resize = new ResizeObserver(schedule);
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  intersection.observe(stage);

  function loseContext(event) {
    event.preventDefault();
    onFailure();
  }
  canvas.addEventListener("webglcontextlost", loseContext);
  document.addEventListener("visibilitychange", schedule);

  return {
    setProgress(progress) {
      top.position.lerpVectors(closedTop, openTop, progress);
      middle.position.lerpVectors(closedMiddle, openMiddle, progress);
      key.shadow.needsUpdate = true;
      schedule();
    },
    pause() {
      active = false;
      if (queued) cancelAnimationFrame(queued);
      queued = 0;
    },
    resume() {
      active = true;
      schedule();
    },
    dispose() {
      if (!connected) return;
      connected = false;
      if (queued) cancelAnimationFrame(queued);
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("webglcontextlost", loseContext);
      document.removeEventListener("visibilitychange", schedule);
      key.shadow.dispose();
      dispose();
    }
  };
}
