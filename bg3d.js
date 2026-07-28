// ============================================================
// NOOR HAIR STUDIO — Premium Three.js Background
// Flowing hair-strand ribbons + golden particle field + 
// volumetric light rays + scroll/mouse reactivity
// ============================================================
(function () {
  if (!window.THREE) return;
  const canvas = document.getElementById('bg3d');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 10;

  const group = new THREE.Group();
  scene.add(group);

  // === FLOWING HAIR STRANDS (CatmullRom tubes) ===
  const strandColors = [0xc99a78, 0xf0c9a0, 0xa5714f, 0xd4a574, 0x8d6c5a];
  const strandCount = 5;

  for (let i = 0; i < strandCount; i++) {
    const pts = [];
    const segments = 12;
    for (let j = 0; j < segments; j++) {
      const t = j / (segments - 1);
      pts.push(new THREE.Vector3(
        Math.sin(j * 0.7 + i * 1.5) * (2.5 + i * 0.3),
        (t - 0.5) * 10,
        Math.cos(j * 0.5 + i * 2.1) * (1.5 + i * 0.2)
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 160, 0.025 + i * 0.005, 10, false);
    const mat = new THREE.MeshBasicMaterial({ 
      color: strandColors[i], 
      transparent: true, 
      opacity: 0.25 + i * 0.03,
      side: THREE.DoubleSide
    });
    const strand = new THREE.Mesh(geo, mat);
    strand.rotation.y = i * 0.8;
    strand.userData.baseRotY = strand.rotation.y;
    strand.userData.speed = 0.0003 + i * 0.0001;
    strand.userData.phase = i * 1.2;
    group.add(strand);
  }

  // === GOLDEN PARTICLE FIELD ===
  const particleCount = 400;
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const speeds = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    sizes[i] = Math.random() * 0.04 + 0.01;
    speeds[i] = Math.random() * 0.002 + 0.001;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const pMat = new THREE.PointsMaterial({ 
    color: 0xf0c9a0, 
    size: 0.035, 
    transparent: true, 
    opacity: 0.5,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  // === VOLUMETRIC LIGHT RAYS (simple planes) ===
  const rayCount = 6;
  const rays = [];
  for (let i = 0; i < rayCount; i++) {
    const rayGeo = new THREE.PlaneGeometry(0.5, 12);
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xc99a78,
      transparent: true,
      opacity: 0.03 + Math.random() * 0.04,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 8,
      -2 - Math.random() * 3
    );
    ray.rotation.z = (Math.random() - 0.5) * 0.5;
    ray.userData.speed = 0.0002 + Math.random() * 0.0003;
    ray.userData.phase = Math.random() * Math.PI * 2;
    rays.push(ray);
    group.add(ray);
  }

  // === MOUSE & SCROLL TRACKING ===
  let mouseX = 0, mouseY = 0;
  let targetRotX = 0, targetRotY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function getScrollFraction() {
    const max = document.body.scrollHeight - window.innerHeight;
    return max > 0 ? window.scrollY / max : 0;
  }

  // === ANIMATION LOOP ===
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    const scrollFrac = getScrollFraction();

    // Smooth mouse follow
    targetRotX = mouseY * 0.3;
    targetRotY = mouseX * 0.2;

    group.rotation.x += (targetRotX - group.rotation.x) * 0.03;
    group.rotation.y += (targetRotY + scrollFrac * Math.PI * 0.8 - group.rotation.y) * 0.02;

    // Animate strands with wave motion
    group.children.forEach((child, i) => {
      if (child.userData.speed) {
        child.rotation.y = child.userData.baseRotY + Math.sin(time * 0.3 + child.userData.phase) * 0.15;
        child.position.y = Math.sin(time * 0.2 + child.userData.phase) * 0.3;
      }
    });

    // Animate particles
    const posArray = particles.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3 + 1] += speeds[i];
      posArray[i * 3] += Math.sin(time * 0.5 + i) * 0.001;
      if (posArray[i * 3 + 1] > 9) posArray[i * 3 + 1] = -9;
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y = time * 0.02;

    // Animate light rays
    rays.forEach(ray => {
      ray.material.opacity = 0.03 + Math.sin(time * ray.userData.speed * 100 + ray.userData.phase) * 0.03;
      ray.rotation.z += ray.userData.speed;
    });

    // Camera parallax
    camera.position.z = 10 - scrollFrac * 2;
    camera.position.x = Math.sin(scrollFrac * Math.PI) * 0.5;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();