const stocks = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 178.45, change: 2.34, volume: 52341234, marketCap: '2.8T' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 378.91, change: -1.23, volume: 23456789, marketCap: '2.8T' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 141.80, change: 3.45, volume: 18234567, marketCap: '1.8T' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 151.94, change: -0.87, volume: 45678901, marketCap: '1.6T' },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 242.84, change: 5.67, volume: 98765432, marketCap: '770B' },
    { symbol: 'META', name: 'Meta Platforms', price: 484.03, change: 1.89, volume: 12345678, marketCap: '1.2T' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 495.22, change: 4.12, volume: 34567890, marketCap: '1.2T' },
    { symbol: 'BRK.B', name: 'Berkshire Hathaway', price: 398.50, change: -0.45, volume: 3456789, marketCap: '880B' }
];

let charts = { volume: null, distribution: null, stock: null };

document.addEventListener('DOMContentLoaded', () => {
    updateMarketStatus();
    updateGainersLosers();
    renderStockTable();
    initCharts();
    initEventListeners();
    hideLoading();
    setInterval(updateData, 5000);
    updateTimestamp();
});

function initEventListeners() {
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('refreshBtn').addEventListener('click', refreshData);
    document.getElementById('stockSearch').addEventListener('input', handleSearch);
    document.getElementById('sortSelect').addEventListener('change', handleSort);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('stockModal').addEventListener('click', (e) => {
        if (e.target.id === 'stockModal') closeModal();
    });
}

function updateMarketStatus() {
    const now = new Date();
    const hours = now.getHours();
    const isOpen = hours >= 9 && hours < 16;
    const statusEl = document.getElementById('marketStatus');
    if (!statusEl) return;
    const dot = statusEl.querySelector('.status-dot');
    const text = statusEl.querySelector('.status-text');
    
    if (isOpen) {
        dot.classList.add('open');
        text.textContent = 'Market Open';
    } else {
        dot.classList.remove('open');
        text.textContent = 'Market Closed';
    }
}

function updateGainersLosers() {
    const sorted = [...stocks].sort((a, b) => b.change - a.change);
    const gainers = sorted.slice(0, 5);
    const losers = sorted.slice(-5).reverse();
    
    renderList('topGainers', gainers);
    renderList('topLosers', losers);
}

function renderList(elementId, items) {
    const container = document.getElementById(elementId);
    container.innerHTML = items.map(stock => `
        <div class="gl-item" onclick="openStockModal('${stock.symbol}')">
            <div class="gl-info">
                <div class="gl-symbol">${stock.symbol}</div>
                <div class="gl-name">${stock.name}</div>
            </div>
            <div class="gl-data">
                <div class="gl-price">$${stock.price.toFixed(2)}</div>
                <div class="gl-change ${stock.change >= 0 ? 'positive' : 'negative'}">
                    ${stock.change >= 0 ? '▲' : '▼'} ${Math.abs(stock.change).toFixed(2)}%
                </div>
            </div>
        </div>
    `).join('');
}

function renderStockTable() {
    const tbody = document.getElementById('stockTableBody');
    tbody.innerHTML = stocks.map(stock => `
        <tr>
            <td><span class="stock-symbol">${stock.symbol}</span></td>
            <td><span class="stock-company">${stock.name}</span></td>
            <td class="stock-price">$${stock.price.toFixed(2)}</td>
            <td class="stock-change ${stock.change >= 0 ? 'positive' : 'negative'}">
                ${stock.change >= 0 ? '▲' : '▼'} ${Math.abs(stock.change).toFixed(2)}%
            </td>
            <td>${stock.marketCap}</td>
            <td>${(stock.volume / 1000000).toFixed(2)}M</td>
            <td><button class="btn-view" onclick="openStockModal('${stock.symbol}')">View</button></td>
        </tr>
    `).join('');
}

function initCharts() {
    createVolumeChart();
    createDistributionChart();
}

function createVolumeChart() {
    const ctx = document.getElementById('volumeChart').getContext('2d');
    charts.volume = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: stocks.map(s => s.symbol),
            datasets: [{
                label: 'Volume (M)',
                data: stocks.map(s => s.volume / 1000000),
                backgroundColor: stocks.map(s => s.change >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)'),
                borderColor: stocks.map(s => s.change >= 0 ? '#10b981' : '#ef4444'),
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    callbacks: { label: (ctx) => `Volume: ${ctx.parsed.y.toFixed(2)}M` }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#8b92b0', callback: v => v + 'M' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: { ticks: { color: '#8b92b0' }, grid: { display: false } }
            }
        }
    });
}

function createDistributionChart() {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    charts.distribution = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Stocks',
                data: stocks.map(s => ({ x: s.price, y: s.change })),
                backgroundColor: stocks.map(s => s.change >= 0 ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
                borderColor: stocks.map(s => s.change >= 0 ? '#10b981' : '#ef4444'),
                borderWidth: 2,
                pointRadius: 8,
                pointHoverRadius: 12
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    callbacks: {
                        label: (ctx) => {
                            const stock = stocks[ctx.dataIndex];
                            return [`${stock.symbol}: ${stock.name}`, `Price: $${stock.price.toFixed(2)}`, `Change: ${stock.change.toFixed(2)}%`];
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: { display: true, text: 'Change %', color: '#8b92b0' },
                    ticks: { color: '#8b92b0', callback: v => v + '%' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    title: { display: true, text: 'Price ($)', color: '#8b92b0' },
                    ticks: { color: '#8b92b0', callback: v => '$' + v },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}

function openStockModal(symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;
    
    document.getElementById('modalStockName').textContent = stock.name;
    document.getElementById('modalStockSymbol').textContent = stock.symbol;
    document.getElementById('modalPrice').textContent = `$${stock.price.toFixed(2)}`;
    
    const changeEl = document.getElementById('modalChange');
    const isPositive = stock.change >= 0;
    changeEl.className = `modal-change ${isPositive ? 'positive' : 'negative'}`;
    changeEl.innerHTML = `<span>${isPositive ? '▲' : '▼'} ${Math.abs(stock.change).toFixed(2)}%</span>`;
    
    document.getElementById('modalOpen').textContent = `$${(stock.price * 0.98).toFixed(2)}`;
    document.getElementById('modalHigh').textContent = `$${(stock.price * 1.02).toFixed(2)}`;
    document.getElementById('modalLow').textContent = `$${(stock.price * 0.97).toFixed(2)}`;
    document.getElementById('modalVolume').textContent = stock.volume.toLocaleString();
    document.getElementById('modalMarketCap').textContent = stock.marketCap;
    
    drawStockChart(stock);
    document.getElementById('stockModal').classList.add('show');
}

function drawStockChart(stock) {
    const canvas = document.getElementById('stockChart');
    const ctx = canvas.getContext('2d');
    
    if (charts.stock) charts.stock.destroy();
    
    const data = Array.from({ length: 30 }, (_, i) => stock.price + Math.sin(i / 3) * 5 + (Math.random() - 0.5) * 3);
    
    charts.stock = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map((_, i) => `Day ${i + 1}`),
            datasets: [{
                label: 'Price',
                data: data,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    callbacks: { label: (ctx) => `Price: $${ctx.parsed.y.toFixed(2)}` }
                }
            },
            scales: {
                y: {
                    ticks: { color: '#8b92b0', callback: v => '$' + v.toFixed(2) },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    ticks: { color: '#8b92b0', maxTicksLimit: 10 },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}

function closeModal() {
    document.getElementById('stockModal').classList.remove('show');
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const icon = document.getElementById('themeToggle');
    icon.textContent = document.body.classList.contains('light-theme') ? '☀️' : '🌙';
}

function refreshData() {
    const btn = document.getElementById('refreshBtn');
    btn.classList.add('spinning');
    showLoading();
    
    setTimeout(() => {
        updateData();
        btn.classList.remove('spinning');
        hideLoading();
    }, 1000);
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#stockTableBody tr');
    
    rows.forEach(row => {
        const symbol = row.querySelector('.stock-symbol').textContent.toLowerCase();
        const company = row.querySelector('.stock-company').textContent.toLowerCase();
        row.style.display = symbol.includes(query) || company.includes(query) ? '' : 'none';
    });
}

function handleSort(e) {
    const sortBy = e.target.value;
    const sorted = [...stocks].sort((a, b) => {
        if (sortBy === 'symbol') return a.symbol.localeCompare(b.symbol);
        if (sortBy === 'price') return b.price - a.price;
        if (sortBy === 'change') return b.change - a.change;
        if (sortBy === 'volume') return b.volume - a.volume;
        return 0;
    });
    
    const tbody = document.getElementById('stockTableBody');
    tbody.innerHTML = sorted.map(stock => `
        <tr>
            <td><span class="stock-symbol">${stock.symbol}</span></td>
            <td><span class="stock-company">${stock.name}</span></td>
            <td class="stock-price">$${stock.price.toFixed(2)}</td>
            <td class="stock-change ${stock.change >= 0 ? 'positive' : 'negative'}">
                ${stock.change >= 0 ? '▲' : '▼'} ${Math.abs(stock.change).toFixed(2)}%
            </td>
            <td>${stock.marketCap}</td>
            <td>${(stock.volume / 1000000).toFixed(2)}M</td>
            <td><button class="btn-view" onclick="openStockModal('${stock.symbol}')">View</button></td>
        </tr>
    `).join('');
}

function updateData() {
    stocks.forEach(stock => {
        stock.price += (Math.random() - 0.5) * 2;
        stock.change += (Math.random() - 0.5) * 0.3;
        stock.volume = Math.floor(stock.volume * (0.98 + Math.random() * 0.04));
    });
    
    updateGainersLosers();
    renderStockTable();
    updateCharts();
    updateTimestamp();
}

function updateCharts() {
    if (charts.volume) {
        charts.volume.data.datasets[0].data = stocks.map(s => s.volume / 1000000);
        charts.volume.data.datasets[0].backgroundColor = stocks.map(s => s.change >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)');
        charts.volume.update('none');
    }
    
    if (charts.distribution) {
        charts.distribution.data.datasets[0].data = stocks.map(s => ({ x: s.price, y: s.change }));
        charts.distribution.data.datasets[0].backgroundColor = stocks.map(s => s.change >= 0 ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)');
        charts.distribution.update('none');
    }
}

function updateTimestamp() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const el = document.getElementById('lastUpdate');
    if (el) el.textContent = timeStr;
}

function showLoading() {
    document.getElementById('loadingOverlay').classList.add('show');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('show');
}
