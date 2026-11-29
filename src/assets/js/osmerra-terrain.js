import * as THREE from "three";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

const stage = document.querySelector("#terrain-stage");
const canvas = document.querySelector("#osmerra-terrain");
const loading = document.querySelector("#terrain-loading");
const error = document.querySelector("#terrain-error");

if (stage && canvas) {
  let renderer, controls, frame, model;
  const resources = [];
  try {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1c2a");
    scene.fog = new THREE.FogExp2("#0b1c2a", 0.018);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(13, 13, 16);
    renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:"high-performance"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 6;
    controls.maxDistance = 34;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 0.45, 0);

    scene.add(new THREE.HemisphereLight("#dce9e6", "#243323", 2.25));
    const sun = new THREE.DirectionalLight("#ffe0b5", 3.6);
    sun.position.set(-9, 17, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    scene.add(sun);
    const coolFill = new THREE.DirectionalLight("#76b5d0", 1.5);
    coolFill.position.set(9, 8, -12);
    scene.add(coolFill);
    const rim = new THREE.DirectionalLight("#e8c18a", 0.65);
    rim.position.set(-4, 3, -10);
    scene.add(rim);

    function resize() {
      const width = stage.clientWidth, height = stage.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();

    new GLTFLoader().load(stage.dataset.modelSrc, (gltf) => {
      model = gltf.scene;
      model.traverse((object) => {
        if (!object.isMesh) return;
        object.castShadow = true;
        object.receiveShadow = true;
        resources.push(object.geometry);
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => { resources.push(material); material.needsUpdate = true; });
        const colorAttribute = object.geometry.getAttribute("color");
        const position = object.geometry.getAttribute("position");
        if (colorAttribute && position) {
          object.userData.reliefColors = colorAttribute.clone();
          const heights = Array.from({length:position.count}, (_,i) => position.getY(i));
          const min = Math.min(...heights), max = Math.max(...heights);
          const low = new THREE.Color("#244d70"), high = new THREE.Color("#f0e7cf");
          const colors = new Float32Array(position.count * 3);
          for (let i=0;i<position.count;i++) {
            const color = low.clone().lerp(high, THREE.MathUtils.clamp((heights[i]-min)/(max-min || 1),0,1));
            colors.set([color.r,color.g,color.b], i*3);
          }
          object.userData.heightColors = new THREE.BufferAttribute(colors,3);
        }
      });
      scene.add(model);
      loading.hidden = true;
      resize();
    }, undefined, (loadError) => {
      console.error("Osmerra Blender terrain model failed to load", loadError);
      loading.hidden = true;
      error.hidden = false;
    });

    document.querySelectorAll("[data-terrain-view]").forEach((button) => {
      button.addEventListener("click", () => {
        const mode = button.dataset.terrainView;
        document.querySelectorAll("[data-terrain-view]").forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        if (!model) return;
        model.traverse((object) => {
          if (!object.isMesh) return;
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          mats.forEach((material) => { material.wireframe = mode === "wire"; material.needsUpdate = true; });
          if (object.userData.reliefColors && object.userData.heightColors) {
            object.geometry.setAttribute("color", mode === "height" ? object.userData.heightColors : object.userData.reliefColors);
          }
        });
      });
    });
    document.querySelector("#terrain-reset")?.addEventListener("click", () => {
      camera.position.set(13, 13, 16);
      controls.target.set(0, 0.45, 0);
      controls.update();
    });
    const animate = () => { frame = requestAnimationFrame(animate); controls.update(); renderer.render(scene,camera); };
    animate();
    window.addEventListener("pagehide", () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resources.forEach((resource) => resource.dispose?.());
      renderer.dispose();
    });
  } catch (initializationError) {
    console.error("Osmerra terrain initialization failed", initializationError);
    loading.hidden = true;
    error.hidden = false;
  }
}
