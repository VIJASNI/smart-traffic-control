// Traffic Analytics Class
class TrafficAnalytics {
    constructor() {
        this.data = {
            north: [],
            south: [],
            east: [],
            west: [],
            timestamps: []
        };
        
        this.stats = {
            totalVehicles: 0,
            avgWaitTime: 0,
            emergencyCount: 0,
            cycleCount: 0,
            greenTimeDistribution: {}
        };
        
        this.chart = null;
        this.initChart();
    }
    
    initChart() {
        const ctx = document.getElementById('trafficChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'North',
                        data: [],
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'South',
                        data: [],
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'East',
                        data: [],
                        borderColor: '#f39c12',
                        backgroundColor: 'rgba(243, 156, 18, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'West',
                        data: [],
                        borderColor: '#e74c3c',
                        backgroundColor: 'rgba(231, 76, 60, 0.1)',
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 500
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Number of Vehicles'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                }
            }
        });
    }
    
    addDataPoint(counts) {
        const time = new Date().toLocaleTimeString();
        
        // Add new data
        this.data.timestamps.push(time);
        this.data.north.push(counts.north);
        this.data.south.push(counts.south);
        this.data.east.push(counts.east);
        this.data.west.push(counts.west);
        
        // Keep only last 15 points for better visualization
        if (this.data.timestamps.length > 15) {
            this.data.timestamps.shift();
            this.data.north.shift();
            this.data.south.shift();
            this.data.east.shift();
            this.data.west.shift();
        }
        
        // Update stats
        this.updateStats(counts);
        
        // Update chart
        this.updateChart();
    }
    
    updateChart() {
        if (this.chart) {
            this.chart.data.labels = this.data.timestamps;
            this.chart.data.datasets[0].data = this.data.north;
            this.chart.data.datasets[1].data = this.data.south;
            this.chart.data.datasets[2].data = this.data.east;
            this.chart.data.datasets[3].data = this.data.west;
            this.chart.update();
        }
    }
    
    updateStats(counts) {
        // Total vehicles
        this.stats.totalVehicles = Object.values(counts).reduce((a, b) => a + b, 0);
        
        // Update UI
        const totalEl = document.getElementById('total-vehicles');
        if (totalEl) {
            totalEl.textContent = this.stats.totalVehicles;
        }
        
        // Average wait time (simulated)
        const waitEl = document.getElementById('avg-wait');
        if (waitEl) {
            const waitTime = Math.floor(Math.random() * 10) + 5; // Simulated wait time
            waitEl.textContent = waitTime + 's';
        }
    }
    
    incrementEmergency() {
        this.stats.emergencyCount++;
        
        const emergencyEl = document.getElementById('emergency-count');
        if (emergencyEl) {
            emergencyEl.textContent = this.stats.emergencyCount;
        }
    }
    
    incrementCycle() {
        this.stats.cycleCount++;
        
        const cycleEl = document.getElementById('cycle-count');
        if (cycleEl) {
            cycleEl.textContent = this.stats.cycleCount;
        }
    }
    
    recordGreenTime(direction, duration) {
        if (!this.stats.greenTimeDistribution[direction]) {
            this.stats.greenTimeDistribution[direction] = [];
        }
        
        this.stats.greenTimeDistribution[direction].push(duration);
        
        // Keep only last 10 records
        if (this.stats.greenTimeDistribution[direction].length > 10) {
            this.stats.greenTimeDistribution[direction].shift();
        }
    }
    
    getAverageGreenTime(direction) {
        const times = this.stats.greenTimeDistribution[direction];
        if (!times || times.length === 0) return 15;
        
        const sum = times.reduce((a, b) => a + b, 0);
        return Math.round(sum / times.length);
    }
    
    generateReport() {
        return {
            timestamp: new Date().toISOString(),
            stats: this.stats,
            data: this.data,
            averageGreenTimes: {
                north: this.getAverageGreenTime('north'),
                south: this.getAverageGreenTime('south'),
                east: this.getAverageGreenTime('east'),
                west: this.getAverageGreenTime('west')
            }
        };
    }
    
    reset() {
        this.data = {
            north: [],
            south: [],
            east: [],
            west: [],
            timestamps: []
        };
        
        this.stats = {
            totalVehicles: 0,
            avgWaitTime: 0,
            emergencyCount: 0,
            cycleCount: 0,
            greenTimeDistribution: {}
        };
        
        this.updateChart();
    }
}

// Create global instance
window.analytics = new TrafficAnalytics();