// Vehicle Detection System Class
class VehicleDetectionSystem {
    constructor(controller) {
        this.controller = controller;
        this.sensors = {
            north: { active: false, count: 0, lastDetected: null },
            south: { active: false, count: 0, lastDetected: null },
            east: { active: false, count: 0, lastDetected: null },
            west: { active: false, count: 0, lastDetected: null }
        };
        
        this.detectionHistory = [];
        this.isActive = true;
        
        this.initSensors();
    }
    
    initSensors() {
        // Simulate sensor detection every 1 second
        setInterval(() => {
            if (this.isActive && this.controller.isRunning) {
                this.detectVehicles();
            }
        }, 1000);
        
        // Add sensor UI elements if not present
        this.createSensorUI();
    }
    
    createSensorUI() {
        // Add sensor indicators to stats panel if they don't exist
        const directions = ['north', 'south', 'east', 'west'];
        
        directions.forEach(dir => {
            const existingSensor = document.getElementById(`sensor-${dir}`);
            if (!existingSensor) {
                const statItem = document.querySelector(`.stat-item.${dir}`);
                if (statItem) {
                    const sensor = document.createElement('span');
                    sensor.id = `sensor-${dir}`;
                    sensor.className = 'sensor';
                    sensor.innerHTML = '●';
                    sensor.style.display = 'none';
                    statItem.appendChild(sensor);
                }
            }
        });
    }
    
    detectVehicles() {
        // Get current vehicle counts from controller
        const counts = this.controller.vehicleCounts;
        
        for (let dir in counts) {
            const count = counts[dir];
            const previousCount = this.sensors[dir].count;
            
            // Update sensor data
            this.sensors[dir].count = count;
            this.sensors[dir].active = count > 0;
            
            if (count > 0) {
                this.sensors[dir].lastDetected = new Date();
            }
            
            // Detect new vehicle (count increased)
            if (count > previousCount) {
                this.onVehicleDetected(dir, 'normal');
            }
            
            // Detect vehicle leaving (count decreased)
            if (count < previousCount) {
                this.onVehicleLeft(dir);
            }
            
            // Update sensor UI
            this.updateSensorDisplay(dir, count);
        }
        
        // Store detection history
        this.storeDetectionData();
        
        // Check for congestion
        this.checkCongestion();
    }
    
    onVehicleDetected(direction, type) {
        // Log detection
        console.log(`Vehicle detected from ${direction}`);
        
        // Flash sensor indicator
        this.flashSensor(direction, '#2ecc71');
        
        // Add to history
        this.detectionHistory.push({
            direction,
            type,
            timestamp: Date.now(),
            action: 'detected'
        });
        
        // Play sound if enabled
        if (window.sounds) {
            window.sounds.playVehicle();
        }
    }
    
    onVehicleLeft(direction) {
        // Log vehicle leaving
        console.log(`Vehicle left from ${direction}`);
        
        // Flash sensor indicator
        this.flashSensor(direction, '#e74c3c');
        
        // Add to history
        this.detectionHistory.push({
            direction,
            timestamp: Date.now(),
            action: 'left'
        });
    }
    
    flashSensor(direction, color) {
        const sensor = document.getElementById(`sensor-${direction}`);
        if (sensor) {
            sensor.style.color = color;
            sensor.style.transform = 'scale(1.5)';
            sensor.style.display = 'inline';
            
            setTimeout(() => {
                sensor.style.color = '';
                sensor.style.transform = '';
                
                // Hide if no vehicles
                if (this.sensors[direction].count === 0) {
                    sensor.style.display = 'none';
                }
            }, 500);
        }
    }
    
    updateSensorDisplay(direction, count) {
        const sensor = document.getElementById(`sensor-${direction}`);
        if (sensor) {
            if (count > 0) {
                sensor.style.display = 'inline';
                sensor.style.color = count > 3 ? '#e74c3c' : '#2ecc71';
                
                // Add count indicator
                sensor.setAttribute('data-count', count);
            } else {
                sensor.style.display = 'none';
            }
        }
        
        // Update flow indicator
        const flowEl = document.getElementById(`${direction}-flow`);
        if (flowEl) {
            if (count > 4) {
                flowEl.textContent = 'Heavy';
                flowEl.style.background = '#e74c3c';
                flowEl.style.color = 'white';
            } else if (count > 2) {
                flowEl.textContent = 'Moderate';
                flowEl.style.background = '#f39c12';
                flowEl.style.color = 'white';
            } else {
                flowEl.textContent = 'Normal';
                flowEl.style.background = '#2ecc71';
                flowEl.style.color = 'white';
            }
        }
    }
    
    checkCongestion() {
        const totalVehicles = Object.values(this.controller.vehicleCounts)
            .reduce((a, b) => a + b, 0);
        
        let congestionLevel = 'LOW';
        let levelClass = 'low';
        
        if (totalVehicles > 12) {
            congestionLevel = 'HIGH';
            levelClass = 'high';
        } else if (totalVehicles > 6) {
            congestionLevel = 'MEDIUM';
            levelClass = 'medium';
        }
        
        // Update UI
        const congestionEl = document.getElementById('congestion-level');
        if (congestionEl) {
            congestionEl.textContent = congestionLevel;
            congestionEl.className = `level ${levelClass}`;
        }
        
        // Update total vehicles display
        const totalEl = document.getElementById('total-vehicles');
        if (totalEl) {
            totalEl.textContent = totalVehicles;
        }
        
        return congestionLevel;
    }
    
    storeDetectionData() {
        // Keep only last 50 records
        if (this.detectionHistory.length > 50) {
            this.detectionHistory = this.detectionHistory.slice(-50);
        }
    }
    
    getAverageWaitTime() {
        // Calculate average wait time based on sensor data
        const activeDirections = Object.values(this.sensors)
            .filter(s => s.active && s.lastDetected);
        
        if (activeDirections.length === 0) return 0;
        
        const now = Date.now();
        const totalWait = activeDirections.reduce((sum, sensor) => {
            const waitTime = (now - sensor.lastDetected) / 1000; // in seconds
            return sum + waitTime;
        }, 0);
        
        return Math.round(totalWait / activeDirections.length);
    }
    
    reset() {
        this.sensors = {
            north: { active: false, count: 0, lastDetected: null },
            south: { active: false, count: 0, lastDetected: null },
            east: { active: false, count: 0, lastDetected: null },
            west: { active: false, count: 0, lastDetected: null }
        };
        
        this.detectionHistory = [];
        
        // Reset sensor displays
        ['north', 'south', 'east', 'west'].forEach(dir => {
            const sensor = document.getElementById(`sensor-${dir}`);
            if (sensor) {
                sensor.style.display = 'none';
            }
        });
    }
}

// Create global instance later (after controller is initialized)
window.detectionSystem = null;