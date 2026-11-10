const fs = require('fs');
const path = require('path');

const cols = JSON.parse(fs.readFileSync('./apps/figma-plugin/src/default-collections.json', 'utf8'));
const comps = JSON.parse(fs.readFileSync('./apps/figma-plugin/src/default-components.json', 'utf8'));

console.log('Read collections:', cols.length, 'components:', comps.length);

const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Design System OS — Figma Studio</title>
    <style>
      :root {
        --bg-primary: #ffffff;
        --bg-secondary: #f9fafb;
        --text-primary: #111827;
        --text-secondary: #6b7280;
        --border-default: #e5e7eb;
        --accent-primary: #121212;
        --accent-hover: #262626;
        --color-success: #10b981;
        --color-warning: #f59e0b;
        --color-danger: #ef4444;
        --radius-sm: 4px;
        --radius-md: 6px;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        background: var(--bg-primary);
        color: var(--text-primary);
        font-size: 12px;
        line-height: 1.5;
        height: 100vh;
        display: flex;
        flex-direction: column;
        user-select: none;
      }

      /* Header */
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        border-bottom: 1px solid var(--border-default);
        background: #fff;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .brand-icon {
        width: 22px;
        height: 22px;
        background: var(--accent-primary);
        color: #fff;
        border-radius: var(--radius-sm);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 11px;
      }
      .brand-title {
        font-weight: 600;
        font-size: 13px;
        letter-spacing: -0.2px;
      }
      .status-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border-radius: 9999px;
        background: #ecfdf5;
        color: #065f46;
        font-size: 11px;
        font-weight: 500;
        max-width: 260px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--color-success);
        flex-shrink: 0;
      }

      /* Navigation Tabs */
      .tabs {
        display: flex;
        border-bottom: 1px solid var(--border-default);
        background: var(--bg-secondary);
        padding: 0 8px;
      }
      .tab-btn {
        padding: 10px 12px;
        font-size: 12px;
        font-weight: 500;
        color: var(--text-secondary);
        background: none;
        border: none;
        border-bottom: 2px solid transparent;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .tab-btn:hover {
        color: var(--text-primary);
      }
      .tab-btn.active {
        color: var(--accent-primary);
        border-bottom-color: var(--accent-primary);
        font-weight: 600;
      }

      /* Content Area */
      .tab-content {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: none;
      }
      .tab-content.active {
        display: block;
      }

      /* Cards & Controls */
      .section-card {
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        padding: 12px;
        margin-bottom: 14px;
        background: #fff;
      }
      .card-title {
        font-size: 12px;
        font-weight: 600;
        margin-bottom: 4px;
      }
      .card-subtitle {
        font-size: 11px;
        color: var(--text-secondary);
        margin-bottom: 12px;
      }

      .item-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 7px 0;
        border-bottom: 1px solid #f3f4f6;
      }
      .item-row:last-child {
        border-bottom: none;
      }
      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11.5px;
        cursor: pointer;
      }
      .badge {
        font-size: 10px;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: var(--radius-sm);
        background: var(--bg-secondary);
        color: var(--text-secondary);
        border: 1px solid var(--border-default);
      }

      /* Buttons */
      .btn {
        width: 100%;
        padding: 9px 14px;
        border-radius: var(--radius-md);
        font-size: 12px;
        font-weight: 600;
        border: 1px solid transparent;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: all 0.15s ease;
      }
      .btn-primary {
        background: var(--accent-primary);
        color: #fff;
      }
      .btn-primary:hover {
        background: var(--accent-hover);
      }
      .btn-secondary {
        background: #fff;
        border-color: var(--border-default);
        color: var(--text-primary);
      }
      .btn-secondary:hover {
        background: var(--bg-secondary);
      }

      /* Drift Gauge */
      .gauge-container {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 12px;
        background: var(--bg-secondary);
        border-radius: var(--radius-md);
        margin-bottom: 12px;
      }
      .gauge-circle {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: #fff;
        border: 4px solid var(--color-success);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 14px;
      }
      .gauge-info {
        flex: 1;
      }

      .diff-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11px;
        margin-top: 8px;
      }
      .diff-table th, .diff-table td {
        padding: 6px 8px;
        text-align: left;
        border-bottom: 1px solid var(--border-default);
      }
      .diff-table th {
        background: var(--bg-secondary);
        font-weight: 600;
        color: var(--text-secondary);
      }

      /* Log console */
      .log-box {
        background: #18181b;
        color: #e4e4e7;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 10.5px;
        padding: 8px 10px;
        border-radius: var(--radius-md);
        max-height: 110px;
        overflow-y: auto;
        margin-top: 10px;
      }
      .log-entry {
        line-height: 1.4;
      }

      /* Form Input */
      .input-text {
        width: 100%;
        padding: 7px 10px;
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        font-size: 11.5px;
        margin-bottom: 8px;
        outline: none;
        background: #fff;
        font-family: inherit;
      }
      .input-text:focus {
        border-color: var(--accent-primary);
      }

      /* Footer */
      .footer {
        padding: 10px 16px;
        border-top: 1px solid var(--border-default);
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #fff;
        font-size: 11px;
        color: var(--text-secondary);
      }
    </style>
  </head>
  <body>
    <!-- Header -->
    <div class="header">
      <div class="brand">
        <div class="brand-icon">DS</div>
        <div>
          <div class="brand-title">Design System OS</div>
        </div>
      </div>
      <div class="status-pill" id="statusContainer">
        <span class="status-dot" id="statusDot"></span>
        <span id="connStatus">Syncing...</span>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="tabs">
      <button class="tab-btn active" data-tab="tab-sync">Sync Variables</button>
      <button class="tab-btn" data-tab="tab-components">Components</button>
      <button class="tab-btn" data-tab="tab-drift">Drift Detector</button>
      <button class="tab-btn" data-tab="tab-connect">Connect / Export</button>
    </div>

    <!-- Tab 1: Sync Variables -->
    <div id="tab-sync" class="tab-content active">
      <div class="section-card">
        <div class="card-title">Variable Collections</div>
        <div class="card-subtitle">Select design token collections to publish into this Figma file</div>

        <div id="collectionsContainer">
          <!-- Dynamically populated or default fallback -->
        </div>
      </div>

      <div id="varsSummaryText" style="font-size: 11px; color: var(--text-secondary); margin-bottom: 8px; text-align: right;">
        4 collections selected (99 variables total)
      </div>

      <button id="btnSyncVariables" class="btn btn-primary">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
        <span id="btnSyncVariablesLabel">Push Variables to Figma (99 vars)</span>
      </button>

      <div class="log-box" id="syncLog">
        <div class="log-entry">[Ready] Select collections and click push to synchronize.</div>
      </div>
    </div>

    <!-- Tab 2: Components -->
    <div id="tab-components" class="tab-content">
      <div class="section-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
          <div class="card-title">Auto Layout Component Generator</div>
          <label class="checkbox-label" style="font-weight: 600; font-size: 11px;">
            <input type="checkbox" id="chkSelectAllComponents" checked />
            <span>Select All (29)</span>
          </label>
        </div>
        <div class="card-subtitle" id="compSubtitle">Generate native component frames with variant sets on canvas (29 component sets • 203 variants)</div>

        <div id="componentsList" style="max-height: 230px; overflow-y: auto; padding-right: 4px; border: 1px solid #f3f4f6; border-radius: 4px; padding: 4px 8px;">
          <!-- Dynamically populated -->
        </div>
      </div>

      <button id="btnGenerateComponents" class="btn btn-primary">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>
        <span id="btnGenerateComponentsLabel">Generate Components in Canvas (29 sets • 203 variants)</span>
      </button>

      <div class="log-box" id="componentLog">
        <div class="log-entry">[Ready] Click to generate Auto Layout components and variants.</div>
      </div>
    </div>

    <!-- Tab 3: Drift Detector -->
    <div id="tab-drift" class="tab-content">
      <div class="gauge-container">
        <div class="gauge-circle" id="driftScoreBadge">100%</div>
        <div class="gauge-info">
          <div style="font-weight: 600; font-size: 13px;" id="driftTitle">Ready for Drift Analysis</div>
          <div style="color: var(--text-secondary); font-size: 11px;" id="driftSummary">
            Scan this Figma document to detect token discrepancies.
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 8px; margin-bottom: 12px;">
        <button id="btnScanDrift" class="btn btn-secondary" style="flex: 1;">Scan Document</button>
        <button id="btnReconcile" class="btn btn-primary" style="flex: 1;">Reconcile to Figma</button>
      </div>

      <div class="section-card" style="padding: 0; overflow: hidden; max-height: 240px; overflow-y: auto;">
        <table class="diff-table">
          <thead>
            <tr>
              <th>Collection</th>
              <th>Status</th>
              <th>Variables</th>
            </tr>
          </thead>
          <tbody id="driftTableBody">
            <tr>
              <td>Primitives</td>
              <td><span class="badge" style="background: #ecfdf5; color: #065f46;">READY</span></td>
              <td style="color: #6b7280;">38 tokens</td>
            </tr>
            <tr>
              <td>Semantic Colors</td>
              <td><span class="badge" style="background: #ecfdf5; color: #065f46;">READY</span></td>
              <td style="color: #6b7280;">19 tokens (Light/Dark)</td>
            </tr>
            <tr>
              <td>Spacing & Radius</td>
              <td><span class="badge" style="background: #ecfdf5; color: #065f46;">READY</span></td>
              <td style="color: #6b7280;">16 tokens</td>
            </tr>
            <tr>
              <td>Typography</td>
              <td><span class="badge" style="background: #ecfdf5; color: #065f46;">READY</span></td>
              <td style="color: #6b7280;">26 tokens</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 4: Connect / Export -->
    <div id="tab-connect" class="tab-content">
      <div class="section-card">
        <div class="card-title">DS-OS Server Connection</div>
        <div class="card-subtitle">Connect to local development or production workspace</div>

        <label style="font-size: 11px; font-weight: 500; display: block; margin-bottom: 4px;">Project</label>
        <select id="selectProjectId" class="input-text">
          <option value="project-current">Current Active Project (project-current)</option>
        </select>

        <label style="font-size: 11px; font-weight: 500; display: block; margin-bottom: 4px;">Host Endpoint</label>
        <input type="text" id="inputEndpoint" class="input-text" value="http://localhost:3000" />

        <button id="btnPullLatest" class="btn btn-secondary" style="margin-top: 4px;">
          Fetch Canonical Spec from Server
        </button>
      </div>

      <div class="section-card">
        <div class="card-title">Bidirectional Export</div>
        <div class="card-subtitle">Export variables from this Figma document back to DS-OS</div>

        <button id="btnExportVariables" class="btn btn-secondary">
          Export Local Figma Variables to JSON
        </button>
      </div>

      <div class="log-box" id="connectLog">
        <div class="log-entry">[Ready] Connected to DS-OS platform.</div>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <span id="footerInfo">Design System OS • 99 vars • 29 components</span>
      <span style="cursor: pointer; font-weight: 500;" id="btnClosePlugin">Close</span>
    </div>

    <script>
      // Embedded Spec (Complete 99 variables across 4 collections, 29 Auto Layout component sets)
      const EMBEDDED_COLLECTIONS = ${JSON.stringify(cols)};
      const EMBEDDED_COMPONENTS = ${JSON.stringify(comps)};

      let currentPayload = {
        collections: EMBEDDED_COLLECTIONS,
        componentSets: EMBEDDED_COMPONENTS
      };

      // Tab switching
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
          btn.classList.add('active');
          const tabId = btn.getAttribute('data-tab');
          document.getElementById(tabId).classList.add('active');
        });
      });

      function logMessage(boxId, msg) {
        const box = document.getElementById(boxId);
        if (!box) return;
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        const time = new Date().toLocaleTimeString();
        entry.textContent = \`[\${time}] \${msg}\`;
        box.appendChild(entry);
        box.scrollTop = box.scrollHeight;
      }

      function updateStatus(text, isLive = true) {
        const el = document.getElementById('connStatus');
        const dot = document.getElementById('statusDot');
        if (el) el.textContent = text;
        if (dot) {
          dot.style.background = isLive ? 'var(--color-success)' : 'var(--color-warning)';
        }
      }

      // Render Collection Checkboxes
      function renderCollectionsUI() {
        const container = document.getElementById('collectionsContainer');
        if (!container) return;
        container.innerHTML = '';

        let totalVars = 0;
        currentPayload.collections.forEach((col) => {
          totalVars += col.variables.length;
          const row = document.createElement('div');
          row.className = 'item-row';
          const safeId = 'chkCol_' + col.name.replace(/[^a-zA-Z0-9]/g, '_');

          let subtitle = '';
          if (col.modes && col.modes.length > 1) {
            subtitle = \` (\${col.modes.join(' & ')} modes)\`;
          }

          row.innerHTML = \`
            <label class="checkbox-label">
              <input type="checkbox" id="\${safeId}" data-col-name="\${col.name}" checked />
              <span>\${col.name}\${subtitle}</span>
            </label>
            <span class="badge">\${col.variables.length} vars</span>
          \`;
          container.appendChild(row);

          row.querySelector('input').addEventListener('change', updateVariablesCount);
        });

        updateVariablesCount();
      }

      function updateVariablesCount() {
        const checkedInputs = Array.from(document.querySelectorAll('#collectionsContainer input[type="checkbox"]:checked'));
        const selectedNames = checkedInputs.map(input => input.getAttribute('data-col-name'));
        const selectedCols = currentPayload.collections.filter(c => selectedNames.includes(c.name));
        const totalVars = selectedCols.reduce((sum, c) => sum + c.variables.length, 0);

        const summary = document.getElementById('varsSummaryText');
        if (summary) {
          summary.textContent = \`\${selectedCols.length} of \${currentPayload.collections.length} collections selected (\${totalVars} variables total)\`;
        }

        const btnLabel = document.getElementById('btnSyncVariablesLabel');
        if (btnLabel) {
          btnLabel.textContent = \`Push Variables to Figma (\${totalVars} vars)\`;
        }
      }

      // Render Components Checkboxes
      function renderComponentsUI() {
        const list = document.getElementById('componentsList');
        if (!list) return;
        list.innerHTML = '';

        let totalVariants = 0;
        currentPayload.componentSets.forEach((set) => {
          totalVariants += set.variants.length;
          const row = document.createElement('div');
          row.className = 'item-row';
          const safeId = 'chkComp_' + set.name.replace(/[^a-zA-Z0-9]/g, '_');

          row.innerHTML = \`
            <label class="checkbox-label">
              <input type="checkbox" id="\${safeId}" data-comp-name="\${set.name}" checked />
              <span style="font-weight: 500;">\${set.name}</span>
            </label>
            <span class="badge">\${set.variants.length} variants • \${set.category || 'UI'}</span>
          \`;
          list.appendChild(row);

          row.querySelector('input').addEventListener('change', updateComponentsCount);
        });

        const subtitle = document.getElementById('compSubtitle');
        if (subtitle) {
          subtitle.textContent = \`Generate native component frames with variant sets on canvas (\${currentPayload.componentSets.length} component sets • \${totalVariants} variants)\`;
        }

        updateComponentsCount();
      }

      function updateComponentsCount() {
        const checkedInputs = Array.from(document.querySelectorAll('#componentsList input[type="checkbox"]:checked'));
        const selectedNames = checkedInputs.map(input => input.getAttribute('data-comp-name'));
        const selectedSets = currentPayload.componentSets.filter(s => selectedNames.includes(s.name));
        const totalVariants = selectedSets.reduce((sum, s) => sum + s.variants.length, 0);

        const btnLabel = document.getElementById('btnGenerateComponentsLabel');
        if (btnLabel) {
          btnLabel.textContent = \`Generate Components in Canvas (\${selectedSets.length} sets • \${totalVariants} variants)\`;
        }

        const selectAll = document.getElementById('chkSelectAllComponents');
        if (selectAll) {
          selectAll.checked = selectedSets.length === currentPayload.componentSets.length;
        }
      }

      // Select All Components toggle
      document.getElementById('chkSelectAllComponents')?.addEventListener('change', (e) => {
        const isChecked = e.target.checked;
        document.querySelectorAll('#componentsList input[type="checkbox"]').forEach(cb => {
          cb.checked = isChecked;
        });
        updateComponentsCount();
      });

      // Push Variables Button
      document.getElementById('btnSyncVariables').addEventListener('click', () => {
        const checkedInputs = Array.from(document.querySelectorAll('#collectionsContainer input[type="checkbox"]:checked'));
        const selectedNames = checkedInputs.map(input => input.getAttribute('data-col-name'));
        const selectedCols = currentPayload.collections.filter(c => selectedNames.includes(c.name));
        const totalVars = selectedCols.reduce((sum, c) => sum + c.variables.length, 0);

        logMessage('syncLog', \`Pushing \${selectedCols.length} collections (\${totalVars} variables) to Figma...\`);
        parent.postMessage({
          pluginMessage: {
            type: 'SYNC_VARIABLES',
            payload: { collections: selectedCols }
          }
        }, '*');
      });

      // Generate Components Button
      document.getElementById('btnGenerateComponents').addEventListener('click', () => {
        const checkedInputs = Array.from(document.querySelectorAll('#componentsList input[type="checkbox"]:checked'));
        const selectedNames = checkedInputs.map(input => input.getAttribute('data-comp-name'));
        const selectedSets = currentPayload.componentSets.filter(s => selectedNames.includes(s.name));
        const totalVariants = selectedSets.reduce((sum, s) => sum + s.variants.length, 0);

        logMessage('componentLog', \`Generating \${selectedSets.length} Auto Layout component sets (\${totalVariants} variants) on canvas...\`);
        parent.postMessage({
          pluginMessage: {
            type: 'GENERATE_COMPONENTS',
            payload: { componentSets: selectedSets }
          }
        }, '*');
      });

      // Scan Drift
      document.getElementById('btnScanDrift').addEventListener('click', () => {
        logMessage('syncLog', 'Scanning local variables against canonical spec...');
        parent.postMessage({
          pluginMessage: { type: 'EXPORT_FIGMA_VARIABLES' }
        }, '*');
      });

      // Reconcile
      document.getElementById('btnReconcile').addEventListener('click', () => {
        logMessage('syncLog', 'Reconciling all collections to Figma...');
        parent.postMessage({
          pluginMessage: {
            type: 'SYNC_VARIABLES',
            payload: { collections: currentPayload.collections }
          }
        }, '*');
      });

      // Export Variables
      document.getElementById('btnExportVariables').addEventListener('click', () => {
        logMessage('connectLog', 'Extracting local variables from document...');
        parent.postMessage({
          pluginMessage: { type: 'EXPORT_FIGMA_VARIABLES' }
        }, '*');
      });

      // Close Plugin
      document.getElementById('btnClosePlugin').addEventListener('click', () => {
        parent.postMessage({ pluginMessage: { type: 'CLOSE_PLUGIN' } }, '*');
      });

      // Fetch Latest from Server
      async function fetchCanonicalSpec(endpoint, projectId) {
        logMessage('connectLog', \`Querying DS-OS API at \${endpoint}/api/v1/projects/\${projectId} ...\`);

        try {
          const [colRes, compRes] = await Promise.all([
            fetch(\`\${endpoint}/api/v1/projects/\${projectId}/figma/collections\`),
            fetch(\`\${endpoint}/api/v1/projects/\${projectId}/figma/components\`)
          ]);

          let collectionsUpdated = false;
          let componentsUpdated = false;

          if (colRes.ok) {
            const data = await colRes.json();
            if (data.collections && Array.isArray(data.collections) && data.collections.length > 0) {
              currentPayload.collections = data.collections;
              collectionsUpdated = true;
            }
          }

          if (compRes.ok) {
            const data = await compRes.json();
            if (data.componentSets && Array.isArray(data.componentSets) && data.componentSets.length > 0) {
              currentPayload.componentSets = data.componentSets;
              componentsUpdated = true;
            }
          }

          renderCollectionsUI();
          renderComponentsUI();

          const totalVars = currentPayload.collections.reduce((sum, c) => sum + c.variables.length, 0);
          const totalVariants = currentPayload.componentSets.reduce((sum, s) => sum + s.variants.length, 0);

          updateStatus(\`Connected (\${projectId})\`, true);
          logMessage('connectLog', \`Success! Loaded \${totalVars} variables & \${currentPayload.componentSets.length} component sets (\${totalVariants} variants).\`);
        } catch (err) {
          logMessage('connectLog', \`Notice: Server unreachable (\${err.message}). Using local embedded spec.\`);
          updateStatus('Ready (Offline Spec)', false);
        }
      }

      document.getElementById('btnPullLatest').addEventListener('click', () => {
        const endpoint = document.getElementById('inputEndpoint').value.trim() || 'http://localhost:3000';
        const select = document.getElementById('selectProjectId');
        const projectId = select.value || 'project-current';
        fetchCanonicalSpec(endpoint, projectId);
      });

      // Initialize
      async function initPlugin() {
        renderCollectionsUI();
        renderComponentsUI();

        const endpoint = 'http://localhost:3000';
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2000);

          const res = await fetch(\`\${endpoint}/api/v1/projects\`, { signal: controller.signal });
          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            const select = document.getElementById('selectProjectId');
            if (data.projects && data.projects.length > 0) {
              select.innerHTML = '';
              data.projects.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id;
                opt.textContent = \`\${p.name || p.id} (\${p.id})\`;
                select.appendChild(opt);
              });
              const activeId = data.latestProjectId || data.projects[0].id;
              select.value = activeId;
              await fetchCanonicalSpec(endpoint, activeId);
              return;
            }
          }
        } catch (e) {
          // Fallback to offline
        }

        updateStatus('Ready (Offline Spec)', false);
        logMessage('syncLog', 'Ready: 99 variables across 4 collections available.');
        logMessage('componentLog', 'Ready: 29 Auto Layout component sets (203 variants) available.');
      }

      initPlugin();

      // Handle responses from Figma main thread (code.ts)
      window.onmessage = (event) => {
        const msg = event.data.pluginMessage;
        if (!msg) return;

        if (msg.type === 'SYNC_VARIABLES_SUCCESS') {
          logMessage('syncLog', \`Success! Synced \${msg.data.total} variables.\`);
          const badge = document.getElementById('driftScoreBadge');
          if (badge) badge.textContent = '100%';
          const title = document.getElementById('driftTitle');
          if (title) title.textContent = 'Variables Synchronized';
        } else if (msg.type === 'GENERATE_COMPONENTS_SUCCESS') {
          logMessage('componentLog', \`Success! Created \${msg.data.setsCount} component sets (\${msg.data.variantsCount} variants) on canvas.\`);
        } else if (msg.type === 'EXPORT_VARIABLES_SUCCESS') {
          const count = msg.payload ? msg.payload.length : 0;
          let totalExtracted = 0;
          if (msg.payload) {
            totalExtracted = msg.payload.reduce((sum, c) => sum + (c.variables ? c.variables.length : 0), 0);
          }
          logMessage('connectLog', \`Exported \${count} collections (\${totalExtracted} variables).\`);
          logMessage('syncLog', \`Scanned document: found \${totalExtracted} variables across \${count} collections.\`);
        } else if (msg.type === 'ERROR') {
          logMessage('syncLog', \`Error: \${msg.message}\`);
          logMessage('componentLog', \`Error: \${msg.message}\`);
        }
      };
    </script>
  </body>
</html>`;

fs.writeFileSync('./apps/figma-plugin/index.html', htmlTemplate, 'utf8');
console.log('Successfully wrote apps/figma-plugin/index.html!');

