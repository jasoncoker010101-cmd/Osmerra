export async function addStoryMap({ THREE, scene, terrainMesh, url }) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Story map data unavailable: ${response.status}`);
  const data = await response.json();
  const root = new THREE.Group();
  root.name = "Owner-confirmed story map locations";
  scene.add(root);

  const getTerrain = () => terrainMesh();
  const sampleHeight = (x, z) => {
    const mesh = getTerrain();
    if (!mesh) return 0;
    const ray = new THREE.Raycaster(
      new THREE.Vector3(x, 50, z),
      new THREE.Vector3(0, -1, 0),
      0,
      100
    );
    const hit = ray.intersectObject(mesh, false)[0];
    return hit ? hit.point.y : 0;
  };

  function addRegion(zone) {
    const polygon = zone.boundary;
    const shape = new THREE.Shape();
    shape.moveTo(polygon[0][0], -polygon[0][1]);
    for (const [x, n] of polygon.slice(1)) shape.lineTo(x, -n);
    shape.closePath();

    const geometry = new THREE.ShapeGeometry(shape);
    const positions = geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getY(i);
      positions.setXYZ(i, x, sampleHeight(x, z) + 0.025, z);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();

    const fill = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color: "#9a4b3d",
        transparent: true,
        opacity: 0.19,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    fill.name = "Monster Zone shading";
    fill.renderOrder = 5;
    root.add(fill);

    const outline = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12));
      for (let step = 0; step < steps; step++) {
        const t = step / steps;
        const x = a[0] + (b[0] - a[0]) * t;
        const n = a[1] + (b[1] - a[1]) * t;
        const z = -n;
        outline.push(new THREE.Vector3(x, sampleHeight(x, z) + 0.045, z));
      }
    }
    const edgeGeometry = new THREE.BufferGeometry().setFromPoints(outline);
    const edge = new THREE.LineLoop(
      edgeGeometry,
      new THREE.LineBasicMaterial({ color: "#efbd7f", transparent: true, opacity: 0.98 })
    );
    edge.name = "Monster Zone boundary";
    edge.renderOrder = 8;
    root.add(edge);
  }

  function makeLabel(text, width = 2.5) {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 112;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "rgba(35, 48, 39, 0.92)";
    context.fillRect(5, 5, 630, 102);
    context.strokeStyle = "#e5bd83";
    context.lineWidth = 5;
    context.strokeRect(7, 7, 626, 98);
    context.fillStyle = "#f7e6c7";
    context.font = "bold 42px Georgia";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text.toUpperCase(), 320, 57, 590);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false })
    );
    sprite.scale.set(width, width * 0.175, 1);
    sprite.renderOrder = 20;
    return sprite;
  }

  function addCave(cave) {
    const [x, northing] = cave.at;
    const z = -northing;
    const y = sampleHeight(x, z);
    const marker = new THREE.Group();
    marker.name = cave.name;
    marker.position.set(x, y + 0.055, z);
    const disk = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 32),
      new THREE.MeshBasicMaterial({ color: "#2e382e", transparent: true, opacity: 0.94, side: THREE.DoubleSide })
    );
    disk.rotation.x = -Math.PI / 2;
    disk.position.y = 0.005;
    marker.add(disk);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.035, 8, 36),
      new THREE.MeshBasicMaterial({ color: "#f0c47d" })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.025;
    marker.add(ring);
    const mouth = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#090e0d" })
    );
    mouth.scale.set(1.35, 0.8, 0.42);
    mouth.position.set(0, 0.11, 0);
    marker.add(mouth);
    root.add(marker);

    const label = makeLabel("Awakening Cave", 2.15);
    label.position.set(x + 0.1, y + 0.55, z - 0.48);
    root.add(label);
  }

  addRegion(data.monster_zone);
  addCave(data.cave);
  const [labelX, labelNorthing] = data.monster_zone.label_at;
  const zoneLabel = makeLabel("Monster Zone", 2.55);
  zoneLabel.position.set(labelX, sampleHeight(labelX, -labelNorthing) + 0.48, -labelNorthing);
  root.add(zoneLabel);

  return root;
}
