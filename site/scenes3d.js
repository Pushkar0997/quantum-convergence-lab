/**
 * Interactive Three.js 3D Scientific Viewport for all 4 Quantum Convergence Labs.
 * Uses a light architectural drafting-table studio palette with graceful fallback
 * if WebGL is unavailable.
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export class QuantumStage3D {
  constructor(containerEl, fallbackEl, telemetryEl) {
    this.container = containerEl;
    this.fallback = fallbackEl;
    this.telemetry = telemetryEl;
    this.autoOrbit = true;
    this.activeGroup = null;
    this.animCallback = null;
    this.webglReady = false;
    this._raf = 0;
    this._clock = new THREE.Clock();

    this._init();
  }

  _init() {
    try {
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xeae6dc);

      const width = Math.max(this.container.clientWidth, 300);
      const height = Math.max(this.container.clientHeight, 280);

      this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
      this.camera.position.set(6.5, 5.2, 7.6);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.container.appendChild(this.renderer.domElement);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.autoRotate = this.autoOrbit;
      this.controls.autoRotateSpeed = 0.85;
      this.controls.minDistance = 3.2;
      this.controls.maxDistance = 18;

      // Clean warm laboratory lighting
      const hemi = new THREE.HemisphereLight(0xffffff, 0xc9c2b2, 1.15);
      this.scene.add(hemi);
      const dir = new THREE.DirectionalLight(0xfffaf0, 1.05);
      dir.position.set(8, 12, 7);
      this.scene.add(dir);
      const rim = new THREE.DirectionalLight(0xd8e6f2, 0.45);
      rim.position.set(-7, 4, -8);
      this.scene.add(rim);

      const grid = new THREE.GridHelper(12, 16, 0xbdb6a7, 0xd8d2c5);
      grid.position.y = -1.6;
      this.scene.add(grid);

      this.webglReady = true;
      if (this.telemetry) {
        this.telemetry.textContent = "Three.js WebGL · 60fps Studio";
      }

      this._onResize = () => this.resize();
      window.addEventListener("resize", this._onResize);
      this._loop();
    } catch (err) {
      this.webglReady = false;
      if (this.fallback) {
        this.fallback.hidden = false;
        this.fallback.textContent =
          "3D WebGL context is unavailable in this browser environment. All interactive benchmark controls and tables below remain fully active.";
      }
      if (this.telemetry) {
        this.telemetry.textContent = "2D Fallback Mode";
      }
    }
  }

  resize() {
    if (!this.webglReady) return;
    const width = Math.max(this.container.clientWidth, 280);
    const height = Math.max(this.container.clientHeight, 260);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  setAutoOrbit(enabled) {
    this.autoOrbit = enabled;
    if (this.controls) {
      this.controls.autoRotate = enabled;
    }
  }

  resetCamera(pos = [6.5, 5.2, 7.6], target = [0, 0, 0]) {
    if (!this.webglReady) return;
    this.camera.position.set(...pos);
    this.controls.target.set(...target);
    this.controls.update();
  }

  _clearActiveGroup() {
    if (!this.activeGroup) return;
    this.scene.remove(this.activeGroup);
    this.activeGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    this.activeGroup = null;
    this.animCallback = null;
  }

  _loop() {
    this._raf = requestAnimationFrame(() => this._loop());
    const t = this._clock.getElapsedTime();
    if (this.animCallback) {
      this.animCallback(t);
    }
    if (this.controls) this.controls.update();
    if (this.renderer) this.renderer.render(this.scene, this.camera);
  }

  /* -------------------------------------------------------------------------
   * SCENE 1: 3D Mosca Danger Terrain (X = Shelf-Life, Y = Migration, Height = Z - X - Y)
   * ----------------------------------------------------------------------- */
  renderPqcScene(xVal, yVal, zVal) {
    if (!this.webglReady) return;
    this._clearActiveGroup();
    const g = new THREE.Group();

    const segs = 28;
    const geom = new THREE.PlaneGeometry(7.2, 7.2, segs, segs);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    const colors = [];
    const cSafe = new THREE.Color(0x0f766e);
    const cWarn = new THREE.Color(0xd97706);
    const cDanger = new THREE.Color(0xb91c1c);

    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i); // -3.6..3.6 -> X in 1..15
      const pz = pos.getZ(i); // -3.6..3.6 -> Y in 1..10
      const xYears = 1 + ((px + 3.6) / 7.2) * 14;
      const yYears = 1 + ((pz + 3.6) / 7.2) * 9;
      const margin = zVal - (xYears + yYears);
      const height = THREE.MathUtils.clamp(margin * 0.16, -1.5, 2.2);
      pos.setY(i, height);

      let col;
      if (margin < 0) col = cDanger.clone().lerp(cWarn, THREE.MathUtils.clamp((margin + 6) / 6, 0, 0.35));
      else if (margin <= 2.5) col = cWarn.clone();
      else col = cSafe.clone().lerp(new THREE.Color(0x14b8a6), THREE.MathUtils.clamp(margin / 12, 0, 0.5));
      colors.push(col.r, col.g, col.b);
    }
    geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geom,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide })
    );
    g.add(mesh);

    // Zero-margin fault plane (X + Y = Z)
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 7.6),
      new THREE.MeshBasicMaterial({ color: 0x141518, transparent: true, opacity: 0.08, side: THREE.DoubleSide })
    );
    plane.rotateX(-Math.PI / 2);
    plane.position.y = 0;
    g.add(plane);

    // Interactive Organization Marker Beacon
    const bx = ((xVal - 1) / 14) * 7.2 - 3.6;
    const bz = ((yVal - 1) / 9) * 7.2 - 3.6;
    const marginNow = zVal - (xVal + yVal);
    const by = THREE.MathUtils.clamp(marginNow * 0.16, -1.5, 2.2);
    const pinColor = marginNow < 0 ? 0xb91c1c : marginNow <= 2 ? 0xd97706 : 0x0f766e;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12),
      new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.4 })
    );
    stem.position.set(bx, by + 0.75, bz);
    g.add(stem);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshStandardMaterial({ color: pinColor, roughness: 0.25, metalness: 0.2 })
    );
    head.position.set(bx, by + 1.55, bz);
    g.add(head);

    this.activeGroup = g;
    this.scene.add(g);
    this.animCallback = (t) => {
      head.scale.setScalar(1 + 0.08 * Math.sin(t * 3.0));
    };
  }

  /* -------------------------------------------------------------------------
   * SCENE 2: 3D Portfolio Efficient Frontier & CVaR-QAOA Energy Landscape
   * ----------------------------------------------------------------------- */
  renderPortfolioScene(sweep) {
    if (!this.webglReady || !sweep) return;
    this._clearActiveGroup();
    const g = new THREE.Group();

    const samples = sweep.classical.frontier_samples || [];
    const vols = samples.map((s) => s.volatility);
    const rets = samples.map((s) => s.expected_return);
    const objs = samples.map((s) => s.objective);
    const minV = Math.min(...vols);
    const maxV = Math.max(...vols, minV + 0.01);
    const minR = Math.min(...rets);
    const maxR = Math.max(...rets, minR + 0.01);
    const minO = Math.min(...objs);
    const maxO = Math.max(...objs, minO + 0.01);

    const mapPt = (vol, ret, obj) => {
      const x = ((vol - minV) / (maxV - minV)) * 6.0 - 3.0;
      const z = ((ret - minR) / (maxR - minR)) * 6.0 - 3.0;
      // Lower minimization objective stands taller (higher utility)
      const y = (1 - (obj - minO) / (maxO - minO)) * 2.8 - 1.0;
      return new THREE.Vector3(x, y, z);
    };

    // Draw feasible frontier spheres + drop pillars
    const curvePts = [];
    samples.forEach((s, idx) => {
      const p = mapPt(s.volatility, s.expected_return, s.objective);
      if (idx < 10) curvePts.push(p);
      const isBest = s.bitstring === sweep.classical.best_bitstring;
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(isBest ? 0.24 : 0.12, 20, 20),
        new THREE.MeshStandardMaterial({
          color: isBest ? 0x047857 : idx < 6 ? 0x0d9488 : 0x64748b,
          roughness: 0.3,
          metalness: 0.15,
        })
      );
      sphere.position.copy(p);
      g.add(sphere);

      const h = p.y + 1.55;
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, Math.max(0.1, h), 8),
        new THREE.MeshBasicMaterial({ color: isBest ? 0x047857 : 0x94a3b8, transparent: true, opacity: 0.55 })
      );
      pillar.position.set(p.x, -1.55 + h / 2, p.z);
      g.add(pillar);
    });

    // QAOA CVaR ring around the sampled best portfolio
    const qPos = mapPt(sweep.qaoa_cvar.volatility, sweep.qaoa_cvar.expected_return, sweep.qaoa_cvar.objective);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.045, 16, 40),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.3 })
    );
    ring.position.copy(qPos);
    g.add(ring);

    if (curvePts.length >= 2) {
      const lineGeom = new THREE.BufferGeometry().setFromPoints(curvePts);
      const line = new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: 0x047857 }));
      g.add(line);
    }

    this.activeGroup = g;
    this.scene.add(g);
    this.animCallback = (t) => {
      ring.rotation.x = t * 1.1;
      ring.rotation.y = t * 0.8;
    };
  }

  /* -------------------------------------------------------------------------
   * SCENE 3: 3D Logistics City-Node Tour Graph & Penalty Feasibility Columns
   * ----------------------------------------------------------------------- */
  renderRoutingScene(routing, selectedRow) {
    if (!this.webglReady || !routing || !selectedRow) return;
    this._clearActiveGroup();
    const g = new THREE.Group();

    const cities = routing.cities;
    const nodePos = cities.map((c) => new THREE.Vector3(c.x * 1.25, c.z * 0.8 + 0.1, c.y * 1.25));

    // City hubs
    cities.forEach((c, idx) => {
      const isDepot = idx === 0;
      const hub = new THREE.Mesh(
        isDepot ? new THREE.OctahedronGeometry(0.36) : new THREE.CylinderGeometry(0.24, 0.28, 0.55, 20),
        new THREE.MeshStandardMaterial({
          color: isDepot ? 0x141518 : 0xb45309,
          roughness: 0.35,
          metalness: 0.18,
        })
      );
      hub.position.copy(nodePos[idx]);
      g.add(hub);
    });

    // Active QUBO edges (solid copper-emerald when feasible, crimson jagged when infeasible)
    const feasible = selectedRow.ground_state_feasible;
    const edgeColor = feasible ? 0x047857 : 0xb91c1c;
    const edges = selectedRow.ground_state_edges || [];

    edges.forEach(([u, v]) => {
      if (!nodePos[u] || !nodePos[v]) return;
      const start = nodePos[u];
      const end = nodePos[v];
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += feasible ? 0.55 : 0.95;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, feasible ? 0.065 : 0.045, 10, false),
        new THREE.MeshStandardMaterial({
          color: edgeColor,
          roughness: 0.35,
          transparent: !feasible,
          opacity: feasible ? 1.0 : 0.72,
        })
      );
      g.add(tube);
    });

    // Background 3D feasibility bar chart across all penalties A
    routing.penalty_sweep.forEach((row, i) => {
      const h = Math.max(0.12, row.sampled_feasibility_rate * 2.4);
      const isSelected = row.penalty_a === selectedRow.penalty_a;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, h, 0.42),
        new THREE.MeshStandardMaterial({
          color: isSelected ? (row.ground_state_feasible ? 0x047857 : 0xb91c1c) : 0x9ca3af,
          roughness: 0.45,
        })
      );
      bar.position.set(-2.5 + i * 1.0, -1.55 + h / 2, -3.7);
      g.add(bar);
    });

    this.activeGroup = g;
    this.scene.add(g);
    this.animCallback = (t) => {
      g.children[0].rotation.y = t * 0.9;
    };
  }

  /* -------------------------------------------------------------------------
   * SCENE 4: 3D H2 Molecule + Electron Cloud + Potential Energy Dissociation Curve
   * ----------------------------------------------------------------------- */
  renderMolecularScene(molecular, pointIdx) {
    if (!this.webglReady || !molecular) return;
    this._clearActiveGroup();
    const g = new THREE.Group();

    const curve = molecular.curve;
    const pt = curve[pointIdx] || curve[4];
    const sep = pt.bond_length_angstrom * 1.7;

    // Two H nuclei + translucent bonding/antibonding electron shells
    const atomMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.22, metalness: 0.2 });
    const hLeft = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 28), atomMat);
    const hRight = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 28), atomMat);
    hLeft.position.set(-sep / 2, 1.35, 0);
    hRight.position.set(sep / 2, 1.35, 0);
    g.add(hLeft, hRight);

    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: Math.max(0.14, 0.34 - pt.bond_length_angstrom * 0.06),
      roughness: 0.6,
    });
    const cloudL = new THREE.Mesh(new THREE.SphereGeometry(0.82, 24, 24), cloudMat);
    const cloudR = new THREE.Mesh(new THREE.SphereGeometry(0.82, 24, 24), cloudMat);
    cloudL.position.copy(hLeft.position);
    cloudR.position.copy(hRight.position);
    g.add(cloudL, cloudR);

    // Bond cylinder fades as H-H dissociates past 1.8 A
    const bondOpacity = THREE.MathUtils.clamp(1.25 - pt.bond_length_angstrom * 0.45, 0.12, 0.95);
    const bond = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, sep, 16),
      new THREE.MeshStandardMaterial({ color: 0x141518, transparent: true, opacity: bondOpacity, roughness: 0.4 })
    );
    bond.rotation.z = Math.PI / 2;
    bond.position.set(0, 1.35, 0);
    g.add(bond);

    // 3D Potential Energy Curves below the molecule (Cobalt = Exact FCI/VQE, Crimson = Diverging HF)
    const mapCurve = (rAng, energyHa, zOff) => {
      const x = ((rAng - 0.4) / 2.0) * 6.4 - 3.2;
      const y = THREE.MathUtils.clamp((energyHa + 1.2) * 3.0 - 1.25, -1.45, 0.6);
      return new THREE.Vector3(x, y, zOff);
    };

    const fciPts = curve.map((c) => mapCurve(c.bond_length_angstrom, c.fci_hartree, -1.4));
    const hfPts = curve.map((c) => mapCurve(c.bond_length_angstrom, c.hf_hartree, -1.75));

    const fciTube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fciPts), 48, 0.055, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 })
    );
    const hfTube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hfPts), 48, 0.045, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 })
    );
    g.add(fciTube, hfTube);

    const activeFciMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.2 })
    );
    activeFciMarker.position.copy(fciPts[pointIdx]);
    g.add(activeFciMarker);

    this.activeGroup = g;
    this.scene.add(g);
    this.animCallback = (t) => {
      const pulse = 1 + 0.04 * Math.sin(t * 2.5);
      cloudL.scale.setScalar(pulse);
      cloudR.scale.setScalar(pulse);
    };
  }
}
