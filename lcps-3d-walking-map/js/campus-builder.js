/* ============================================================================
   新北市蘆洲區鷺江國民小學 3D 校園與研究大樓建築產生器
   Coordinate System: 1 unit = 1 meter, Y = Up
   -Z = NNW (entering campus from 民族路7號 main gate toward 研究大樓)
   +Z = SSE (民族路 street side)
   +X = ENE (和平樓 / 耘愛樓 / 忠孝樓 / 民權路)
   -X = WSW (四維樓 / 八德樓)
   ============================================================================ */

window.LCPSCampus = (function () {
  function makeCanvasTex(w, h, drawFn, repeatX, repeatY) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    if (repeatX || repeatY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX || 1, repeatY || 1);
    }
    return tex;
  }

  function makeTileTex(baseColor, lineColor, cols, rows) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);
      // Subtle tile tone variance
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = ((r * 7 + c * 13) % 5) - 2;
          ctx.fillStyle = v > 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.03)';
          ctx.fillRect((c * w) / cols, (r * h) / rows, w / cols, h / rows);
        }
      }
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= cols; i++) {
        const x = (i * w) / cols;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        const y = (j * h) / rows;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }, 4, 4);
  }

  function makeSignMesh(text, subText, width, height, opts) {
    opts = opts || {};
    const bg = opts.bg || '#5c3322';
    const fg = opts.fg || '#f7d683';
    const fontSize = opts.fontSize || 48;
    const border = opts.border || null;
    const tex = makeCanvasTex(Math.max(256, Math.round(width * 80)), Math.max(128, Math.round(height * 80)), (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = 8;
        ctx.strokeRect(6, 6, w - 12, h - 12);
      }
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${fontSize}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
      if (subText) {
        ctx.fillText(text, w / 2, h * 0.38);
        ctx.font = `600 ${Math.round(fontSize * 0.52)}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
        ctx.fillStyle = opts.subColor || '#e2e8f0';
        ctx.fillText(subText, w / 2, h * 0.74);
      } else {
        ctx.fillText(text, w / 2, h / 2);
      }
    });
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      metalness: 0.1,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveMap: opts.emissive ? tex : null,
      emissiveIntensity: opts.emissiveIntensity || 0
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  }

  function addBox(parent, w, h, d, mat, x, y, z, shadow) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (shadow !== false) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
    parent.add(m);
    return m;
  }

  function buildTree(parent, x, z, scale) {
    scale = scale || 1;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 2.6 * scale, 8), trunkMat);
    trunk.position.y = 1.3 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const leafColors = [0x2f7d44, 0x3b8f50, 0x4ca15a];
    const offsets = [
      [0, 3.6, 0, 1.8],
      [-0.9, 3.0, 0.6, 1.3],
      [0.9, 3.1, -0.5, 1.35],
      [0.2, 4.3, 0.3, 1.25]
    ];
    offsets.forEach((o, i) => {
      const f = new THREE.Mesh(
        new THREE.DodecahedronGeometry(o[3] * scale, 1),
        new THREE.MeshStandardMaterial({ color: leafColors[i % leafColors.length], roughness: 0.85 })
      );
      f.position.set(o[0] * scale, o[1] * scale, o[2] * scale);
      f.castShadow = true;
      f.receiveShadow = true;
      g.add(f);
    });
    parent.add(g);
  }

  function buildBasketballHoop(parent, x, z, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.3 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4, metalness: 0.5 });
    addBox(g, 0.7, 0.45, 1.1, blueMat, 0, 0.225, -0.5);
    addBox(g, 0.16, 3.2, 0.16, blueMat, 0, 1.6, -0.2);
    addBox(g, 0.14, 0.14, 0.9, blueMat, 0, 3.1, 0.25);
    addBox(g, 1.6, 1.05, 0.08, whiteMat, 0, 3.25, 0.7);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 18), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 2.95, 0.96);
    g.add(rim);
    parent.add(g);
  }

  function buildOvalTrackAndCourts(parent) {
    const trackTex = makeCanvasTex(2048, 1024, (ctx, w, h) => {
      // Base light concrete surround
      ctx.fillStyle = '#cfd8e3';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const straightHalf = 460;
      const outerR = 455;
      const innerR = 305;

      function traceStadium(r) {
        ctx.beginPath();
        ctx.arc(cx - straightHalf, cy, r, Math.PI / 2, Math.PI * 1.5);
        ctx.arc(cx + straightHalf, cy, r, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
      }

      // Outer blue track fill
      traceStadium(outerR);
      ctx.fillStyle = '#1b6dc1';
      ctx.fill();

      // 6 crisp white running lanes
      const laneCount = 6;
      const laneW = (outerR - innerR) / laneCount;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 4;
      for (let i = 0; i <= laneCount; i++) {
        traceStadium(innerR + i * laneW);
        ctx.stroke();
      }

      // Lane numbers along top straightaway (near 研究大樓)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < laneCount; i++) {
        const rMid = innerR + (i + 0.5) * laneW;
        ctx.fillText(String(i + 1), cx - straightHalf + 80, cy - rMid);
        ctx.fillText(String(i + 1), cx + straightHalf - 80, cy + rMid);
      }

      // Inner sky-blue infield
      traceStadium(innerR - 4);
      ctx.fillStyle = '#4fb3df';
      ctx.fill();

      // Draw 3 basketball courts inside oval matching 鷺江校景 (67).jpg
      // Center court: Coral Red + Royal Blue
      const drawCourt = (x, y, cw, ch, paintColor, keyColor) => {
        ctx.fillStyle = paintColor;
        ctx.fillRect(x, y, cw, ch);
        // Key / paint boxes top & bottom
        ctx.fillStyle = keyColor;
        ctx.fillRect(x, y, cw, ch * 0.28);
        ctx.fillRect(x, y + ch * 0.72, cw, ch * 0.28);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, cw, ch);
        // Center line
        ctx.beginPath();
        ctx.moveTo(x, y + ch / 2);
        ctx.lineTo(x + cw, y + ch / 2);
        ctx.stroke();
        // Center circle
        ctx.beginPath();
        ctx.arc(x + cw / 2, y + ch / 2, 34, 0, Math.PI * 2);
        ctx.fillStyle = '#f5e1c8';
        ctx.fill();
        ctx.stroke();
        // 3-point arcs
        ctx.beginPath();
        ctx.arc(x + cw / 2, y + 26, cw * 0.36, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + cw / 2, y + ch - 26, cw * 0.36, 1.1 * Math.PI, 1.9 * Math.PI);
        ctx.stroke();
      };

      // Left (West) court: Tan + Olive Green
      drawCourt(cx - 560, cy - 220, 290, 440, '#ebd0b3', '#7ea47a');
      // Center court: Coral Red + Royal Blue
      drawCourt(cx - 165, cy - 235, 330, 470, '#c86764', '#3165b8');
      // Right (East) court: Tan + Olive Green
      drawCourt(cx + 270, cy - 220, 290, 440, '#ebd0b3', '#7ea47a');
    });

    const trackPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(66, 35),
      new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.82 })
    );
    trackPlane.rotation.x = -Math.PI / 2;
    trackPlane.position.set(-4, 0.04, -2);
    trackPlane.receiveShadow = true;
    parent.add(trackPlane);

    // Basketball hoops around courts
    buildBasketballHoop(parent, -4, -10.5, 0);
    buildBasketballHoop(parent, -4, 6.5, Math.PI);
    buildBasketballHoop(parent, 12, -10.2, 0);
    buildBasketballHoop(parent, 12, 6.2, Math.PI);
    buildBasketballHoop(parent, -20, -10.2, 0);
  }

  function buildLujiangBuildingAndGate(parent) {
    const g = new THREE.Group();
    const mintWallMat = new THREE.MeshStandardMaterial({
      map: makeTileTex('#b8cbc2', 'rgba(0,0,0,0.08)', 8, 8),
      roughness: 0.72
    });
    const tanSpandrelMat = new THREE.MeshStandardMaterial({
      map: makeTileTex('#d9c29c', 'rgba(0,0,0,0.07)', 8, 4),
      roughness: 0.75
    });
    const darkInteriorMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.9 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x6ea8c9, roughness: 0.2, metalness: 0.35 });
    const silverRoofMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.5 });

    // Building footprint: X from -32 to +20 (width 52), Z from +26 to +40 (depth 14)
    // Open 1F Breezeway (穿堂): X from -9.5 to +9.5 (width 19), Y from 0 to 4.2, full depth Z +26 to +40!
    // Left 1F wing (X: -32 to -9.5)
    addBox(g, 22.5, 4.2, 14, mintWallMat, -20.75, 2.1, 33);
    // Right 1F wing (X: +9.5 to +20)
    addBox(g, 10.5, 4.2, 14, mintWallMat, 14.75, 2.1, 33);

    // Floors 2F–4F above everything (Y: 4.2 to 15.6)
    addBox(g, 52, 11.4, 14, mintWallMat, -6, 9.9, 33);

    // Front & Back balcony spandrel bands + window bays on 2F–4F
    for (let fl = 0; fl < 3; fl++) {
      const yBase = 4.6 + fl * 3.7;
      for (let bx = -28; bx <= 16; bx += 5.5) {
        // Front (民族路 side, Z = +40.05)
        addBox(g, 4.5, 1.15, 0.35, tanSpandrelMat, bx, yBase + 0.55, 40.15);
        addBox(g, 4.3, 1.85, 0.15, fl === 0 ? glassMat : darkInteriorMat, bx, yBase + 2.1, 39.95, false);
        // Back (Track side, Z = +25.95)
        addBox(g, 4.5, 1.15, 0.35, tanSpandrelMat, bx, yBase + 0.55, 25.85);
        addBox(g, 4.3, 1.85, 0.15, darkInteriorMat, bx, yBase + 2.1, 26.05, false);
      }
    }

    // 5F Curved Barrel-Vault Gym Roof (活動中心) — signature landmark of 鷺江樓!
    const gymGroup = new THREE.Group();
    gymGroup.position.set(-6, 15.6, 33);
    // Side walls of 5F gym
    addBox(gymGroup, 42, 4.2, 13.4, tanSpandrelMat, 0, 2.1, 0);
    // 5 tall window bays facing track & street
    for (let i = -2; i <= 2; i++) {
      addBox(gymGroup, 6.2, 3.2, 13.7, glassMat, i * 7.6, 2.2, 0, false);
    }
    // Curved silver barrel vault roof
    const vaultGeo = new THREE.CylinderGeometry(7.2, 7.2, 42.5, 24, 1, false, 0, Math.PI);
    vaultGeo.rotateZ(Math.PI / 2);
    vaultGeo.scale(1, 0.38, 1);
    const vault = new THREE.Mesh(vaultGeo, silverRoofMat);
    vault.position.set(0, 4.1, 0);
    vault.castShadow = true;
    vault.receiveShadow = true;
    gymGroup.add(vault);
    // Curved mint structural ribs across barrel vault
    for (let i = -2; i <= 2; i++) {
      const ribGeo = new THREE.CylinderGeometry(7.45, 7.45, 0.7, 20, 1, false, 0, Math.PI);
      ribGeo.rotateZ(Math.PI / 2);
      ribGeo.scale(1, 0.39, 1);
      const rib = new THREE.Mesh(ribGeo, mintWallMat);
      rib.position.set(i * 7.6 + 3.8, 4.1, 0);
      gymGroup.add(rib);
    }
    g.add(gymGroup);

    // === 1F 穿堂 (Maroon-Red 6-Lane Indoor Track Breezeway) ===
    const maroonTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#7c2d3a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      for (let i = 1; i < 8; i++) {
        const x = (i * w) / 8;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    });
    const breezewayFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(19, 16.5),
      new THREE.MeshStandardMaterial({ map: maroonTex, roughness: 0.7 })
    );
    breezewayFloor.rotation.x = -Math.PI / 2;
    breezewayFloor.position.set(0, 0.38, 33.2);
    breezewayFloor.receiveShadow = true;
    g.add(breezewayFloor);

    // Ribbed metallic ceiling inside 穿堂 + warm recessed downlights
    const ceilingTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#b4b8c2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#8b919e';
      for (let x = 0; x < w; x += 14) ctx.fillRect(x, 0, 5, h);
    });
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(19.2, 14.2),
      new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.5 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.16, 33);
    g.add(ceiling);

    // Recessed glowing ceiling lights in 穿堂
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff7e6 });
    for (let lx = -6; lx <= 6; lx += 4) {
      for (let lz = 28; lz <= 38; lz += 5) {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), lightMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(lx, 4.14, lz);
        g.add(disc);
      }
    }

    // Two Iconic Central Cylindrical Mosaic Pillars (白鷺鷥綠林柱 & 粉彩花鳥柱)
    const egretTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1e7b34');
      grad.addColorStop(0.45, '#59b23c');
      grad.addColorStop(0.75, '#4c806d');
      grad.addColorStop(1, '#1d5669');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Tree trunks & foliage circles
      ctx.fillStyle = '#5c4028';
      ctx.fillRect(w * 0.56, h * 0.25, 42, h * 0.55);
      ctx.fillStyle = '#2d8c3e';
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.arc((i * 53) % w, 40 + (i * 23) % 140, 32, 0, Math.PI * 2);
        ctx.fill();
      }
      // Flying white egret silhouette (白鷺鷥)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w * 0.34, h * 0.56, 48, 16, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.52);
      ctx.quadraticCurveTo(w * 0.42, h * 0.36, w * 0.52, h * 0.46);
      ctx.lineTo(w * 0.38, h * 0.56);
      ctx.fill();
      // Rocks at bottom
      ctx.fillStyle = '#5f7f78';
      ctx.beginPath();
      ctx.arc(w * 0.45, h * 0.88, 70, Math.PI, 0);
      ctx.arc(w * 0.65, h * 0.9, 60, Math.PI, 0);
      ctx.fill();
      // Mosaic grid overlay
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });

    const floralTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#f3d5c0');
      grad.addColorStop(0.55, '#e8a2a8');
      grad.addColorStop(1, '#3c999c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.arc(40 + i * 48, 220 + Math.sin(i) * 90, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      for (let x = 0; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });

    const pillar1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 3.8, 20),
      new THREE.MeshStandardMaterial({ map: egretTex, roughness: 0.45 })
    );
    pillar1.position.set(0, 2.25, 35.8);
    pillar1.castShadow = true;
    g.add(pillar1);

    const pillar2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 3.8, 20),
      new THREE.MeshStandardMaterial({ map: floralTex, roughness: 0.45 })
    );
    pillar2.position.set(0, 2.25, 30.2);
    pillar2.castShadow = true;
    g.add(pillar2);

    // Hanging White-Framed Welcome TV Monitor (mounted on pillar2 facing incoming visitors!)
    const tvFrame = addBox(g, 2.8, 1.55, 0.22, new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3 }), 0, 3.05, 31.1);
    const tvScreen = makeSignMesh(
      '歡迎蒞臨 鷺江國小研習',
      '請直行穿過操場前往「研究大樓 1F 電梯」',
      2.55, 1.32,
      { bg: '#0f4c5c', fg: '#fef08a', subColor: '#ffffff', fontSize: 30, emissive: '#0ea5e9', emissiveIntensity: 0.45 }
    );
    tvScreen.position.set(0, 3.05, 31.22);
    g.add(tvScreen);

    // Sculpted terracotta-orange relief mural on Right interior wall of 穿堂
    const muralMat = new THREE.MeshStandardMaterial({ color: 0xc97b5d, roughness: 0.85 });
    addBox(g, 0.45, 3.2, 9.5, muralMat, 9.25, 2.0, 33);

    // Campus Guide Map Plaque (校園導覽圖) mounted on left pillar inside 穿堂
    const mapPlaque = makeSignMesh('校園導覽圖', '研究大樓位於操場正對面', 1.6, 1.2, {
      bg: '#d9c56b', fg: '#5c2e14', subColor: '#1e3a5f', fontSize: 32, border: '#8c5a2b'
    });
    mapPlaque.rotation.y = Math.PI / 2;
    mapPlaque.position.set(-9.4, 2.1, 35.2);
    g.add(mapPlaque);

    // === MAIN GATE (民族路7號) ===
    // Light-mint cantilevered entrance canopy
    addBox(g, 23, 0.55, 4.4, mintWallMat, 0, 4.35, 42.1);
    // Central square gate canopy pillar
    addBox(g, 1.05, 4.3, 1.05, mintWallMat, -0.8, 2.15, 42.4);
    // 5 Granite Entry Steps
    const stepMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.78 });
    for (let s = 0; s < 5; s++) {
      addBox(g, 18.5, 0.09, 1.4 - s * 0.24, stepMat, 0, 0.045 + s * 0.075, 41.9 - s * 0.14);
    }

    // Bronze sliding metal lattice gate (partially open to welcome visitors!)
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x786552, roughness: 0.42, metalness: 0.55 });
    addBox(g, 7.6, 0.14, 0.14, bronzeMat, 5.2, 2.0, 42.9);
    addBox(g, 7.6, 0.14, 0.14, bronzeMat, 5.2, 0.22, 42.9);
    for (let bx = 1.6; bx <= 8.8; bx += 0.48) {
      addBox(g, 0.08, 1.85, 0.08, bronzeMat, bx, 1.1, 42.9, false);
    }

    // Left Gate Pillar + Guard House (警衛室) + Stacked Colorful Signboard
    const mosaicGateMat = new THREE.MeshStandardMaterial({ color: 0x6ba7b0, roughness: 0.65 });
    addBox(g, 1.25, 3.0, 0.9, mosaicGateMat, -9.8, 1.5, 42.9);

    // Guard house (警衛室) at X = -12.6, Z = +42.4
    const guardMat = new THREE.MeshStandardMaterial({ color: 0xe6eef2, roughness: 0.65 });
    addBox(g, 4.2, 2.8, 3.2, guardMat, -12.8, 1.4, 42.1);
    addBox(g, 4.5, 0.22, 3.5, new THREE.MeshStandardMaterial({ color: 0x64748b }), -12.8, 2.9, 42.1);
    addBox(g, 2.2, 1.1, 0.12, glassMat, -12.4, 1.65, 43.72, false);
    const guardSign = makeSignMesh('警 衛 室', '來賓換證／研習引導', 2.0, 0.65, {
      bg: '#1e3a8a', fg: '#ffffff', subColor: '#93c5fd', fontSize: 34
    });
    guardSign.position.set(-12.4, 2.48, 43.76);
    g.add(guardSign);

    // Tall stacked colorful signboard left of guard house
    const stackColors = [0xb94a48, 0xd97736, 0xc88a32, 0x2d8b85, 0x2b6cb0];
    stackColors.forEach((col, idx) => {
      addBox(g, 2.1, 0.46, 0.18, new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }), -15.4, 2.65 - idx * 0.48, 43.5);
    });

    // Right School Nameplate Wall (新北市蘆洲區鷺江國民小學) + Emblem Tiles + Rainbow Mural
    const wallGreyMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 });
    addBox(g, 10.5, 2.4, 0.6, wallGreyMat, 14.5, 1.2, 43.0);
    // School nameplate plaque
    const schoolPlaque = makeSignMesh(
      '新北市蘆洲區鷺江國民小學',
      'Lujiang Elementary School • 民族路 7 號',
      7.4, 1.05,
      { bg: '#5a2d1b', fg: '#f8d675', subColor: '#f1e4c2', fontSize: 42 }
    );
    schoolPlaque.position.set(13.8, 1.18, 43.33);
    g.add(schoolPlaque);

    // 7 square emblem tiles above nameplate
    for (let e = 0; e < 7; e++) {
      addBox(g, 0.56, 0.56, 0.1, new THREE.MeshStandardMaterial({ color: 0xeef2f6 }), 10.7 + e * 1.02, 2.04, 43.32, false);
    }
    // Planter shrubs below nameplate
    addBox(g, 7.8, 0.42, 0.85, new THREE.MeshStandardMaterial({ color: 0xd1d5db }), 13.8, 0.21, 43.7);
    addBox(g, 7.4, 0.45, 0.6, new THREE.MeshStandardMaterial({ color: 0x2f7a3e }), 13.8, 0.56, 43.7);

    // Rainbow mural wall extending east
    const rainbowTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, w, h);
      const bands = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#3b82f6'];
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 1.15, 260 - i * 32, Math.PI, 0);
        ctx.fill();
      });
    });
    const rainbowWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 2.3, 0.55),
      new THREE.MeshStandardMaterial({ map: rainbowTex, roughness: 0.7 })
    );
    rainbowWall.position.set(23.8, 1.15, 43.0);
    g.add(rainbowWall);

    parent.add(g);
  }

  function buildResearchBuilding(parent) {
    const g = new THREE.Group();
    // Positioned directly across the blue track: X from -10 to +26 (width 36), Z from -28 to -40 (depth 12)
    // 7 stories tall! Each floor ~3.35m, 1F = 4.2m -> total ~24.3m + top parapet blocks ~27m
    const creamPinkTile = new THREE.MeshStandardMaterial({
      map: makeTileTex('#ebd7d7', 'rgba(110,75,75,0.12)', 10, 10),
      roughness: 0.7
    });
    const dustyPinkTile = new THREE.MeshStandardMaterial({
      map: makeTileTex('#d8a8a8', 'rgba(90,55,55,0.14)', 8, 8),
      roughness: 0.72
    });
    const darkCorridorMat = new THREE.MeshStandardMaterial({ color: 0x3f3a40, roughness: 0.88 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x6aa6c7, roughness: 0.2, metalness: 0.35 });
    const planterGreen = new THREE.MeshStandardMaterial({ color: 0x3b8c4a, roughness: 0.85 });

    // === 1F Ground Floor (Y: 0 to 4.2, Z: -28 to -40) — WALKABLE! ===
    // Left stair/utility shaft bay (X: -10 to -5.5)
    addBox(g, 4.5, 4.2, 12, creamPinkTile, -7.75, 2.1, -34);

    // Center-Left 4 Open Arcade Bays (司令台 / 1F 穿堂, X: -5.5 to +14.5)
    // Back wall of 1F 司令台 (at Z = -37.2)
    addBox(g, 20.5, 4.2, 4.5, creamPinkTile, 4.75, 2.1, -37.7);
    // Raised 司令台 platform
    const stageMat = new THREE.MeshStandardMaterial({ color: 0xd4c8c4, roughness: 0.75 });
    addBox(g, 19.6, 0.55, 6.2, stageMat, 4.5, 0.275, -31.8);
    // 5 Dusty-pink square support columns across front of 1F arcade
    const colXs = [-5.2, -0.4, 4.4, 9.4, 14.3];
    colXs.forEach((cx) => {
      addBox(g, 0.85, 4.2, 0.85, dustyPinkTile, cx, 2.1, -28.4);
    });
    // Concrete wheelchair ramp sloping gently down to the blue track at bay 4 (X: 9.8 to 13.8)
    const rampGeo = new THREE.BoxGeometry(4.0, 0.45, 2.4);
    const ramp = new THREE.Mesh(rampGeo, new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 }));
    ramp.position.set(11.8, 0.24, -27.4);
    ramp.rotation.x = 0.18;
    ramp.receiveShadow = true;
    g.add(ramp);

    // Live Glowing Red Digital LED Clock centered under 2F soffit (matching 10:01 in real photo!)
    const ledClock = makeSignMesh('09:30', null, 1.35, 0.5, {
      bg: '#111827', fg: '#ff3b3b', fontSize: 54, emissive: '#ef4444', emissiveIntensity: 0.9
    });
    ledClock.position.set(4.5, 3.65, -28.05);
    g.add(ledClock);

    // 司令台 Sign
    const stageSign = makeSignMesh('研究大樓 1F 司令台・穿堂', '往右前方為「健康中心」與「1F 電梯口」 →', 4.6, 0.85, {
      bg: '#4c1d3d', fg: '#fde68a', subColor: '#ffffff', fontSize: 28
    });
    stageSign.position.set(4.5, 2.75, -35.38);
    g.add(stageSign);

    // Right 1F Section: 健康中心 (Health Center, X: +14.5 to +21.2)
    addBox(g, 6.8, 4.2, 11.8, creamPinkTile, 17.9, 2.1, -34.0);
    // Clerestory windows + two glass/metal doors of 健康中心
    addBox(g, 5.4, 0.95, 0.12, glassMat, 17.8, 3.3, -28.05, false);
    addBox(g, 1.15, 2.35, 0.14, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.4, roughness: 0.3 }), 15.6, 1.18, -28.05, false);
    addBox(g, 1.15, 2.35, 0.14, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.4, roughness: 0.3 }), 20.1, 1.18, -28.05, false);
    const healthSign = makeSignMesh('健康中心', 'Health Center', 2.4, 0.62, {
      bg: '#047857', fg: '#ffffff', subColor: '#a7f3d0', fontSize: 34
    });
    healthSign.position.set(17.85, 2.35, -28.04);
    g.add(healthSign);

    // === 研究大樓 1F 電梯廳 (Walkable East Ground-Floor Elevator Lobby, X: +21.2 to +26.0, Z: -28 to -37) ===
    // Outer right wall & back wall of elevator lobby
    addBox(g, 0.6, 4.2, 12, creamPinkTile, 25.8, 2.1, -34.0);
    addBox(g, 5.0, 4.2, 1.2, creamPinkTile, 23.4, 2.1, -39.4);
    // Warm cream tiled lobby floor
    const lobbyFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 10.6),
      new THREE.MeshStandardMaterial({ color: 0xf1ece6, roughness: 0.55 })
    );
    lobbyFloor.rotation.x = -Math.PI / 2;
    lobbyFloor.position.set(23.5, 0.08, -33.0);
    lobbyFloor.receiveShadow = true;
    g.add(lobbyFloor);

    // Exterior Metal Awning + Red Fire Hydrant Box at far right corner (exact match to photo!)
    addBox(g, 5.2, 0.12, 2.2, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 }), 23.5, 3.6, -27.2);
    addBox(g, 0.55, 0.9, 0.25, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }), 25.45, 1.35, -28.0);

    // Glowing overhead "電梯入口 ELEVATOR" hanging sign at 1F lobby entrance
    const elevEntranceSign = makeSignMesh('⬆ 研究大樓 1F 電梯口', '研習請搭電梯至 2F / 5F / 6F / 7F', 3.4, 0.82, {
      bg: '#0f766e', fg: '#ffffff', subColor: '#fde68a', fontSize: 30, emissive: '#14b8a6', emissiveIntensity: 0.55
    });
    elevEntranceSign.position.set(23.4, 3.25, -28.05);
    g.add(elevEntranceSign);

    // Warm interior lobby point light
    const lobbyLight = new THREE.PointLight(0xfff1d6, 1.1, 12);
    lobbyLight.position.set(23.5, 3.5, -31.5);
    g.add(lobbyLight);

    // Animated Stainless-Steel Elevator Frame & Sliding Doors (inside 1F lobby at Z = -35.8)
    const steelFrameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.28 });
    const steelDoorMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.22 });
    const cabinBackMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5, emissive: 0xfde68a, emissiveIntensity: 0.35 });

    // Elevator cabin interior box (revealed when doors open!)
    addBox(g, 2.2, 2.6, 2.2, cabinBackMat, 23.4, 1.35, -37.2, false);
    // Outer metallic frame
    addBox(g, 0.28, 2.75, 0.35, steelFrameMat, 22.25, 1.38, -35.9);
    addBox(g, 0.28, 2.75, 0.35, steelFrameMat, 24.55, 1.38, -35.9);
    addBox(g, 2.6, 0.45, 0.35, steelFrameMat, 23.4, 2.85, -35.9);

    // Sliding Left & Right Doors
    const doorLeft = addBox(g, 1.02, 2.55, 0.1, steelDoorMat, 22.89, 1.3, -35.95, false);
    const doorRight = addBox(g, 1.02, 2.55, 0.1, steelDoorMat, 23.91, 1.3, -35.95, false);

    // Glowing LED floor indicator above elevator doors
    const elevDisplay = makeSignMesh('1F  ▲', null, 0.9, 0.34, {
      bg: '#090d16', fg: '#34d399', fontSize: 44, emissive: '#10b981', emissiveIntensity: 0.85
    });
    elevDisplay.position.set(23.4, 2.86, -35.71);
    g.add(elevDisplay);

    // Wall-mounted Floor Directory inside 1F lobby (left wall of lobby)
    const dirBoard = makeSignMesh('研究大樓樓層導覽', '7F會議室 6F視聽 5F輔導 4F總務 3F教務 2F英語', 2.4, 1.15, {
      bg: '#1e293b', fg: '#7dd3fc', subColor: '#f8fafc', fontSize: 28, border: '#38bdf8'
    });
    dirBoard.rotation.y = Math.PI / 2;
    dirBoard.position.set(21.35, 1.95, -32.2);
    g.add(dirBoard);

    // === Upper Floors 2F–6F (Y: 4.2 to 21.0) ===
    // Core volume slightly recessed behind continuous horizontal wrap-around balconies
    addBox(g, 35.6, 16.8, 10.6, darkCorridorMat, 8.0, 12.6, -34.6);
    // Left & Right full-height staircase/elevator tower walls
    addBox(g, 3.6, 20.6, 12.4, creamPinkTile, -8.3, 14.5, -34.0);
    addBox(g, 3.2, 20.6, 12.4, creamPinkTile, 24.4, 14.5, -34.0);

    // 5 horizontal cantilevered balcony slabs + railings + alternating dusty-pink planter boxes (2F–6F)
    for (let fl = 0; fl < 5; fl++) {
      const ySlab = 4.2 + fl * 3.35;
      // Balcony slab & cream-pink parapet wall
      addBox(g, 36.2, 1.15, 2.1, creamPinkTile, 8.0, ySlab + 0.55, -28.8);
      // Curved left & right balcony rounded ends
      const capL = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.15, 12), creamPinkTile);
      capL.position.set(-10.0, ySlab + 0.55, -28.8);
      g.add(capL);

      // Alternating protruding dusty-pink planter boxes along 2F–5F
      if (fl < 4) {
        for (let px = -3.5; px <= 19.5; px += 5.6) {
          addBox(g, 2.6, 0.75, 0.55, dustyPinkTile, px, ySlab + 0.72, -27.65);
          addBox(g, 2.3, 0.35, 0.35, planterGreen, px, ySlab + 1.2, -27.65, false);
        }
      }
      // Classroom windows behind balcony
      for (let wx = -5; wx <= 21; wx += 4.2) {
        addBox(g, 3.2, 1.85, 0.15, glassMat, wx, ySlab + 2.15, -29.35, false);
      }
    }

    // Iconic 4 Characters 「研 究 大 樓」 across 6F parapet!
    const chars = ['研', '究', '大', '樓'];
    const charXs = [-1.6, 4.8, 11.2, 17.6];
    chars.forEach((ch, idx) => {
      const sign = makeSignMesh(ch, null, 2.2, 1.1, {
        bg: '#ebd7d7', fg: '#4a3535', fontSize: 64
      });
      sign.position.set(charXs[idx], 18.2, -27.72);
      g.add(sign);
    });

    // Circular Character Badges on Left Curved Balcony (江, 鷺, 心, 越, 卓)
    const badges = ['江', '鷺', '心', '越', '卓'];
    badges.forEach((ch, idx) => {
      const badge = makeSignMesh(ch, null, 1.25, 1.05, {
        bg: '#f1e4e4', fg: '#2b7a78', fontSize: 56
      });
      badge.position.set(-6.8, 4.8 + idx * 3.35, -27.72);
      g.add(badge);
    });

    // === 7F Top Parapet with 4 SIGNATURE DUSTY-PINK SQUARE BLOCKS WITH CIRCULAR CUTOUTS (O O O O) ===
    addBox(g, 36.2, 3.6, 12.0, creamPinkTile, 8.0, 22.8, -34.0);
    // 3 Clerestory window banks between the 4 pink blocks
    [1.6, 8.0, 14.4].forEach((wx) => {
      addBox(g, 2.4, 2.1, 0.3, glassMat, wx, 23.0, -27.95, false);
    });
    // 4 Protruding Dusty-Pink Square Blocks with Circular Porthole Windows!
    charXs.forEach((bx) => {
      addBox(g, 4.2, 3.9, 1.35, dustyPinkTile, bx, 23.0, -28.0);
      // Dark circular recess + glass window inside porthole
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.16, 10, 24),
        creamPinkTile
      );
      ring.position.set(bx, 23.15, -27.3);
      g.add(ring);
      const hole = new THREE.Mesh(
        new THREE.CircleGeometry(0.82, 20),
        new THREE.MeshStandardMaterial({ color: 0x2f435a, roughness: 0.25, metalness: 0.4 })
      );
      hole.position.set(bx, 23.15, -27.32);
      g.add(hole);
    });

    // Flagpoles just left of 研究大樓 (exact match to real photo!)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.7, roughness: 0.25 });
    const flags = [];
    [-12.2, -13.6].forEach((fx, idx) => {
      addBox(g, 0.75, 1.1, 0.75, new THREE.MeshStandardMaterial({ color: 0x9ca3af }), fx, 0.55, -26.2);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 10.5, 8), poleMat);
      pole.position.set(fx, 5.5, -26.2);
      g.add(pole);
      const flagMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 1.05, 6, 2),
        new THREE.MeshStandardMaterial({
          color: idx === 0 ? 0xdc2626 : 0x0284c7,
          side: THREE.DoubleSide,
          roughness: 0.6
        })
      );
      flagMesh.position.set(fx + 0.88, 9.9, -26.2);
      g.add(flagMesh);
      flags.push(flagMesh);
    });

    parent.add(g);
    return { doorLeft, doorRight, flags, ledClock };
  }

  function buildBadeBuildingAndGlassElevator(parent) {
    const g = new THREE.Group();
    // White-tiled 5F building immediately WSW (left) of 研究大樓: X from -38 to -16, Z from -26 to -36
    const whiteTile = new THREE.MeshStandardMaterial({
      map: makeTileTex('#edf1f5', 'rgba(70,80,95,0.12)', 10, 10),
      roughness: 0.68
    });
    const glassShaftMat = new THREE.MeshStandardMaterial({
      color: 0x56a3c9,
      transparent: true,
      opacity: 0.46,
      roughness: 0.12,
      metalness: 0.35
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.3 });
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x2f7d3a, roughness: 0.9 });

    // Main 5F white volume
    addBox(g, 20, 17.5, 10, whiteTile, -27.5, 8.75, -31.5);
    // Horizontal balcony bands on front
    for (let fl = 0; fl < 4; fl++) {
      addBox(g, 20.4, 0.95, 1.2, whiteTile, -27.5, 4.0 + fl * 3.4, -26.2);
    }
    // Curved cylindrical stairwell tower on right end (matching 鷺江校景 (54).jpg!)
    const cylTower = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 18.2, 20), whiteTile);
    cylTower.position.set(-16.2, 9.1, -30.5);
    cylTower.castShadow = true;
    cylTower.receiveShadow = true;
    g.add(cylTower);

    // Hanging green vines down center bay
    addBox(g, 3.6, 8.5, 0.35, vineMat, -26.5, 12.2, -25.95, false);

    // Vertical signage 「八德樓」
    const badeSign = makeSignMesh('八 德 樓', '無障礙透明電梯', 3.4, 0.95, {
      bg: '#1e3a5f', fg: '#ffffff', subColor: '#7dd3fc', fontSize: 34
    });
    badeSign.position.set(-32.0, 15.8, -25.95);
    g.add(badeSign);

    // === EXTERNAL TRANSPARENT GLASS ELEVATOR SHAFT (八德樓無障礙電梯) ===
    const shaftX = -19.8;
    const shaftZ = -25.2;
    // Steel corner mullions
    [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([dx, dz]) => {
      addBox(g, 0.16, 18.2, 0.16, steelMat, shaftX + dx, 9.1, shaftZ + dz, false);
    });
    // Glass enclosure
    const glassShaft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 17.4, 2.4), glassShaftMat);
    glassShaft.position.set(shaftX, 8.8, shaftZ);
    g.add(glassShaft);
    // Top cap
    addBox(g, 2.6, 1.1, 2.6, new THREE.MeshStandardMaterial({ color: 0xb8a4ac }), shaftX, 18.0, shaftZ);
    // 1F Hooded Entry Door
    addBox(g, 2.6, 0.18, 1.2, new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }), shaftX, 2.65, shaftZ + 1.4);
    addBox(g, 1.1, 2.3, 0.12, new THREE.MeshStandardMaterial({ color: 0xd6d3d1, metalness: 0.5 }), shaftX, 1.15, shaftZ + 1.22, false);

    // Animated glowing elevator cabin inside glass shaft!
    const glassCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.3, 1.9),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.45, roughness: 0.3 })
    );
    glassCabin.position.set(shaftX, 4.5, shaftZ);
    g.add(glassCabin);

    // === YELLOW-FRAMED COVERED WALKWAY (風雨走廊) linking 研究大樓 & 八德樓 ===
    const yellowFrame = new THREE.MeshStandardMaterial({ color: 0xd4b96a, roughness: 0.45, metalness: 0.25 });
    const roofPoly = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.72, roughness: 0.3 });
    const concreteBase = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const orangeTrim = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });

    // Walkway spans from X = -19.2 to X = -10.0 along Z = -24.5
    addBox(g, 9.8, 0.12, 3.2, roofPoly, -14.6, 3.65, -24.4);
    addBox(g, 9.8, 0.16, 0.16, yellowFrame, -14.6, 3.55, -22.9);
    addBox(g, 9.8, 0.16, 0.16, yellowFrame, -14.6, 3.55, -25.9);
    [-18.8, -15.6, -12.4, -10.2].forEach((px) => {
      [-22.9, -25.9].forEach((pz) => {
        addBox(g, 0.42, 1.05, 0.42, concreteBase, px, 0.525, pz);
        addBox(g, 0.46, 0.95, 0.08, orangeTrim, px, 0.525, pz + 0.21, false);
        addBox(g, 0.14, 2.55, 0.14, yellowFrame, px, 2.3, pz);
      });
    });

    parent.add(g);
    return { glassCabin };
  }

  function buildSurroundingBuildings(parent) {
    const g = new THREE.Group();
    const peachMat = new THREE.MeshStandardMaterial({ map: makeTileTex('#e2c3a4', 'rgba(0,0,0,0.08)', 8, 8), roughness: 0.75 });
    const sageMat = new THREE.MeshStandardMaterial({ map: makeTileTex('#b7cbbd', 'rgba(0,0,0,0.08)', 8, 8), roughness: 0.75 });
    const creamMat = new THREE.MeshStandardMaterial({ map: makeTileTex('#e7dfc8', 'rgba(0,0,0,0.08)', 8, 8), roughness: 0.75 });
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x6296b5, roughness: 0.25, metalness: 0.3 });
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b8c4a, roughness: 0.9 });

    // 1. 耘愛樓 (5F, immediately ENE/right of 研究大樓: X +28 to +54, Z -28 to -38)
    addBox(g, 25, 17.0, 10, peachMat, 40.5, 8.5, -33.5);
    addBox(g, 23, 0.35, 7.5, solarMat, 40.5, 17.4, -33.5); // Rooftop solar panels
    // Green vines on west side wall facing 研究大樓 (matching photo!)
    addBox(g, 0.25, 9.5, 5.5, vineMat, 27.9, 8.5, -33.2, false);
    for (let fl = 0; fl < 4; fl++) {
      addBox(g, 24.4, 0.95, 0.8, sageMat, 40.5, 3.8 + fl * 3.3, -28.3);
    }

    // 2. 忠孝樓 (4F, east wing along 民權路: X +50 to +59, Z -24 to +34)
    addBox(g, 9.5, 14.0, 56, creamMat, 54.5, 7.0, 5.0);
    addBox(g, 7.2, 0.35, 52, solarMat, 54.5, 14.3, 5.0);
    for (let fl = 0; fl < 3; fl++) {
      addBox(g, 0.9, 0.9, 55, sageMat, 49.5, 3.6 + fl * 3.3, 5.0);
    }

    // 3. 和平樓 (4F, southeast wing along 民族路: X +21 to +50, Z +28 to +38)
    addBox(g, 28, 14.0, 10, creamMat, 35.5, 7.0, 33.5);
    addBox(g, 25, 0.35, 7.5, solarMat, 35.5, 14.3, 33.5);
    for (let fl = 0; fl < 3; fl++) {
      addBox(g, 27, 0.9, 0.8, sageMat, 35.5, 3.6 + fl * 3.3, 28.3);
    }

    // 4. 四維樓 (5F, WSW corner: X -46 to -35, Z -16 to +22) + 星光舞台
    addBox(g, 11, 16.5, 36, creamMat, -41.5, 8.25, 3.0);
    for (let fl = 0; fl < 4; fl++) {
      addBox(g, 0.9, 0.9, 34, peachMat, -35.8, 3.8 + fl * 3.3, 3.0);
    }
    // Wooden 星光舞台 in front of 四維樓
    addBox(g, 3.2, 0.55, 8.5, new THREE.MeshStandardMaterial({ color: 0xa1623a, roughness: 0.8 }), -34.2, 0.28, -2.0);

    // 5. East Courtyard (中庭廣場): Green Lawn + Outdoor Mini Basketball Court + 棲厝亭 Pavilion
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x6ea854, roughness: 0.95 });
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(18, 22), lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(38.5, 0.04, -10.5);
    lawn.receiveShadow = true;
    g.add(lawn);

    const miniCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 13),
      new THREE.MeshStandardMaterial({ color: 0x4b87b8, roughness: 0.8 })
    );
    miniCourt.rotation.x = -Math.PI / 2;
    miniCourt.position.set(38.5, 0.04, 15.5);
    miniCourt.receiveShadow = true;
    g.add(miniCourt);

    // 棲厝亭 (Hexagonal red-pillared pavilion near southeast courtyard)
    const pavG = new THREE.Group();
    pavG.position.set(27.5, 0, 23.0);
    const redColMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });
    const pavRoofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const baseHex = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
    baseHex.position.y = 0.15;
    pavG.add(baseHex);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.7, 8), redColMat);
      col.position.set(Math.cos(a) * 2.1, 1.5, Math.sin(a) * 2.1);
      pavG.add(col);
    }
    const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.6, 6), pavRoofMat);
    pavRoof.position.y = 3.55;
    pavRoof.castShadow = true;
    pavG.add(pavRoof);
    g.add(pavG);

    // Background urban apartment silhouettes (Luzhou residential skyline) for depth!
    const cityMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b5, roughness: 0.9 });
    const cityBlocks = [
      [-28, 32, -62, 16, 14],
      [6, 36, -64, 18, 14],
      [42, 28, -60, 16, 14],
      [78, 30, -10, 14, 24],
      [78, 26, 24, 14, 20],
      [-66, 28, -15, 14, 24],
      [-24, 22, 68, 18, 12],
      [14, 24, 68, 18, 12],
      [48, 22, 68, 16, 12]
    ];
    cityBlocks.forEach(([cx, ch, cz, cw, cd]) => {
      const m = addBox(g, cw, ch, cd, cityMat, cx, ch / 2, cz, false);
      m.material = new THREE.MeshStandardMaterial({ color: 0xb6c0cc, roughness: 0.92 });
    });

    parent.add(g);
  }

  function buildRoadsAndGround(parent) {
    // Base campus courtyard ground
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xd6dbe2, roughness: 0.9 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    parent.add(ground);

    // Red-brick perimeter walkways (紅磚道) around track & in front of 鷺江樓
    const brickTex = makeTileTex('#b87966', 'rgba(60,30,20,0.2)', 12, 12);
    const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88 });
    const brickSidewalk = new THREE.Mesh(new THREE.PlaneGeometry(92, 4.8), brickMat);
    brickSidewalk.rotation.x = -Math.PI / 2;
    brickSidewalk.position.set(10, 0.025, 45.4);
    brickSidewalk.receiveShadow = true;
    parent.add(brickSidewalk);

    // Inner track-side red-brick promenade
    const innerProm = new THREE.Mesh(new THREE.PlaneGeometry(74, 4.2), brickMat);
    innerProm.rotation.x = -Math.PI / 2;
    innerProm.position.set(2, 0.025, 22.8);
    innerProm.receiveShadow = true;
    parent.add(innerProm);

    // 民族路 (Minzu Rd., Z = +48 to +58)
    const roadTex = makeCanvasTex(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, w, h);
      // Red curb along top (school side)
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, w, 12);
      // White edge lines
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 22, w, 6);
      ctx.fillRect(0, h - 26, w, 6);
      // Double yellow center lines
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, h / 2 - 7, w, 5);
      ctx.fillRect(0, h / 2 + 2, w, 5);
    }, 3, 1);
    const minzuRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 11),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 })
    );
    minzuRoad.rotation.x = -Math.PI / 2;
    minzuRoad.position.set(10, 0.02, 53.3);
    minzuRoad.receiveShadow = true;
    parent.add(minzuRoad);

    // Street name painted on 民族路
    const roadLabel = makeSignMesh('民族路 7 號（校門正前方）', null, 11, 1.8, {
      bg: '#334155', fg: '#f8fafc', fontSize: 44
    });
    roadLabel.rotation.x = -Math.PI / 2;
    roadLabel.position.set(0, 0.05, 50.8);
    parent.add(roadLabel);

    // Campus & Street Trees
    const treeSpots = [
      [-17.2, 45.8, 1.35], // Big banyan tree left of guard house
      [18.8, 44.8, 1.05],
      [28.5, 45.2, 1.0],
      [-26.5, 45.0, 1.1],
      [-14.5, 22.8, 0.95],
      [13.5, 22.8, 0.95],
      [24.5, 19.2, 1.1],
      [30.5, 8.5, 1.0],
      [30.5, -18.5, 1.05],
      [-32.5, -20.5, 1.15],
      [-15.5, -27.5, 0.9],
      [27.2, -26.5, 0.95]
    ];
    treeSpots.forEach(([x, z, s]) => buildTree(parent, x, z, s));
  }

  function buildCampus(scene) {
    const root = new THREE.Group();
    scene.add(root);

    buildRoadsAndGround(root);
    buildOvalTrackAndCourts(root);
    buildLujiangBuildingAndGate(root);
    const researchRefs = buildResearchBuilding(root);
    const badeRefs = buildBadeBuildingAndGlassElevator(root);
    buildSurroundingBuildings(root);

    return {
      root,
      researchDoors: { left: researchRefs.doorLeft, right: researchRefs.doorRight },
      flags: researchRefs.flags,
      glassCabin: badeRefs.glassCabin
    };
  }

  return { buildCampus };
})();
