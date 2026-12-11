/* ============================================================================
   鷺江國小 3D 走路引導地圖 — 核心互動、導覽路線、相機控制與動態平面小地圖
   ============================================================================ */

(function () {
  // === Route & Photo Config from js/waypoints-config.js ===
  const ROUTES = window.LCPSConfig.ROUTES;
  const setImgWithFallback = window.LCPSConfig.setImgWithFallback;

  // === BUILDING 3D LABELS ===
  const WORLD_LABELS = [
    { text: '🏫 研究大樓 (7F・研習主棟)', pos: [8, 28.5, -34], cls: 'dest', jumpT: 0.82 },
    { text: '🛗 研究大樓 1F 電梯口', pos: [23.4, 5.2, -28.5], cls: 'elev', jumpT: 1.0 },
    { text: '🛗 八德樓透明無障礙電梯', pos: [-19.8, 19.5, -25.2], cls: 'elev', jumpT: null, orbitFocus: [-19.8, 6, -26] },
    { text: '🏛️ 鷺江樓 (民族路 7 號大門 / 穿堂)', pos: [-6, 22.8, 33], cls: '', jumpT: 0.0 },
    { text: '八德樓 (5F)', pos: [-28, 19.5, -31.5], cls: '', jumpT: null },
    { text: '耘愛樓 (5F)', pos: [40.5, 19.5, -33.5], cls: '', jumpT: null },
    { text: '忠孝樓 (4F)', pos: [54.5, 16.5, 5], cls: '', jumpT: null },
    { text: '和平樓 (4F)', pos: [35.5, 16.5, 33.5], cls: '', jumpT: null },
    { text: '四維樓 (5F・星光舞台)', pos: [-41.5, 19, 3], cls: '', jumpT: null },
    { text: '🏃 藍色六道操場', pos: [-4, 2.2, -2], cls: '', jumpT: 0.28 }
  ];

  // === SCENE SETUP ===
  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bd0f5);
  scene.fog = new THREE.FogExp2(0xc7e2f8, 0.0038);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.15, 420);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  // Lighting (Crisp sunny Taiwanese morning workshop vibe!)
  const hemiLight = new THREE.HemisphereLight(0xdff2ff, 0x8a9aa8, 0.85);
  hemiLight.position.set(0, 80, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff8eb, 1.15);
  sunLight.position.set(48, 72, 42);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 200;
  sunLight.shadow.camera.left = -78;
  sunLight.shadow.camera.right = 78;
  sunLight.shadow.camera.top = 78;
  sunLight.shadow.camera.bottom = -78;
  sunLight.shadow.bias = -0.0004;
  scene.add(sunLight);

  // Soft stylized clouds in sky
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 12; i++) {
    const cg = new THREE.Group();
    const ang = (i / 12) * Math.PI * 2;
    const rad = 75 + (i % 3) * 28;
    cg.position.set(Math.cos(ang) * rad, 48 + (i % 4) * 7, Math.sin(ang) * rad);
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(5 + j * 1.4, 10, 8), cloudMat);
      puff.scale.set(1.6, 0.55, 1.1);
      puff.position.set((j - 1) * 5.2, j % 2 ? 1.2 : 0, 0);
      cg.add(puff);
    }
    cloudGroup.add(cg);
  }
  scene.add(cloudGroup);

  // Build Campus 3D World!
  const campus = window.LCPSCampus.buildCampus(scene);

  // === ROUTE VISUALS (Glowing Ribbon + Animated Chevrons + Waypoint Beacons) ===
  const routeVisualGroup = new THREE.Group();
  scene.add(routeVisualGroup);

  let currentRouteKey = 'standard';
  let activeCurve = null;
  let chevrons = [];
  let beacons = [];

  function makeChevronMesh() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.55);
    shape.lineTo(0.45, -0.25);
    shape.lineTo(0.22, -0.25);
    shape.lineTo(0, 0.18);
    shape.lineTo(-0.22, -0.25);
    shape.lineTo(-0.45, -0.25);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    return new THREE.Mesh(geo, mat);
  }

  function makeBeaconMesh(numStr, isDest) {
    const g = new THREE.Group();
    const col = isDest ? 0xf43f5e : 0x0ea5e9;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.95, 24),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    g.add(ring);

    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.fillStyle = isDest ? '#f43f5e' : '#0284c7';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, 64, 66);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthTest: true
    }));
    sprite.scale.set(1.5, 1.5, 1);
    sprite.position.y = 2.9;
    g.add(sprite);
    return g;
  }

  function buildRouteVisuals(routeKey) {
    while (routeVisualGroup.children.length > 0) {
      routeVisualGroup.remove(routeVisualGroup.children[0]);
    }
    chevrons = [];
    beacons = [];

    const route = ROUTES[routeKey];
    const vecs = route.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    activeCurve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.28);

    // Glowing floor path ribbon
    const groundVecs = activeCurve.getPoints(120).map((v) => new THREE.Vector3(v.x, 0.22, v.z));
    const groundCurve = new THREE.CatmullRomCurve3(groundVecs);
    const tubeGeo = new THREE.TubeGeometry(groundCurve, 140, 0.22, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: routeKey === 'standard' ? 0x10b981 : 0x38bdf8,
      transparent: true,
      opacity: 0.78
    });
    routeVisualGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Animated floating directional chevrons
    for (let i = 0; i < 16; i++) {
      const ch = makeChevronMesh();
      ch.userData.offset = i / 16;
      routeVisualGroup.add(ch);
      chevrons.push(ch);
    }

    // Waypoint beacons
    route.waypoints.forEach((wp, idx) => {
      const pt = activeCurve.getPointAt(wp.t);
      const b = makeBeaconMesh(wp.num, idx === route.waypoints.length - 1);
      b.position.set(pt.x, 0, pt.z);
      b.userData.baseY = 0;
      routeVisualGroup.add(b);
      beacons.push(b);
    });
  }

  // === STATE ===
  let mode = 'guided'; // 'guided' | 'free' | 'orbit'
  let isPlaying = false;
  let walkProgress = 0.0; // 0..1
  let walkSpeed = 1.0;
  let activeWaypointIdx = 0;
  let elevatorOpenAmt = 0; // 0 closed .. 1 open

  // Guided look-around offset (user can drag to peek around while walking!)
  let guidedYawOffset = 0;
  let guidedPitchOffset = 0;

  // Free walk state
  const freePos = new THREE.Vector3(0, 1.7, 47.5);
  let freeYaw = 0; // 0 looks along -Z
  let freePitch = -0.04;
  const keysPressed = {};

  // Orbit camera state
  const orbitTarget = new THREE.Vector3(4, 3, 2);
  let orbitTheta = 0.42;
  let orbitPhi = 0.88;
  let orbitRadius = 86;

  // Pointer drag state
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;

  // === UI ELEMENTS ===
  const waypointListEl = document.getElementById('waypoint-list');
  const sliderEl = document.getElementById('route-slider');
  const pctEl = document.getElementById('progress-pct');
  const playBtn = document.getElementById('btn-play');
  const speedBtn = document.getElementById('btn-speed');
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const stepThumbImg = document.getElementById('step-thumb-img');
  const stepThumbBox = document.getElementById('step-thumb-box');
  const stepKickerEl = document.getElementById('step-kicker-text');
  const stepDistEl = document.getElementById('step-dist-tag');
  const stepHeadlineEl = document.getElementById('step-headline');
  const stepDescEl = document.getElementById('step-desc');
  const elevPanelEl = document.getElementById('elevator-panel');
  const walkHintEl = document.getElementById('walk-hint');
  const labelsLayer = document.getElementById('labels-layer');

  // Photo Lightbox Modal
  const photoModal = document.getElementById('photo-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalSource = document.getElementById('modal-source');

  function renderWaypointList() {
    const wps = ROUTES[currentRouteKey].waypoints;
    waypointListEl.innerHTML = '';
    wps.forEach((wp, idx) => {
      const div = document.createElement('div');
      div.className = 'waypoint-item' + (idx === activeWaypointIdx ? ' active' : '');
      div.innerHTML = `
        <div class="wp-num">${wp.num}</div>
        <div class="wp-info">
          <div class="wp-title">${wp.short}</div>
          <div class="wp-meta">距離起點 ${wp.dist}</div>
        </div>
      `;
      div.addEventListener('click', () => jumpToWaypoint(idx));
      waypointListEl.appendChild(div);
    });
  }

  function updateStepUI(idx) {
    const route = ROUTES[currentRouteKey];
    const wp = route.waypoints[idx];
    if (!wp) return;
    activeWaypointIdx = idx;

    stepKickerEl.textContent = `站點 ${wp.num} / ${route.waypoints.length}`;
    stepDistEl.textContent = `距校門 ${wp.dist} • ${route.estTime}`;
    stepHeadlineEl.textContent = wp.title;
    stepDescEl.textContent = wp.desc;
    setImgWithFallback(stepThumbImg, wp.photoSlot);
    stepThumbImg.alt = wp.short;

    // Highlight sidebar item
    const items = waypointListEl.querySelectorAll('.waypoint-item');
    items.forEach((el, i) => el.classList.toggle('active', i === idx));

    // Automatically reveal Elevator Floor Directory when arriving at the final station!
    if (idx === route.waypoints.length - 1 && walkProgress >= 0.94) {
      elevPanelEl.classList.add('open');
    } else if (walkProgress < 0.88) {
      elevPanelEl.classList.remove('open');
    }
  }

  function syncWaypointFromProgress(t) {
    const wps = ROUTES[currentRouteKey].waypoints;
    let best = 0;
    for (let i = 0; i < wps.length; i++) {
      if (t >= wps[i].t - 0.04) best = i;
    }
    if (best !== activeWaypointIdx) {
      updateStepUI(best);
    } else if (t >= 0.95) {
      elevPanelEl.classList.add('open');
    }
  }

  function jumpToWaypoint(idx) {
    const wps = ROUTES[currentRouteKey].waypoints;
    const clamped = Math.max(0, Math.min(wps.length - 1, idx));
    walkProgress = wps[clamped].t;
    guidedYawOffset = 0;
    guidedPitchOffset = 0;
    if (mode !== 'guided') setMode('guided');
    sliderEl.value = Math.round(walkProgress * 1000);
    pctEl.textContent = Math.round(walkProgress * 100) + '%';
    updateStepUI(clamped);
    if (clamped === wps.length - 1) {
      elevPanelEl.classList.add('open');
    }
  }

  function setMode(newMode) {
    mode = newMode;
    document.querySelectorAll('.pill-btn[data-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === newMode);
    });
    if (newMode !== 'guided') {
      isPlaying = false;
      playBtn.textContent = '▶ 開始走路導覽';
    }
    if (newMode === 'free') {
      const p = activeCurve.getPointAt(walkProgress);
      freePos.set(p.x, 1.75, p.z);
      const tang = activeCurve.getTangentAt(Math.min(0.99, walkProgress));
      freeYaw = Math.atan2(-tang.x, -tang.z);
      freePitch = -0.04;
      walkHintEl.classList.add('visible');
    } else {
      walkHintEl.classList.remove('visible');
    }
  }

  function switchRoute(routeKey) {
    currentRouteKey = routeKey;
    document.querySelectorAll('.route-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.route === routeKey);
    });
    buildRouteVisuals(routeKey);
    walkProgress = 0;
    isPlaying = false;
    playBtn.textContent = '▶ 開始走路導覽';
    sliderEl.value = 0;
    pctEl.textContent = '0%';
    elevPanelEl.classList.remove('open');
    renderWaypointList();
    updateStepUI(0);
  }

  // Create 3D projected HTML building labels
  const labelEls = WORLD_LABELS.map((item) => {
    const el = document.createElement('div');
    el.className = 'world-label ' + (item.cls || '');
    el.textContent = item.text;
    el.addEventListener('click', () => {
      if (item.jumpT !== null && item.jumpT !== undefined) {
        setMode('guided');
        walkProgress = item.jumpT;
        sliderEl.value = Math.round(walkProgress * 1000);
        pctEl.textContent = Math.round(walkProgress * 100) + '%';
        syncWaypointFromProgress(walkProgress);
        if (item.jumpT >= 0.99) elevPanelEl.classList.add('open');
      } else if (item.orbitFocus) {
        setMode('orbit');
        orbitTarget.set(item.orbitFocus[0], item.orbitFocus[1], item.orbitFocus[2]);
        orbitRadius = 32;
      }
    });
    labelsLayer.appendChild(el);
    return { el, pos: new THREE.Vector3(item.pos[0], item.pos[1], item.pos[2]) };
  });

  // === INTERACTIVE 2D MINI-MAP ===
  const miniCanvas = document.getElementById('minimap-canvas');
  const mctx = miniCanvas.getContext('2d');

  // Map world X [-52..62], Z [-45..55] to 186x156 canvas
  function worldToMini(x, z) {
    const mx = ((x + 54) / 120) * miniCanvas.width;
    const my = ((z + 44) / 102) * miniCanvas.height;
    return [mx, my];
  }

  function drawMiniMap(camPos, camDir) {
    const w = miniCanvas.width;
    const h = miniCanvas.height;
    mctx.clearRect(0, 0, w, h);

    // Background
    mctx.fillStyle = '#0d182b';
    mctx.fillRect(0, 0, w, h);

    // 民族路 along bottom
    const [rx, ry] = worldToMini(-54, 47);
    mctx.fillStyle = '#334155';
    mctx.fillRect(0, ry, w, 16);

    // Blue oval track
    const [tx, ty] = worldToMini(-4, -2);
    mctx.beginPath();
    mctx.ellipse(tx, ty, 44, 24, 0, 0, Math.PI * 2);
    mctx.fillStyle = '#1b6dc1';
    mctx.fill();
    mctx.beginPath();
    mctx.ellipse(tx, ty, 33, 15, 0, 0, Math.PI * 2);
    mctx.fillStyle = '#4fb3df';
    mctx.fill();

    // Buildings
    const bldgs = [
      { x: -32, z: 26, bw: 52, bd: 14, col: '#94b8aa', label: '鷺江樓' },
      { x: -10, z: -40, bw: 36, bd: 12, col: '#ec7c92', label: '研究大樓' },
      { x: -38, z: -36, bw: 22, bd: 10, col: '#e2e8f0', label: '八德' },
      { x: 28, z: -38, bw: 26, bd: 10, col: '#d8b48e', label: '耘愛' },
      { x: 50, z: -24, bw: 9, bd: 58, col: '#cbd5e1', label: '忠孝' },
      { x: 21, z: 28, bw: 29, bd: 10, col: '#cbd5e1', label: '和平' },
      { x: -46, z: -16, bw: 11, bd: 36, col: '#e2d7b5', label: '四維' }
    ];
    bldgs.forEach((b) => {
      const [x0, y0] = worldToMini(b.x, b.z);
      const [x1, y1] = worldToMini(b.x + b.bw, b.z + b.bd);
      mctx.fillStyle = b.col;
      mctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      mctx.fillStyle = '#0f172a';
      mctx.font = 'bold 8px sans-serif';
      mctx.textAlign = 'center';
      mctx.textBaseline = 'middle';
      mctx.fillText(b.label, (x0 + x1) / 2, (y0 + y1) / 2);
    });

    // Route polyline
    if (activeCurve) {
      const pts = activeCurve.getPoints(50);
      mctx.beginPath();
      pts.forEach((p, i) => {
        const [px, py] = worldToMini(p.x, p.z);
        if (i === 0) mctx.moveTo(px, py);
        else mctx.lineTo(px, py);
      });
      mctx.strokeStyle = currentRouteKey === 'standard' ? '#34d399' : '#38bdf8';
      mctx.lineWidth = 2.6;
      mctx.stroke();
    }

    // Waypoint dots
    ROUTES[currentRouteKey].waypoints.forEach((wp, idx) => {
      const pt = activeCurve.getPointAt(wp.t);
      const [wx, wy] = worldToMini(pt.x, pt.z);
      mctx.beginPath();
      mctx.arc(wx, wy, idx === activeWaypointIdx ? 4.2 : 2.8, 0, Math.PI * 2);
      mctx.fillStyle = idx === ROUTES[currentRouteKey].waypoints.length - 1 ? '#f43f5e' : '#fef08a';
      mctx.fill();
    });

    // Visitor position & viewing cone
    const [vx, vy] = worldToMini(camPos.x, camPos.z);
    const angle = Math.atan2(camDir.z, camDir.x);
    mctx.beginPath();
    mctx.moveTo(vx, vy);
    mctx.arc(vx, vy, 15, angle - 0.45, angle + 0.45);
    mctx.closePath();
    mctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    mctx.fill();

    mctx.beginPath();
    mctx.arc(vx, vy, 4.2, 0, Math.PI * 2);
    mctx.fillStyle = '#38bdf8';
    mctx.fill();
    mctx.lineWidth = 1.6;
    mctx.strokeStyle = '#ffffff';
    mctx.stroke();

    // True North indicator (campus is rotated ~30 deg CCW from true North)
    mctx.save();
    mctx.translate(18, 18);
    mctx.rotate(0.52); // ~30 degrees
    mctx.fillStyle = '#f43f5e';
    mctx.beginPath();
    mctx.moveTo(0, -10); mctx.lineTo(4, 2); mctx.lineTo(-4, 2); mctx.closePath();
    mctx.fill();
    mctx.restore();
    mctx.fillStyle = '#fda4af';
    mctx.font = 'bold 9px sans-serif';
    mctx.fillText('N', 28, 14);
  }

  miniCanvas.addEventListener('click', (e) => {
    const rect = miniCanvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * miniCanvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * miniCanvas.height;
    let bestIdx = 0;
    let bestDist = Infinity;
    ROUTES[currentRouteKey].waypoints.forEach((wp, idx) => {
      const pt = activeCurve.getPointAt(wp.t);
      const [wx, wy] = worldToMini(pt.x, pt.z);
      const d = Math.hypot(wx - cx, wy - cy);
      if (d < bestDist) { bestDist = d; bestIdx = idx; }
    });
    if (bestDist < 36) jumpToWaypoint(bestIdx);
  });

  // === CONTROLS & EVENTS ===
  playBtn.addEventListener('click', () => {
    if (mode !== 'guided') setMode('guided');
    if (walkProgress >= 0.995) {
      walkProgress = 0;
      elevPanelEl.classList.remove('open');
    }
    isPlaying = !isPlaying;
    playBtn.textContent = isPlaying ? '⏸ 暫停導覽' : '▶ 開始走路導覽';
  });

  speedBtn.addEventListener('click', () => {
    walkSpeed = walkSpeed === 1.0 ? 1.6 : walkSpeed === 1.6 ? 2.4 : 1.0;
    speedBtn.textContent = `速度 ${walkSpeed}x`;
  });

  prevBtn.addEventListener('click', () => jumpToWaypoint(activeWaypointIdx - 1));
  nextBtn.addEventListener('click', () => jumpToWaypoint(activeWaypointIdx + 1));

  sliderEl.addEventListener('input', () => {
    if (mode !== 'guided') setMode('guided');
    walkProgress = Number(sliderEl.value) / 1000;
    pctEl.textContent = Math.round(walkProgress * 100) + '%';
    syncWaypointFromProgress(walkProgress);
  });

  document.querySelectorAll('.pill-btn[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  document.querySelectorAll('.route-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchRoute(btn.dataset.route));
  });

  // Sidebar collapse
  const sidebarEl = document.getElementById('sidebar');
  const sidebarFab = document.getElementById('sidebar-toggle-fab');
  document.getElementById('btn-collapse-sidebar').addEventListener('click', () => {
    sidebarEl.classList.add('collapsed');
    sidebarFab.classList.add('visible');
  });
  sidebarFab.addEventListener('click', () => {
    sidebarEl.classList.remove('collapsed');
    sidebarFab.classList.remove('visible');
  });

  // Elevator panel close/reopen
  document.getElementById('btn-close-elev').addEventListener('click', () => {
    elevPanelEl.classList.remove('open');
  });
  document.getElementById('btn-show-elev').addEventListener('click', () => {
    elevPanelEl.classList.toggle('open');
  });

  // Photo lightbox modal
  stepThumbBox.addEventListener('click', () => {
    const wp = ROUTES[currentRouteKey].waypoints[activeWaypointIdx];
    setImgWithFallback(modalImg, wp.photoSlot);
    modalTitle.textContent = `站點 ${wp.num}：${wp.title}`;
    modalDesc.textContent = wp.desc;
    modalSource.textContent = wp.imgSource;
    photoModal.classList.add('open');
  });
  document.getElementById('btn-close-modal').addEventListener('click', () => photoModal.classList.remove('open'));
  photoModal.addEventListener('click', (e) => {
    if (e.target === photoModal) photoModal.classList.remove('open');
  });

  // Share / QR Code Modal (for GitHub Pages workshop distribution)
  const shareModal = document.getElementById('share-modal');
  const shareQrImg = document.getElementById('share-qr-img');
  const shareUrlInput = document.getElementById('share-url-input');
  const shareStatusMsg = document.getElementById('share-status-msg');
  document.getElementById('btn-share-qr').addEventListener('click', () => {
    const url = window.location.href.split('#')[0];
    shareUrlInput.value = url;
    shareQrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(url)}`;
    shareStatusMsg.textContent = url.startsWith('http://localhost') || url.startsWith('file:')
      ? '提醒：目前為本機網址，推送至 GitHub Pages 後此處會自動產生公開分享 QR Code！'
      : '已產生公開網址 QR Code，可直接截圖或印出供研習來賓掃碼！';
    shareModal.classList.add('open');
  });
  document.getElementById('btn-close-share').addEventListener('click', () => shareModal.classList.remove('open'));
  shareModal.addEventListener('click', (e) => {
    if (e.target === shareModal) shareModal.classList.remove('open');
  });
  document.getElementById('btn-copy-url').addEventListener('click', () => {
    shareUrlInput.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrlInput.value).then(() => {
        shareStatusMsg.textContent = '✅ 已複製網址！可直接貼到研習 LINE 群組或公文附件。';
      });
    } else {
      document.execCommand('copy');
      shareStatusMsg.textContent = '✅ 已複製網址！';
    }
  });

  // Pointer & Wheel Camera Controls
  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    if (mode === 'orbit') {
      orbitTheta -= dx * 0.006;
      orbitPhi = Math.max(0.18, Math.min(1.42, orbitPhi - dy * 0.005));
    } else if (mode === 'free') {
      freeYaw -= dx * 0.0045;
      freePitch = Math.max(-0.85, Math.min(0.85, freePitch - dy * 0.0045));
    } else {
      guidedYawOffset = Math.max(-1.6, Math.min(1.6, guidedYawOffset - dx * 0.0045));
      guidedPitchOffset = Math.max(-0.55, Math.min(0.65, guidedPitchOffset - dy * 0.004));
    }
  });

  dom.addEventListener('wheel', (e) => {
    if (mode === 'orbit') {
      orbitRadius = Math.max(22, Math.min(155, orbitRadius + e.deltaY * 0.05));
    } else if (mode === 'guided') {
      // Scroll gently steps forward/backward along route!
      walkProgress = Math.max(0, Math.min(1, walkProgress + e.deltaY * 0.00025));
      sliderEl.value = Math.round(walkProgress * 1000);
      pctEl.textContent = Math.round(walkProgress * 100) + '%';
      syncWaypointFromProgress(walkProgress);
    }
  }, { passive: true });

  window.addEventListener('keydown', (e) => { keysPressed[e.code] = true; });
  window.addEventListener('keyup', (e) => { keysPressed[e.code] = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // === MAIN ANIMATION LOOP ===
  const clock = new THREE.Clock();
  const tmpDir = new THREE.Vector3();
  const tmpProj = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // 1. Animate guided auto-walk
    if (mode === 'guided' && isPlaying) {
      walkProgress += dt * 0.036 * walkSpeed;
      // Gently decay manual look-around offset while walking
      guidedYawOffset *= Math.pow(0.18, dt);
      guidedPitchOffset *= Math.pow(0.18, dt);

      if (walkProgress >= 1.0) {
        walkProgress = 1.0;
        isPlaying = false;
        playBtn.textContent = '↻ 重新走路導覽';
        elevPanelEl.classList.add('open');
      }
      sliderEl.value = Math.round(walkProgress * 1000);
      pctEl.textContent = Math.round(walkProgress * 100) + '%';
      syncWaypointFromProgress(walkProgress);
    }

    // 2. Position Camera based on mode
    if (mode === 'guided' && activeCurve) {
      const pos = activeCurve.getPointAt(walkProgress);
      const bob = isPlaying ? Math.sin(elapsed * 9.5 * walkSpeed) * 0.065 : Math.sin(elapsed * 1.8) * 0.015;
      camera.position.set(pos.x, pos.y + bob, pos.z);

      let lookTarget;
      const wps = ROUTES[currentRouteKey].waypoints;
      const curWp = wps[activeWaypointIdx];
      if (walkProgress > 0.96) {
        // Face directly into the opening 研究大樓 1F elevator doors!
        lookTarget = new THREE.Vector3(23.4, 1.8, -36.5);
      } else if (!isPlaying && curWp && curWp.lookAt && Math.abs(walkProgress - curWp.t) < 0.025) {
        // Curated landmark framing when paused right at a waypoint
        lookTarget = new THREE.Vector3(curWp.lookAt[0], curWp.lookAt[1], curWp.lookAt[2]);
      } else {
        const aheadT = Math.min(1.0, walkProgress + 0.045);
        lookTarget = activeCurve.getPointAt(aheadT);
        lookTarget.y = pos.y + 0.05;
      }

      // Apply optional user look-around offset
      const baseVec = lookTarget.clone().sub(camera.position).normalize();
      const baseYaw = Math.atan2(baseVec.x, baseVec.z);
      const basePitch = Math.asin(Math.max(-0.95, Math.min(0.95, baseVec.y)));
      const finalYaw = baseYaw + guidedYawOffset;
      const finalPitch = Math.max(-0.75, Math.min(0.85, basePitch + guidedPitchOffset));
      const dir = new THREE.Vector3(
        Math.sin(finalYaw) * Math.cos(finalPitch),
        Math.sin(finalPitch),
        Math.cos(finalYaw) * Math.cos(finalPitch)
      );
      camera.lookAt(camera.position.clone().add(dir));
    } else if (mode === 'free') {
      const moveSpeed = 11.5 * dt;
      const forward = new THREE.Vector3(-Math.sin(freeYaw), 0, -Math.cos(freeYaw));
      const right = new THREE.Vector3(Math.cos(freeYaw), 0, -Math.sin(freeYaw));
      if (keysPressed['KeyW'] || keysPressed['ArrowUp']) freePos.addScaledVector(forward, moveSpeed);
      if (keysPressed['KeyS'] || keysPressed['ArrowDown']) freePos.addScaledVector(forward, -moveSpeed);
      if (keysPressed['KeyD'] || keysPressed['ArrowRight']) freePos.addScaledVector(right, moveSpeed);
      if (keysPressed['KeyA'] || keysPressed['ArrowLeft']) freePos.addScaledVector(right, -moveSpeed);
      freePos.x = Math.max(-44, Math.min(48, freePos.x));
      freePos.z = Math.max(-35, Math.min(54, freePos.z));

      camera.position.copy(freePos);
      const lookDir = new THREE.Vector3(
        -Math.sin(freeYaw) * Math.cos(freePitch),
        Math.sin(freePitch),
        -Math.cos(freeYaw) * Math.cos(freePitch)
      );
      camera.lookAt(freePos.clone().add(lookDir));
    } else {
      // Bird's-eye 3D Orbit
      camera.position.set(
        orbitTarget.x + orbitRadius * Math.sin(orbitPhi) * Math.sin(orbitTheta),
        orbitTarget.y + orbitRadius * Math.cos(orbitPhi),
        orbitTarget.z + orbitRadius * Math.sin(orbitPhi) * Math.cos(orbitTheta)
      );
      camera.lookAt(orbitTarget);
    }

    // 3. Animate 3D Route Chevrons & Beacons
    if (activeCurve) {
      chevrons.forEach((ch) => {
        const u = (ch.userData.offset + elapsed * 0.085) % 1.0;
        const p = activeCurve.getPointAt(u);
        const tang = activeCurve.getTangentAt(u);
        ch.position.set(p.x, 0.32 + Math.sin(elapsed * 4 + u * 18) * 0.05, p.z);
        ch.rotation.y = Math.atan2(tang.x, tang.z);
      });
      beacons.forEach((b, idx) => {
        b.children[1].position.y = 2.8 + Math.sin(elapsed * 2.6 + idx) * 0.18;
      });
    }

    // 4. Animate 研究大樓 1F Sliding Elevator Doors (open smoothly when visitor is close!)
    const distToElev = Math.hypot(camera.position.x - 23.4, camera.position.z - (-34.5));
    const targetOpen = (distToElev < 8.5 || walkProgress >= 0.93) ? 1.0 : 0.0;
    elevatorOpenAmt += (targetOpen - elevatorOpenAmt) * Math.min(1, dt * 3.5);
    campus.researchDoors.left.position.x = 22.89 - elevatorOpenAmt * 0.82;
    campus.researchDoors.right.position.x = 23.91 + elevatorOpenAmt * 0.82;

    // 5. Animate 八德樓 External Glass Elevator Cabin & Gently Waving Flags & Clouds
    campus.glassCabin.position.y = 8.2 + Math.sin(elapsed * 0.45) * 5.8;
    campus.flags.forEach((f, idx) => {
      f.rotation.y = Math.sin(elapsed * 3.2 + idx) * 0.18;
    });
    cloudGroup.rotation.y = elapsed * 0.008;

    // 6. Update 3D Projected Labels
    labelEls.forEach(({ el, pos }) => {
      tmpProj.copy(pos).project(camera);
      const dist = camera.position.distanceTo(pos);
      if (tmpProj.z > 1 || dist > 180) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        const x = (tmpProj.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-tmpProj.y * 0.5 + 0.5) * window.innerHeight;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.opacity = mode === 'orbit' ? '0.96' : (dist < 6 ? '0.2' : '0.88');
        el.style.pointerEvents = 'auto';
      }
    });

    // 7. Update 2D Live Mini-Map
    camera.getWorldDirection(tmpDir);
    drawMiniMap(camera.position, tmpDir);

    renderer.render(scene, camera);
  }

  // Initialize default route & hide loading overlay
  switchRoute('standard');
  animate();
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 450);
})();
