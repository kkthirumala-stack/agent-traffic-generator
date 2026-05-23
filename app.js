// Initialize Lucide Icons
lucide.createIcons();

// --- STATE MANAGEMENT ---
let state = {
    activePage: 'landing',
    systemActive: false,
    activeAgentsCount: 0,
    clicksPerSec: 0,
    totalVisits: 0,
    currentRPM: 0,
    balance: 10.000000, // Seed bonus
    chartInstance: null,
    chartData: {
        labels: [],
        visits: [],
        revenue: []
    },
    agents: {
        1: { name: "SearchIntent Bot", baseRPM: 24.50, intensity: 5, active: false, clicks: 0, tag: "org" },
        2: { name: "ViralReferrer Bot", baseRPM: 16.20, intensity: 0, active: false, clicks: 0, tag: "sec" },
        3: { name: "Arbitrage Swarmer", baseRPM: 32.10, intensity: 0, active: false, clicks: 0, tag: "acc" },
        4: { name: "Fingerprint Mimic", baseRPM: 19.80, intensity: 0, active: false, clicks: 0, tag: "suc" }
    },
    transactions: [
        { method: "Referral Seed Bonus", date: "2026-05-23 11:20", amount: 10.00, type: "plus" }
    ]
};

// --- ROUTING / SPA VIEW SWITCHER ---
function switchPage(pageId) {
    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const targetPage = document.getElementById(`page-${pageId}`);
    const targetLink = document.getElementById(`nav-${pageId}`);
    
    if (targetPage) targetPage.classList.add('active');
    if (targetLink) targetLink.classList.add('active');
    
    state.activePage = pageId;
    
    if (pageId === 'dashboard' && !state.chartInstance) {
        initChart();
    }
}

function scrollToCalculator() {
    document.getElementById('roi-calculator').scrollIntoView({ behavior: 'smooth' });
}

// --- REAL-TIME CALCULATOR LOGIC ---
function calculateROI() {
    const clicks = parseInt(document.getElementById('calc-clicks').value);
    const geo = document.getElementById('calc-geo').value;
    const niche = document.getElementById('calc-niche').value;
    
    // UI Label Update
    document.getElementById('calc-clicks-val').innerText = clicks.toLocaleString();
    
    // Geo multiplier
    let geoMultiplier = 1.0;
    if (geo === 'tier1') geoMultiplier = 1.8;
    else if (geo === 'tier2') geoMultiplier = 1.1;
    else if (geo === 'tier3') geoMultiplier = 0.55;
    
    // Niche multiplier
    let nicheMultiplier = 1.0;
    if (niche === 'finance') nicheMultiplier = 2.4;
    else if (niche === 'tech') nicheMultiplier = 1.6;
    else if (niche === 'ecommerce') nicheMultiplier = 1.0;
    else if (niche === 'gaming') nicheMultiplier = 0.45;
    
    // Base RPM calculation
    const baseRPM = 10.50;
    const finalRPM = baseRPM * geoMultiplier * nicheMultiplier;
    const monthlyRevenue = (clicks * 30 * finalRPM) / 1000;
    
    // Required nodes calculation (1 node handles roughly 4000 clicks/day in this model)
    const agentsRequired = Math.ceil(clicks / 4000);
    
    // Output UI Updates
    document.getElementById('calc-revenue-output').innerText = `$${monthlyRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('calc-rpm-val').innerText = `$${finalRPM.toFixed(2)}`;
    document.getElementById('calc-agents-val').innerText = `${agentsRequired} Node${agentsRequired > 1 ? 's' : ''}`;
}

// Run calculator initially
calculateROI();

// --- DASHBOARD SIMULATION CORE ---

// Chart.js Setup
function initChart() {
    const ctx = document.getElementById('liveChart').getContext('2d');
    
    // Pre-populate with empty labels
    for(let i=0; i<15; i++) {
        state.chartData.labels.push(getFormattedTime(Date.now() - (15-i)*2000));
        state.chartData.visits.push(0);
        state.chartData.revenue.push(0);
    }
    
    state.chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: state.chartData.labels,
            datasets: [
                {
                    label: 'Traffic visits / min',
                    data: state.chartData.visits,
                    borderColor: '#06b6d4',
                    backgroundColor: 'rgba(6, 182, 212, 0.05)',
                    fill: true,
                    yAxisID: 'y-traffic',
                    tension: 0.4,
                    borderWidth: 2
                },
                {
                    label: 'Ad Revenue / min ($)',
                    data: state.chartData.revenue,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.05)',
                    fill: true,
                    yAxisID: 'y-revenue',
                    tension: 0.4,
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    labels: { color: '#f3f4f6', font: { family: 'Inter', size: 11 } }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.03)' },
                    ticks: { color: '#9ca3af', font: { family: 'JetBrains Mono', size: 9 } }
                },
                'y-traffic': {
                    type: 'linear',
                    position: 'left',
                    grid: { color: 'rgba(255,255,255,0.03)' },
                    ticks: { color: '#06b6d4', font: { family: 'JetBrains Mono', size: 9 } },
                    title: { display: true, text: 'Visits/min', color: '#06b6d4' }
                },
                'y-revenue': {
                    type: 'linear',
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    ticks: { color: '#8b5cf6', font: { family: 'JetBrains Mono', size: 9 } },
                    title: { display: true, text: 'USD Earnings/min', color: '#8b5cf6' }
                }
            }
        }
    });
}

function updateChart(visits, revenue) {
    if(!state.chartInstance) return;
    
    state.chartData.labels.shift();
    state.chartData.labels.push(getFormattedTime(Date.now()));
    
    state.chartData.visits.shift();
    state.chartData.visits.push(visits);
    
    state.chartData.revenue.shift();
    state.chartData.revenue.push(revenue);
    
    state.chartInstance.update('none'); // silent update
}

// Master System State Switcher
function toggleSystem() {
    const isChecked = document.getElementById('system-toggle').checked;
    state.systemActive = isChecked;
    
    const masterPulse = document.getElementById('master-pulse-light');
    const masterText = document.getElementById('master-status-text');
    const navPulse = document.getElementById('system-pulse');
    const navText = document.getElementById('system-status-text');
    
    if (isChecked) {
        masterPulse.className = "master-pulse running";
        masterText.innerText = "SWARM ACTIVE & RUNNING";
        navPulse.className = "pulse-dot";
        navText.innerText = "SYSTEM ACTIVE";
        logConsole("daemon", "System activated. Starting node connection swarm...", "info");
        
        // Mark all agents with intensity > 0 as active
        Object.keys(state.agents).forEach(id => {
            const agent = state.agents[id];
            if(agent.intensity > 0) {
                setAgentUIState(id, true);
            }
        });
    } else {
        masterPulse.className = "master-pulse";
        masterText.innerText = "NETWORK INACTIVE";
        navPulse.className = "pulse-dot danger";
        navText.innerText = "SYSTEM INACTIVE";
        logConsole("daemon", "System shutting down. Saving local node cache...", "warn");
        
        // Deactivate all agent cards
        Object.keys(state.agents).forEach(id => {
            setAgentUIState(id, false);
        });
        
        // Reset dynamic statistics
        state.clicksPerSec = 0;
        state.currentRPM = 0;
        updateStatsUI();
    }
}

function setAgentUIState(agentId, isActive) {
    state.agents[agentId].active = isActive;
    const card = document.getElementById(`agent-${agentId}`);
    const toggle = card.querySelector('.agent-toggle');
    const toggleText = card.querySelector('.toggle-text');
    
    if (isActive) {
        card.classList.add('active');
        toggleText.innerText = "On";
        logConsole(`Agent-${agentId}`, `Connected swarm node channel. Scaling to ${state.agents[agentId].intensity} clients.`, "success");
    } else {
        card.classList.remove('active');
        toggleText.innerText = "Off";
    }
}

function updateAgentIntensity(agentId) {
    const slider = document.getElementById(`agent-${agentId}-slider`);
    const intensityVal = parseInt(slider.value);
    
    state.agents[agentId].intensity = intensityVal;
    document.getElementById(`agent-${agentId}-slider-val`).innerText = `${intensityVal} Node${intensityVal !== 1 ? 's' : ''}`;
    
    if (state.systemActive) {
        if (intensityVal > 0 && !state.agents[agentId].active) {
            setAgentUIState(agentId, true);
        } else if (intensityVal === 0 && state.agents[agentId].active) {
            setAgentUIState(agentId, false);
            logConsole(`Agent-${agentId}`, `Disbanded. Node scale at 0.`, "warn");
        } else if (intensityVal > 0) {
            logConsole(`Agent-${agentId}`, `Rescaled active instances to ${intensityVal} sub-nodes.`, "info");
        }
    }
    
    recalculateMetrics();
}

function recalculateMetrics() {
    if (!state.systemActive) return;
    
    let totalIntensity = 0;
    let weightedRPMNumerator = 0;
    let activeCount = 0;
    
    Object.keys(state.agents).forEach(id => {
        const agent = state.agents[id];
        if (agent.intensity > 0) {
            totalIntensity += agent.intensity;
            weightedRPMNumerator += (agent.intensity * agent.baseRPM);
            activeCount++;
        }
    });
    
    state.activeAgentsCount = activeCount;
    state.currentRPM = totalIntensity > 0 ? (weightedRPMNumerator / totalIntensity) : 0;
    
    // 1 intensity unit generates roughly 1.5 clicks per second
    state.clicksPerSec = totalIntensity * 1.45;
    
    updateStatsUI();
}

function updateStatsUI() {
    document.getElementById('stat-active-agents').innerText = `${state.activeAgentsCount} / 4`;
    document.getElementById('stat-clicks-sec').innerText = state.clicksPerSec.toFixed(2);
    document.getElementById('stat-current-rpm').innerText = `$${state.currentRPM.toFixed(2)}`;
}

// Primary High-Frequency Loop (Runs every 100ms for balance accumulators)
setInterval(() => {
    if (!state.systemActive || state.clicksPerSec === 0) return;
    
    // Accumulate metrics
    const addedVisits = state.clicksPerSec * 0.1;
    state.totalVisits += addedVisits;
    
    // Earnings calculation based on clicks, RPM
    // Revenue = (Visits * RPM) / 1000
    const addedEarnings = (addedVisits * state.currentRPM) / 1000;
    state.balance += addedEarnings;
    
    // Update dashboard visual counters
    document.getElementById('stat-total-visits').innerText = Math.floor(state.totalVisits).toLocaleString();
    document.getElementById('wallet-balance').innerText = state.balance.toFixed(6);
    
    // Distribute click counts to active agents
    Object.keys(state.agents).forEach(id => {
        const agent = state.agents[id];
        if (agent.active && agent.intensity > 0) {
            const agentShare = agent.intensity / Object.values(state.agents).reduce((acc, a) => acc + (a.active ? a.intensity : 0), 0);
            agent.clicks += addedVisits * agentShare;
            document.getElementById(`agent-${id}-clicks`).innerText = Math.floor(agent.clicks).toLocaleString();
        }
    });
}, 100);

// Analytics Loop (Runs every 2000ms to feed lines/charts and print terminal logs)
setInterval(() => {
    if (!state.systemActive || state.clicksPerSec === 0) {
        if(state.systemActive) {
            // Keep chart scrolling even if no traffic
            updateChart(0, 0);
        }
        return;
    }
    
    // 2-second rate calculation
    const currentVisitsPerMin = Math.floor(state.clicksPerSec * 60);
    const currentRevenuePerMin = (currentVisitsPerMin * state.currentRPM) / 1000;
    
    updateChart(currentVisitsPerMin, currentRevenuePerMin);
    
    // Randomly select one active agent to emit an operational log
    const activeIds = Object.keys(state.agents).filter(id => state.agents[id].active);
    if(activeIds.length > 0) {
        const randId = activeIds[Math.floor(Math.random() * activeIds.length)];
        const agent = state.agents[randId];
        generateMockAgentLog(randId, agent);
    }
}, 2000);

// --- CONSOLE LOGGER UTILITIES ---
function logConsole(source, message, type = "info") {
    const consoleLogs = document.getElementById('console-logs');
    if (!consoleLogs) return;
    
    const line = document.createElement('div');
    line.className = "terminal-line";
    
    let sourceTag = "";
    if (source === "daemon") {
        sourceTag = `<span class="agent-tag" style="color: #6366f1;">[daemon]</span>`;
    } else {
        const isSec = source.includes("2") ? "sec" : source.includes("3") ? "acc" : source.includes("4") ? "suc" : "";
        sourceTag = `<span class="agent-tag ${isSec}">[${source.toLowerCase()}]</span>`;
    }
    
    let msgClass = "action";
    if (type === "warn") msgClass = "revenue"; // Highlight warning as orange
    if (type === "success") msgClass = "timestamp";
    
    line.innerHTML = `
        <span class="timestamp">[${getFormattedTime(Date.now())}]</span>
        ${sourceTag}
        <span class="${msgClass}">${message}</span>
    `;
    
    consoleLogs.appendChild(line);
    consoleLogs.scrollTop = consoleLogs.scrollHeight;
    
    // Cap log lines to 40
    while(consoleLogs.children.length > 40) {
        consoleLogs.removeChild(consoleLogs.firstChild);
    }
}

function generateMockAgentLog(id, agent) {
    const targets = [
        "https://techblog.net/review/saas",
        "https://financetrack.com/credit/rates",
        "https://luxeshopper.org/deals/today",
        "https://gaminghub.io/play/ranked",
        "https://cryptoworld.info/btc/forecast"
    ];
    
    const referrers = [
        "https://www.google.com/search?q=",
        "https://www.reddit.com/r/technology/",
        "https://news.ycombinator.com/item?id=",
        "https://t.co/socialReferral",
        "Direct Navigation"
    ];
    
    const actions = {
        1: [ // SearchIntent
            `Fired Google Search for niche query -> Clicktarget: ${targets[Math.floor(Math.random()*targets.length)]}`,
            `Triggered search intent. Navigated search results, dwell active for 45s.`,
            `Emulating organic clickthrough from organic search indices.`
        ],
        2: [ // ViralReferrer
            `Posted social referrer payload to Reddit community node. Referral loop established.`,
            `Triggered click-back redirect from HackerNews thread vector -> +12 clicks.`,
            `Backlink anchor verified. Streamed referrers into target site.`
        ],
        3: [ // Arbitrage
            `Optimizing CPM node cluster. Directed traffic to highest auction bid page.`,
            `CPC arbitrage match: Banner impression triggered. Arbitrage gain: +$0.12`,
            `Ad slots refreshed. Rendered programmatic placements with matching RPM.`
        ],
        4: [ // Fingerprint
            `Bypassing detection checks. Emulated User-Agent: Chrome/124.0.0 (Windows NT 10.0).`,
            `IP Swarm Rotated: Connecting via residential proxy node in Frankfurt, DE.`,
            `Canvas fingerprinter spoofed successfully. Canvas fingerprint hash cleared.`
        ]
    };
    
    const randAction = actions[id][Math.floor(Math.random() * actions[id].length)];
    const revenueSim = (agent.baseRPM / 1000).toFixed(4);
    
    logConsole(`Agent-${id}`, `${randAction} <span class="revenue">(+$${revenueSim})</span>`, "info");
}

function getFormattedTime(timestamp) {
    const date = new Date(timestamp);
    const hrs = String(date.getHours()).padStart(2, '0');
    const mins = String(date.getMinutes()).padStart(2, '0');
    const secs = String(date.getSeconds()).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
}

// --- SETTLEMENT PROCESSING MODAL ---
function openWithdrawModal() {
    const modal = document.getElementById('withdraw-modal');
    modal.classList.add('active');
    
    // Reset view state
    document.getElementById('modal-form-view').style.display = 'block';
    document.getElementById('modal-loading-view').style.display = 'none';
    document.getElementById('available-settle-text').innerText = `Available for settlement: $${state.balance.toFixed(2)}`;
    document.getElementById('withdraw-amount').value = state.balance.toFixed(2);
}

function closeWithdrawModal() {
    document.getElementById('withdraw-modal').classList.remove('active');
}

function setMaxWithdraw() {
    document.getElementById('withdraw-amount').value = state.balance.toFixed(2);
}

function submitWithdrawal() {
    const method = document.getElementById('withdraw-method').value;
    const dest = document.getElementById('withdraw-destination').value.trim();
    const amt = parseFloat(document.getElementById('withdraw-amount').value);
    
    if (!dest) {
        alert("Please enter a valid routing destination address.");
        return;
    }
    
    if (isNaN(amt) || amt <= 0 || amt > state.balance) {
        alert("Please specify a valid amount within your current balance.");
        return;
    }
    
    // Shift view to loading/process progress
    document.getElementById('modal-form-view').style.display = 'none';
    document.getElementById('modal-loading-view').style.display = 'flex';
    
    const steps = [
        "Connecting to decentralized routing gateway...",
        "Validating node signature blocks...",
        "Hashing transaction parameters into ledger...",
        "Broadcasting block header. Clearing payment wire...",
        "Settlement processed successfully!"
    ];
    
    let curStep = 0;
    const stepText = document.getElementById('withdrawal-step-text');
    
    const stepInterval = setInterval(() => {
        if(curStep < steps.length - 1) {
            stepText.innerText = steps[curStep];
            curStep++;
        } else {
            clearInterval(stepInterval);
            // Process finalize
            state.balance -= amt;
            
            // Log entry
            logConsole("daemon", `Settlement of $${amt.toFixed(2)} dispatched to ${dest}.`, "warn");
            
            // Add tx record
            const dateStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
            const methodLabel = method.toUpperCase() + " Clearing";
            state.transactions.unshift({
                method: methodLabel,
                date: dateStr,
                amount: amt,
                type: "minus"
            });
            
            renderTransactions();
            
            // Close modal
            alert(`Settlement clearing of $${amt.toFixed(2)} successful!`);
            closeWithdrawModal();
        }
    }, 1200);
}

function renderTransactions() {
    const container = document.getElementById('transaction-list');
    container.innerHTML = "";
    
    state.transactions.forEach(tx => {
        const item = document.createElement('div');
        item.className = "transaction-item";
        
        const sign = tx.type === 'plus' ? '+' : '-';
        const classNm = tx.type === 'plus' ? 'plus' : 'minus';
        
        item.innerHTML = `
            <div class="tx-info">
                <span class="tx-method">${tx.method}</span>
                <span class="tx-date">${tx.date}</span>
            </div>
            <span class="tx-amount ${classNm}">${sign}$${tx.amount.toFixed(2)}</span>
        `;
        container.appendChild(item);
    });
}

// Render first default transaction
renderTransactions();

// --- API DOCUMENTATION SECTION TAB TOGGLE ---
function switchDocsSection(secId) {
    document.querySelectorAll('.docs-content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.querySelectorAll('.docs-nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.getElementById(`docs-sec-${secId}`).classList.add('active');
    document.getElementById(`docs-item-${secId}`).classList.add('active');
}

function copyApiToken() {
    const tokenVal = document.getElementById('api-token-box').value;
    navigator.clipboard.writeText(tokenVal).then(() => {
        alert("API Token copied to clipboard successfully!");
    });
}
