/**
 * Quantum Convergence Lab — Interactive Playground Controller.
 * Loads verified Python traces from ./data/benchmarks.json (zero hardcoded metrics).
 */

import { QuantumStage3D } from "./scenes3d.js";

const NOTEBOOK_URLS = {
  pqc: "https://github.com/Pushkar0997/quantum-convergence-lab/blob/main/notebooks/01_pqc_cryptography/01_pqc_mosca_and_cbom.ipynb",
  portfolio: "https://github.com/Pushkar0997/quantum-convergence-lab/blob/main/notebooks/02_financial_portfolio/02_portfolio_milp_vs_cvar_qaoa.ipynb",
  routing: "https://github.com/Pushkar0997/quantum-convergence-lab/blob/main/notebooks/03_logistics_routing/03_routing_tsp_qubo_penalties.ipynb",
  molecular: "https://github.com/Pushkar0997/quantum-convergence-lab/blob/main/notebooks/04_molecular_chemistry/04_molecular_fci_vs_vqe_sqd.ipynb",
};

const SCENE_META = {
  pqc: {
    eyebrow: "3D MOSCA DANGER SURFACE",
    heading: "Harvest-Now-Decrypt-Later (X + Y > Z) Risk Terrain",
    legend: "Teal = safe margin · Amber = <=2 yr warning · Crimson = exposed today",
  },
  portfolio: {
    eyebrow: "3D EFFICIENT FRONTIER & QAOA LANDSCAPE",
    heading: "Exact HiGHS MILP Optimum vs. CVaR-QAOA Sampled Ring",
    legend: "Emerald sphere = Exact MILP optimum · Amber ring = CVaR-QAOA best feasible sample",
  },
  routing: {
    eyebrow: "3D LOGISTICS GRAPH & PENALTY FEASIBILITY",
    heading: "Pune Hub Tour vs. 9-Qubit QUBO Penalty Landscape",
    legend: "Emerald tubes = valid optimal tour · Crimson broken edges = infeasible QUBO ground state",
  },
  molecular: {
    eyebrow: "3D AB-INITIO H2 MOLECULE & DISSOCIATION RIBBON",
    heading: "Exact FCI / VQE / SQD vs. Diverging Restricted Hartree-Fock",
    legend: "Cobalt curve = Exact FCI & VQE/SQD · Crimson curve = Hartree-Fock breakdown",
  },
};

const QUIZ_ITEMS = [
  {
    q: "1. Under Mosca's Inequality (X + Y > Z), why does PQC migration matter before a fault-tolerant quantum computer exists?",
    options: [
      "Adversaries can record encrypted traffic today and decrypt it later while data shelf-life X still has value.",
      "Quantum computers already break AES-256 in milliseconds on consumer laptops.",
      "NIST FIPS 203 keys require a live superconducting QPU to run TLS 1.3.",
      "Classical RSA-2048 keys expire automatically after 30 days.",
    ],
    answer: 0,
    explain: "Correct: Harvest-Now-Decrypt-Later means if shelf-life X plus migration time Y exceeds CRQC arrival Z, encrypted data captured today is already exposed.",
  },
  {
    q: "2. On our N=8 constrained portfolio benchmark, why is comparing QAOA against exact SciPy/HiGHS MILP essential?",
    options: [
      "Because MILP always returns infeasible solutions on 8 assets.",
      "To enforce anti-strawman scientific honesty: MILP solves N=8 in ~6 ms, proving CVaR-QAOA is for algorithmic study, not NISQ speedup at N=8.",
      "Because QAOA cannot output binary bitstrings without HiGHS.",
      "Because HiGHS requires a quantum simulator backend.",
    ],
    answer: 1,
    explain: "Correct: Senior quant researchers immediately reject rigged demos. Exact MILP dominates runtime at N=8, while CVaR-QAOA teaches tail-focused variational optimization.",
  },
  {
    q: "3. In the 9-qubit TSP QUBO lab, what happens when constraint penalty A is set too low (A = 0.5)?",
    options: [
      "The tour becomes shorter than the Euclidean lower bound while staying valid.",
      "The QUBO ground state violates hard assignment constraints, producing infeasible ghost edges.",
      "The exact classical solver slows down exponentially.",
      "Hardware precision improves by 10x.",
    ],
    answer: 1,
    explain: "Correct: Under-weighted penalties let the solver save distance cost by skipping cities or double-booking slots — making the minimum-energy state completely invalid.",
  },
  {
    q: "4. Why does Restricted Hartree-Fock fail as the H2 bond stretches to 2.40 A (>220 mHa error)?",
    options: [
      "Hartree-Fock is a single Slater determinant (|01>) and cannot represent the 50/50 static correlation superposition with |10>.",
      "The STO-3G basis has zero overlap integrals beyond 1.0 A.",
      "Chemical accuracy is defined as 500 mHa instead of 1.6 mHa.",
      "Exact FCI violates the variational principle at large bond distances.",
    ],
    answer: 0,
    explain: "Correct: At dissociation, H2 requires equal weight on bonding |01> and antibonding |10>. Single-determinant RHF misses this static correlation, whereas VQE and SQD recover exact FCI.",
  },
];

const CLIENT_SCAN_RULES = [
  {
    re: /\b(RSA\.generate|rsa\.generate_private_key|RS256|RS384|RS512|RSA_PKCS1|RSA-2048)\b/,
    alg: "RSA",
    sev: "CRITICAL_RSA_ECC",
    cls: "sev-critical",
    rec: "Migrate key exchange to X25519MLKEM768 / ML-KEM-768 (FIPS 203) and signatures to ML-DSA-65 (FIPS 204).",
  },
  {
    re: /\b(ECDSA|SECP256R1|SECP384R1|ES256|ES384|ec\.generate_private_key|DiffieHellman|DHParameter)\b/,
    alg: "ECC / DH",
    sev: "CRITICAL_RSA_ECC",
    cls: "sev-critical",
    rec: "Replace classical ECC/DH key agreement with hybrid X25519MLKEM768 and signatures with ML-DSA-65.",
  },
  {
    re: /\b(hashlib\.sha1|hashlib\.md5|SHA1|MD5)\b/,
    alg: "Legacy Hash",
    sev: "LEGACY_HASH",
    cls: "sev-warn",
    rec: "Upgrade legacy hash digests to SHA-256 or SHA-384 (CNSA 2.0 minimum).",
  },
  {
    re: /\b(X25519MLKEM768|ML-KEM|ML_KEM|Kyber|ML-DSA|ML_DSA|Dilithium|SLH-DSA|SPHINCS)\b/,
    alg: "PQC / Hybrid",
    sev: "PQC_COMPLIANT",
    cls: "sev-safe",
    rec: "Quantum-safe or transitional hybrid primitive detected; pin NIST FIPS 203/204/205 parameter sets.",
  },
];

const state = {
  data: null,
  activeLab: "pqc",
  mosca: { x: 7, y: 4, z: 10 },
  lambdaIdx: 1,
  routingPenIdx: 4,
  molBondIdx: 4,
  quizIdx: 0,
  quizAnswered: {},
};

const stage = new QuantumStage3D(
  document.getElementById("three-container"),
  document.getElementById("webgl-fallback"),
  document.getElementById("scene-telemetry")
);

const el = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderKpis(items) {
  const grid = el("kpi-grid");
  grid.innerHTML = items
    .map(
      (k) => `
      <div class="kpi-tile">
        <span class="kpi-label">${escapeHtml(k.label)}</span>
        <span class="kpi-value ${k.tone || ""}">${escapeHtml(k.value)}</span>
      </div>`
    )
    .join("");
}

/* -------------------------------------------------------------------------
 * LAB RENDERERS
 * ----------------------------------------------------------------------- */
function updatePqc() {
  const pqc = state.data.labs.pqc;
  const { x, y, z } = state.mosca;
  const margin = z - (x + y);
  const tier = margin < 0 ? "EXPOSED NOW" : margin <= 2 ? "ACTION REQUIRED" : "MONITOR";
  const tone = margin < 0 ? "tone-danger" : margin <= 2 ? "tone-warn" : "tone-ok";

  el("out-mosca-x").textContent = `${x} yrs`;
  el("out-mosca-y").textContent = `${y} yrs`;
  el("out-mosca-z").textContent = `${z} yrs`;

  const tls = pqc.tls_handshake_comparison;
  el("pqc-tls-badge").textContent = `Hybrid TLS: ${tls.pqc_hybrid_mlkem768_mldsa65_bytes} B (<14.6 KB)`;

  renderKpis([
    { label: "Mosca Safety Margin", value: `${margin >= 0 ? "+" : ""}${margin} yrs`, tone },
    { label: "Exposure Tier", value: tier, tone },
    { label: "Hybrid TLS Payload", value: `${tls.pqc_hybrid_mlkem768_mldsa65_bytes} B` },
    { label: "Expansion vs ECC", value: `${tls.handshake_expansion_factor}x` },
  ]);

  el("verdict-text").textContent = pqc.honest_verdict;
  stage.renderPqcScene(x, y, z);

  el("pqc-table-body").innerHTML = pqc.algorithms
    .map((a) => {
      const tagCls =
        a.status === "PQC_COMPLIANT" ? "tag-ok" : a.status === "TRANSITIONAL_HYBRID" ? "tag-warn" : "tag-danger";
      return `
        <tr>
          <td><strong>${escapeHtml(a.name)}</strong></td>
          <td>${escapeHtml(a.standard)}</td>
          <td class="num">${a.public_key_bytes.toLocaleString()}</td>
          <td class="num">${a.ciphertext_or_sig_bytes.toLocaleString()}</td>
          <td class="num">${a.overhead_ratio_vs_ecc.toFixed(1)}x</td>
          <td><span class="tag ${tagCls}">${escapeHtml(a.status)}</span></td>
        </tr>`;
    })
    .join("");
}

function runClientScanner() {
  const src = el("pqc-code-input").value;
  const box = el("pqc-scan-results");
  if (!src.trim()) {
    box.innerHTML = `<div class="finding-row"><strong>Empty input:</strong> Paste a code snippet or click <em>Load Sample</em> to audit RSA, ECC, SHA-1, or FIPS 203/204 primitives.</div>`;
    return;
  }
  const findings = [];
  src.split(/\r?\n/).forEach((line, idx) => {
    CLIENT_SCAN_RULES.forEach((rule) => {
      const m = line.match(rule.re);
      if (m) {
        findings.push({ line: idx + 1, match: m[0], ...rule });
      }
    });
  });
  if (findings.length === 0) {
    box.innerHTML = `<div class="finding-row sev-safe"><strong>0 vulnerable patterns matched.</strong> Try pasting <code>RS256</code>, <code>SECP256R1</code>, or <code>X25519MLKEM768</code>.</div>`;
    return;
  }
  box.innerHTML = findings
    .map(
      (f) => `
      <div class="finding-row ${f.cls}">
        <div class="finding-meta">
          <span>Line ${f.line} · ${escapeHtml(f.alg)} (<code>${escapeHtml(f.match)}</code>)</span>
          <span class="mono">${escapeHtml(f.sev)}</span>
        </div>
        <p class="finding-rec">${escapeHtml(f.rec)}</p>
      </div>`
    )
    .join("");
}

function updatePortfolio() {
  const pf = state.data.labs.portfolio;
  const sweep = pf.sweeps[state.lambdaIdx] || pf.sweeps[1];
  const c = sweep.classical;
  const qs = sweep.qaoa_standard;
  const qc = sweep.qaoa_cvar;

  document.querySelectorAll("[data-lambda-idx]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.lambdaIdx) === state.lambdaIdx);
  });

  renderKpis([
    { label: "Exact MILP Obj", value: c.objective.toFixed(4), tone: "tone-ok" },
    { label: "CVaR-QAOA Approx", value: `${(qc.approx_ratio * 100).toFixed(1)}%`, tone: qc.approx_ratio >= 0.98 ? "tone-ok" : "tone-warn" },
    { label: "CVaR Feasible Shots", value: `${(qc.feasibility_rate * 100).toFixed(1)}%` },
    { label: "Exact vs QAOA Time", value: `${c.wall_ms.toFixed(1)} / ${qc.wall_ms.toFixed(0)} ms` },
  ]);

  el("verdict-text").textContent = pf.honest_verdict;
  stage.renderPortfolioScene(sweep);

  const rows = [
    { name: c.solver, obj: c.objective, approx: "1.0000", feas: "100.0%", sharpe: c.sharpe, ms: c.wall_ms, hi: true },
    { name: qs.solver, obj: qs.objective, approx: qs.approx_ratio.toFixed(4), feas: `${(qs.feasibility_rate * 100).toFixed(1)}%`, sharpe: qs.sharpe, ms: qs.wall_ms, hi: false },
    { name: qc.solver, obj: qc.objective, approx: qc.approx_ratio.toFixed(4), feas: `${(qc.feasibility_rate * 100).toFixed(1)}%`, sharpe: qc.sharpe, ms: qc.wall_ms, hi: false },
  ];
  el("portfolio-compare-body").innerHTML = rows
    .map(
      (r) => `
      <tr class="${r.hi ? "row-active" : ""}">
        <td>${escapeHtml(r.name)}</td>
        <td class="num">${r.obj.toFixed(5)}</td>
        <td class="num">${r.approx}</td>
        <td class="num">${r.feas}</td>
        <td class="num">${r.sharpe.toFixed(3)}</td>
        <td class="num">${r.ms.toFixed(2)}</td>
      </tr>`
    )
    .join("");

  el("portfolio-asset-pills").innerHTML = c.selected_assets
    .map((a) => `<span class="asset-pill">${escapeHtml(a)}</span>`)
    .join("");

  el("portfolio-frontier-body").innerHTML = c.frontier_samples
    .slice(0, 8)
    .map(
      (s, i) => `
      <tr class="${i === 0 ? "row-active" : ""}">
        <td class="mono">${escapeHtml(s.bitstring)}</td>
        <td>${escapeHtml(s.assets.join(", "))}</td>
        <td class="num">${(s.expected_return * 100).toFixed(1)}%</td>
        <td class="num">${(s.volatility * 100).toFixed(1)}%</td>
        <td class="num">${s.sharpe.toFixed(3)}</td>
      </tr>`
    )
    .join("");
}

function updateRouting() {
  const rt = state.data.labs.routing;
  const row = rt.penalty_sweep[state.routingPenIdx] || rt.penalty_sweep[4];

  el("out-routing-pen").textContent = `A = ${row.penalty_a.toFixed(1)}`;
  el("routing-exact-badge").textContent = `Exact Tour: ${rt.exact_baseline.tour_length.toFixed(3)}`;

  renderKpis([
    { label: "Ground State Valid", value: row.ground_state_feasible ? "FEASIBLE" : "INFEASIBLE", tone: row.ground_state_feasible ? "tone-ok" : "tone-danger" },
    { label: "Sampled Feasibility", value: `${(row.sampled_feasibility_rate * 100).toFixed(1)}%` },
    { label: "Exact Optimal Hits", value: `${(row.sampled_optimal_rate * 100).toFixed(1)}%` },
    { label: "QUBO Energy Span", value: row.energy_span.toFixed(1) },
  ]);

  el("verdict-text").textContent = rt.honest_verdict;
  stage.renderRoutingScene(rt, row);

  el("routing-table-body").innerHTML = rt.penalty_sweep
    .map(
      (r, idx) => `
      <tr class="row-clickable ${idx === state.routingPenIdx ? "row-active" : ""}" data-pen-idx="${idx}">
        <td class="num">${r.penalty_a.toFixed(1)}</td>
        <td><span class="tag ${r.ground_state_feasible ? "tag-ok" : "tag-danger"}">${r.ground_state_feasible ? "YES" : "NO"}</span></td>
        <td class="num">${r.ground_state_length !== null ? r.ground_state_length.toFixed(3) : "INFEAS"}</td>
        <td class="num">${r.optimality_gap_pct !== null ? `${r.optimality_gap_pct.toFixed(1)}%` : "N/A"}</td>
        <td class="num">${(r.sampled_feasibility_rate * 100).toFixed(1)}%</td>
        <td class="num">${(r.sampled_optimal_rate * 100).toFixed(1)}%</td>
        <td class="num">${r.energy_span.toFixed(1)}</td>
      </tr>`
    )
    .join("");
}

function updateMolecular() {
  const mol = state.data.labs.molecular;
  const pt = mol.curve[state.molBondIdx] || mol.curve[4];

  el("out-mol-bond").textContent = `${pt.bond_length_angstrom.toFixed(2)} \u00c5`;
  renderKpis([
    { label: "Exact FCI Energy", value: `${pt.fci_hartree.toFixed(4)} Ha` },
    { label: "Hartree-Fock Error", value: `${pt.hf_error_mha.toFixed(1)} mHa`, tone: pt.hf_error_mha > 1.6 ? "tone-danger" : "tone-ok" },
    { label: "UCCSD-VQE Error", value: `${pt.vqe_error_mha.toFixed(3)} mHa`, tone: "tone-ok" },
    { label: "SQD Subspace Error", value: `${pt.sqd_error_mha.toFixed(3)} mHa`, tone: "tone-ok" },
  ]);

  el("verdict-text").textContent = mol.honest_verdict;
  stage.renderMolecularScene(mol, state.molBondIdx);

  el("molecular-table-body").innerHTML = mol.curve
    .map(
      (c, idx) => `
      <tr class="row-clickable ${idx === state.molBondIdx ? "row-active" : ""}" data-mol-idx="${idx}">
        <td class="num">${c.bond_length_angstrom.toFixed(2)}</td>
        <td class="num">${c.fci_hartree.toFixed(5)}</td>
        <td class="num">${c.hf_hartree.toFixed(5)}</td>
        <td class="num">${c.hf_error_mha.toFixed(2)}</td>
        <td class="num">${c.vqe_error_mha.toFixed(4)}</td>
        <td class="num">${c.sqd_error_mha.toFixed(4)}</td>
        <td class="num">${c.vqe_theta_rad.toFixed(4)}</td>
      </tr>`
    )
    .join("");
}

/* -------------------------------------------------------------------------
 * TAB SWITCHING & ACCESSIBILITY
 * ----------------------------------------------------------------------- */
function selectLab(labKey, scrollTab = true) {
  state.activeLab = labKey;
  document.body.dataset.lab = labKey;

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach((tab) => {
    const active = tab.dataset.labTarget === labKey;
    tab.setAttribute("aria-selected", String(active));
    tab.toggleAttribute("focusgroupstart", active);
    if (active && scrollTab) {
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  });

  ["pqc", "portfolio", "routing", "molecular"].forEach((key) => {
    const panel = el(`panel-${key}`);
    const ctrl = el(`controls-${key}`);
    const isActive = key === labKey;
    if (isActive) {
      panel.removeAttribute("hidden");
      ctrl.hidden = false;
    } else {
      panel.setAttribute("hidden", "until-found");
      ctrl.hidden = true;
    }
  });

  const meta = SCENE_META[labKey];
  el("scene-eyebrow").textContent = meta.eyebrow;
  el("scene-heading").textContent = meta.heading;
  el("scene-legend").textContent = meta.legend;
  el("active-notebook-link").href = NOTEBOOK_URLS[labKey];

  if (!state.data) return;
  if (labKey === "pqc") updatePqc();
  if (labKey === "portfolio") updatePortfolio();
  if (labKey === "routing") updateRouting();
  if (labKey === "molecular") updateMolecular();
}

/* -------------------------------------------------------------------------
 * CONCEPT QUIZ
 * ----------------------------------------------------------------------- */
function renderQuiz() {
  const item = QUIZ_ITEMS[state.quizIdx];
  const chosen = state.quizAnswered[state.quizIdx];
  el("quiz-progress").textContent = `Question ${state.quizIdx + 1} / ${QUIZ_ITEMS.length}`;
  el("quiz-question").textContent = item.q;
  el("quiz-options").innerHTML = item.options
    .map((opt, idx) => {
      let cls = "quiz-opt";
      if (chosen !== undefined) {
        if (idx === item.answer) cls += " correct";
        else if (idx === chosen) cls += " wrong";
      }
      return `<button type="button" class="${cls}" data-quiz-opt="${idx}">${escapeHtml(opt)}</button>`;
    })
    .join("");
  el("quiz-feedback").textContent = chosen !== undefined ? item.explain : "Select an answer to verify your intuition.";
}

/* -------------------------------------------------------------------------
 * EVENT WIRING & DATA BOOTSTRAP
 * ----------------------------------------------------------------------- */
function wireEvents() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectLab(tab.dataset.labTarget));
    tab.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        next.focus();
        selectLab(next.dataset.labTarget);
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus();
        selectLab(prev.dataset.labTarget);
      }
    });
  });

  // Sync find-in-page reveal (hidden="until-found" beforematch)
  ["pqc", "portfolio", "routing", "molecular"].forEach((key) => {
    el(`panel-${key}`).addEventListener("beforematch", () => selectLab(key));
  });

  // PQC Sliders & Scanner
  ["x", "y", "z"].forEach((axis) => {
    el(`mosca-${axis}`).addEventListener("input", (e) => {
      state.mosca[axis] = Number(e.target.value);
      if (state.data && state.activeLab === "pqc") updatePqc();
    });
  });
  el("btn-scan-code").addEventListener("click", runClientScanner);
  el("btn-clear-code").addEventListener("click", () => {
    el("pqc-code-input").value = "";
    runClientScanner();
  });
  el("btn-load-sample").addEventListener("click", () => {
    if (state.data) {
      el("pqc-code-input").value = state.data.labs.pqc.sample_snippet;
      runClientScanner();
    }
  });

  // Portfolio Controls & Copy Python
  document.querySelectorAll("[data-lambda-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lambdaIdx = Number(btn.dataset.lambdaIdx);
      if (state.data) updatePortfolio();
    });
  });
  el("btn-copy-portfolio-py").addEventListener("click", async () => {
    const lam = state.data ? state.data.labs.portfolio.sweeps[state.lambdaIdx].risk_aversion_lambda : 1.5;
    const snippet = `from qclab.portfolio import solve_exact_classical, solve_qaoa_cvar\nprint(solve_exact_classical(risk_aversion=${lam}, budget=4))\nprint(solve_qaoa_cvar(risk_aversion=${lam}, budget=4, cvar_alpha=0.25, p_layers=2, seed=42))`;
    try {
      await navigator.clipboard.writeText(snippet);
      el("copy-toast").textContent = "Copied Python snippet!";
    } catch {
      el("copy-toast").textContent = "Clipboard blocked; see Notebook 02.";
    }
    setTimeout(() => {
      el("copy-toast").textContent = "";
    }, 2200);
  });

  // Routing Slider & Table Row Click
  el("routing-pen-idx").addEventListener("input", (e) => {
    state.routingPenIdx = Number(e.target.value);
    if (state.data && state.activeLab === "routing") updateRouting();
  });
  el("routing-table-body").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-pen-idx]");
    if (!tr) return;
    state.routingPenIdx = Number(tr.dataset.penIdx);
    el("routing-pen-idx").value = String(state.routingPenIdx);
    if (state.data && state.activeLab === "routing") updateRouting();
  });

  // Molecular Slider & Table Row Click
  el("mol-bond-idx").addEventListener("input", (e) => {
    state.molBondIdx = Number(e.target.value);
    if (state.data && state.activeLab === "molecular") updateMolecular();
  });
  el("molecular-table-body").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-mol-idx]");
    if (!tr) return;
    state.molBondIdx = Number(tr.dataset.molIdx);
    el("mol-bond-idx").value = String(state.molBondIdx);
    if (state.data && state.activeLab === "molecular") updateMolecular();
  });

  // Viewport & Reset Controls
  el("btn-toggle-orbit").addEventListener("click", (e) => {
    const next = !stage.autoOrbit;
    stage.setAutoOrbit(next);
    e.currentTarget.setAttribute("aria-pressed", String(next));
    e.currentTarget.textContent = `Auto-Orbit: ${next ? "On" : "Off"}`;
  });
  el("btn-reset-cam").addEventListener("click", () => stage.resetCamera());
  el("btn-reset-lab").addEventListener("click", () => {
    state.mosca = { x: 7, y: 4, z: 10 };
    el("mosca-x").value = "7";
    el("mosca-y").value = "4";
    el("mosca-z").value = "10";
    state.lambdaIdx = 1;
    state.routingPenIdx = 4;
    el("routing-pen-idx").value = "4";
    state.molBondIdx = 4;
    el("mol-bond-idx").value = "4";
    selectLab(state.activeLab, false);
  });

  // Quiz
  el("quiz-options").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-quiz-opt]");
    if (!btn) return;
    state.quizAnswered[state.quizIdx] = Number(btn.dataset.quizOpt);
    renderQuiz();
  });
  el("btn-quiz-prev").addEventListener("click", () => {
    state.quizIdx = (state.quizIdx - 1 + QUIZ_ITEMS.length) % QUIZ_ITEMS.length;
    renderQuiz();
  });
  el("btn-quiz-next").addEventListener("click", () => {
    state.quizIdx = (state.quizIdx + 1) % QUIZ_ITEMS.length;
    renderQuiz();
  });
  el("btn-retry").addEventListener("click", loadBenchmarks);
}

async function loadBenchmarks() {
  el("state-loading").hidden = false;
  el("state-error").hidden = true;
  try {
    const resp = await fetch("./data/benchmarks.json", { cache: "no-cache" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    state.data = await resp.json();
    el("state-loading").hidden = true;

    const rt = state.data.runtime;
    el("prov-runtime").textContent = `Python ${rt.python} · NumPy ${rt.numpy} · SciPy ${rt.scipy}`;
    el("prov-seed").textContent = `Locked Seed: ${state.data.seed} · Generated ${state.data.generated_at_utc}`;

    el("pqc-code-input").value = state.data.labs.pqc.sample_snippet;
    runClientScanner();
    selectLab("pqc", false);
  } catch (err) {
    el("state-loading").hidden = true;
    el("state-error").hidden = false;
    el("error-text").textContent = `Failed to load ./data/benchmarks.json (${err.message}). Serve site/ over HTTP or GitHub Pages.`;
  }
}

wireEvents();
renderQuiz();
loadBenchmarks();
