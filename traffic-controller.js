// Main Traffic Controller Class
class TrafficController {
    constructor() {
        // System state
        this.isRunning = false;
        this.currentGreen = 'south';
        this.timer = 15;
        this.baseTimer = 15;
        this.trafficDensity = 'medium';
        this.cycleCount = 0;
        
        // Vehicle counts
        this.vehicleCounts = {
            north: 0,
            south: 0,
            east: 0,
            west: 0
        };
        
        // Emergency tracking
        this.emergencyVehicle = null;
        this.emergencyCount = 0;
        
        // Served directions tracking
        this.servedDirections = [];
        
        // Intervals
        this.timerInterval = null;
        this.genInterval = null;
        this.analyticsInterval = null;
        
        // Vehicle elements
        this.vehicles = [];
        
        // Auto emergency mode
        this.autoEmergency = false;
        this.autoEmergencyInterval = null;
        
        // Initialize
        this.init();
    }
    
    init() {
        this.updateDisplay();
        this.setupEventListeners();
        this.updateSensors();
    }
    
    setupEventListeners() {
        // Start button
        const startBtn = document.getElementById('startBtn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.start());
        }
        
        // Stop button
        const stopBtn = document.getElementById('stopBtn');
        if (stopBtn) {
            stopBtn.addEventListener('click', () => this.stop());
        }
        
        // Reset button
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.reset());
        }
        
        // Auto emergency toggle
        const autoEmergency = document.getElementById('autoEmergency');
        if (autoEmergency) {
            autoEmergency.addEventListener('change', (e) => {
                this.toggleAutoEmergency(e.target.checked);
            });
        }
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        
        // Update buttons
        document.getElementById('startBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
        
        // Start timers
        this.startTimer();
        this.startVehicleGeneration();
        this.startAnalytics();
        
        // Start auto emergency if enabled
        if (this.autoEmergency) {
            this.startAutoEmergency();
        }
        
        // Show status
        this.showStatus('✅ Simulation Started', 'success');
        
        // Play sound
        if (window.sounds) {
            window.sounds.playSignal();
        }
    }
    
    stop() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        
        // Update buttons
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        
        // Clear intervals
        clearInterval(this.timerInterval);
        clearInterval(this.genInterval);
        clearInterval(this.analyticsInterval);
        clearInterval(this.autoEmergencyInterval);
        
        // Show status
        this.showStatus('⏹ Simulation Stopped', 'warning');
    }
    
    reset() {
        this.stop();
        
        // Reset state
        this.currentGreen = 'south';
        this.timer = 15;
        this.vehicleCounts = { north: 0, south: 0, east: 0, west: 0 };
        this.emergencyVehicle = null;
        this.servedDirections = [];
        this.vehicles = [];
        
        // Clear vehicles
        document.getElementById('vehicles-container').innerHTML = '';
        
        // Reset sensors
        if (window.detectionSystem) {
            window.detectionSystem.reset();
        }
        
        // Reset analytics
        if (window.analytics) {
            window.analytics.reset();
        }
        
        // Reset priority algo
        if (window.priorityAlgo) {
            window.priorityAlgo.reset();
        }
        
        // Update displays
        this.updateLights();
        this.updateCounts();
        this.updateTimer();
        
        // Show status
        this.showStatus('🔄 System Reset', 'info');
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer--;
            this.updateTimer();
            
            if (this.timer <= 0) {
                this.changeSignal();
            }
        }, 1000);
    }
    
    startVehicleGeneration() {
        const speeds = {
            low: 3000,
            medium: 2000,
            high: 1000
        };
        
        this.genInterval = setInterval(() => {
            if (this.isRunning) {
                this.generateVehicle();
            }
        }, speeds[this.trafficDensity]);
    }
    
    startAnalytics() {
        this.analyticsInterval = setInterval(() => {
            if (this.isRunning && window.analytics) {
                window.analytics.addDataPoint(this.vehicleCounts);
            }
        }, 5000);
    }
    
    startAutoEmergency() {
        this.autoEmergencyInterval = setInterval(() => {
            if (this.isRunning && !this.emergencyVehicle) {
                const directions = ['north', 'south', 'east', 'west'];
                const randomDir = directions[Math.floor(Math.random() * directions.length)];
                this.addEmergencyVehicle(randomDir, true);
            }
        }, 20000); // Every 20 seconds
    }
    
    generateVehicle() {
        const directions = ['north', 'south', 'east', 'west'];
        
        // Weighted random based on current counts (more traffic in busy directions)
        let weights = directions.map(dir => {
            const count = this.vehicleCounts[dir];
            return count > 5 ? 0.5 : 1; // Reduce probability for very busy roads
        });
        
        // Normalize weights
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        weights = weights.map(w => w / totalWeight);
        
        // Select direction based on weights
        let random = Math.random();
        let cumulative = 0;
        let selectedDir = directions[0];
        
        for (let i = 0; i < directions.length; i++) {
            cumulative += weights[i];
            if (random <= cumulative) {
                selectedDir = directions[i];
                break;
            }
        }
        
        this.addVehicle(selectedDir, 'normal');
    }
    
    addVehicle(direction, type) {
        // Increment count
        this.vehicleCounts[direction]++;
        
        // Create visual vehicle
        this.createVehicleElement(direction, type);
        
        // Update displays
        this.updateCounts();
        
        // Notify detection system
        if (window.detectionSystem && type === 'normal') {
            window.detectionSystem.onVehicleDetected(direction, type);
        }
        
        // Check if we should extend green time
        if (direction === this.currentGreen && this.vehicleCounts[direction] > 3) {
            this.extendGreenTime();
        }
    }
    
    createVehicleElement(direction, type) {
        const container = document.getElementById('vehicles-container');
        if (!container) return;
        
        const vehicle = document.createElement('div');
        vehicle.className = `vehicle ${type}`;
        
        // Position based on direction
        const positions = {
            north: { bottom: '10px', left: '325px' },
            south: { top: '10px', left: '325px' },
            east: { left: '10px', top: '325px' },
            west: { right: '10px', top: '325px' }
        };
        
        Object.assign(vehicle.style, positions[direction]);
        
        // Add rotation for appropriate direction
        if (direction === 'south') {
            vehicle.style.transform = 'rotate(180deg)';
        } else if (direction === 'east') {
            vehicle.style.transform = 'rotate(90deg)';
        } else if (direction === 'west') {
            vehicle.style.transform = 'rotate(270deg)';
        }
        
        // Store vehicle data
        const vehicleData = {
            element: vehicle,
            direction: direction,
            type: type,
            position: 0,
            id: Date.now() + Math.random()
        };
        
        this.vehicles.push(vehicleData);
        container.appendChild(vehicle);
        
        // Start movement
        this.moveVehicle(vehicleData);
    }
    
    moveVehicle(vehicleData) {
        const move = () => {
            if (!this.isRunning || !vehicleData.element.parentNode) return;
            
            const speed = vehicleData.type === 'emergency' ? 5 : 2;
            const maxPos = 650;
            
            // Check if vehicle can move (signal green for destination)
            const destination = this.getDestination(vehicleData.direction);
            const canMove = vehicleData.type === 'emergency' || destination === this.currentGreen;
            
            if (canMove) {
                const element = vehicleData.element;
                let currentPos;
                
                switch(vehicleData.direction) {
                    case 'north':
                        currentPos = parseInt(element.style.bottom) || 10;
                        if (currentPos < maxPos) {
                            element.style.bottom = (currentPos + speed) + 'px';
                        } else {
                            this.removeVehicle(vehicleData);
                            return;
                        }
                        break;
                        
                    case 'south':
                        currentPos = parseInt(element.style.top) || 10;
                        if (currentPos < maxPos) {
                            element.style.top = (currentPos + speed) + 'px';
                        } else {
                            this.removeVehicle(vehicleData);
                            return;
                        }
                        break;
                        
                    case 'east':
                        currentPos = parseInt(element.style.left) || 10;
                        if (currentPos < maxPos) {
                            element.style.left = (currentPos + speed) + 'px';
                        } else {
                            this.removeVehicle(vehicleData);
                            return;
                        }
                        break;
                        
                    case 'west':
                        currentPos = parseInt(element.style.right) || 10;
                        if (currentPos < maxPos) {
                            element.style.right = (currentPos + speed) + 'px';
                        } else {
                            this.removeVehicle(vehicleData);
                            return;
                        }
                        break;
                }
            }
            
            requestAnimationFrame(move);
        };
        
        move();
    }
    
    getDestination(direction) {
        const map = {
            'north': 'south',
            'south': 'north',
            'east': 'west',
            'west': 'east'
        };
        return map[direction];
    }
    
    removeVehicle(vehicleData) {
        // Remove from DOM
        if (vehicleData.element.parentNode) {
            vehicleData.element.remove();
        }
        
        // Decrement count
        this.vehicleCounts[vehicleData.direction] = Math.max(0, this.vehicleCounts[vehicleData.direction] - 1);
        
        // Handle emergency vehicle
        if (vehicleData.type === 'emergency' && this.emergencyVehicle) {
            this.emergencyVehicle = null;
            this.emergencyCount++;
            
            // Update emergency count display
            const emergencyCount = document.getElementById('emergency-count');
            if (emergencyCount) {
                emergencyCount.textContent = this.emergencyCount;
            }
            
            // Show status
            this.showStatus('✅ Emergency Vehicle Cleared', 'success');
            
            // Play sound
            if (window.sounds) {
                window.sounds.playSignal();
            }
        }
        
        // Remove from array
        const index = this.vehicles.findIndex(v => v.id === vehicleData.id);
        if (index !== -1) {
            this.vehicles.splice(index, 1);
        }
        
        // Update displays
        this.updateCounts();
        
        // Notify detection system
        if (window.detectionSystem) {
            window.detectionSystem.onVehicleLeft(vehicleData.direction);
        }
    }
    
    changeSignal() {
        // Increment cycle count
        this.cycleCount++;
        document.getElementById('cycle-count').textContent = this.cycleCount;
        
        // Emergency override
        if (this.emergencyVehicle) {
            this.currentGreen = this.emergencyVehicle.direction;
            this.timer = this.baseTimer;
            
            this.updateLights();
            this.showStatus(`🚨 EMERGENCY: ${this.currentGreen.toUpperCase()}`, 'emergency');
            
            // Play emergency sound
            if (window.sounds) {
                window.sounds.playEmergency();
            }
            
            return;
        }
        
        // Update waiting times in priority algorithm
        if (window.priorityAlgo) {
            window.priorityAlgo.updateWaitingTimes(this.currentGreen);
            
            // Get next green based on priority algorithm
            const nextGreen = window.priorityAlgo.getNextGreen(
                this.currentGreen,
                this.vehicleCounts,
                null
            );
            
            this.currentGreen = nextGreen;
        } else {
            // Fallback to simple logic
            this.simpleSignalChange();
        }
        
        // Calculate optimal green time
        const vehicleCount = this.vehicleCounts[this.currentGreen];
        this.timer = window.priorityAlgo ? 
            window.priorityAlgo.getOptimalGreenTime(vehicleCount) : 
            this.baseTimer;
        
        // Record green time
        if (window.analytics) {
            window.analytics.recordGreenTime(this.currentGreen, this.timer);
        }
        
        // Update UI
        this.updateLights();
        this.showStatus(`🟢 Green for ${this.currentGreen.toUpperCase()} (${this.timer}s)`, 'info');
        
        // Play signal sound
        if (window.sounds) {
            window.sounds.playSignal();
        }
    }
    
    simpleSignalChange() {
        // Reset served list if all served
        if (this.servedDirections.length >= 4) {
            this.servedDirections = [];
        }
        
        // Get unserved directions
        const allDirs = ['north', 'south', 'east', 'west'];
        const unserved = allDirs.filter(d => !this.servedDirections.includes(d));
        
        // Find direction with most vehicles among unserved
        let maxCount = -1;
        let selectedDir = unserved[0] || 'south';
        
        unserved.forEach(dir => {
            if (this.vehicleCounts[dir] > maxCount) {
                maxCount = this.vehicleCounts[dir];
                selectedDir = dir;
            }
        });
        
        // Set new signal
        this.currentGreen = selectedDir;
        
        // Mark as served
        if (!this.servedDirections.includes(selectedDir)) {
            this.servedDirections.push(selectedDir);
        }
    }
    
    extendGreenTime() {
        // Extend green time if heavy traffic
        if (this.timer < 10) {
            this.timer += 5;
            this.showStatus(`⏱️ Green extended for ${this.currentGreen.toUpperCase()}`, 'info');
        }
    }
    
    addEmergencyVehicle(direction, isAuto = false) {
        if (this.emergencyVehicle) {
            this.showStatus('⚠️ Emergency vehicle already present', 'warning');
            return;
        }
        
        this.emergencyVehicle = { direction: direction };
        this.addVehicle(direction, 'emergency');
        
        // Increment emergency count
        this.emergencyCount++;
        document.getElementById('emergency-count').textContent = this.emergencyCount;
        
        if (window.analytics) {
            window.analytics.incrementEmergency();
        }
        
        // Show emergency status
        const emergencyStatus = document.getElementById('emergency-status');
        if (emergencyStatus) {
            emergencyStatus.className = 'emergency-status active';
            emergencyStatus.innerHTML = `🚨 EMERGENCY from ${direction.toUpperCase()}`;
        }
        
        // Show status
        this.showStatus(`🚨 EMERGENCY from ${direction.toUpperCase()}`, 'emergency');
        
        // Play emergency sound
        if (window.sounds) {
            window.sounds.playEmergency();
        }
        
        // Immediate priority
        this.currentGreen = direction;
        this.timer = this.baseTimer;
        this.updateLights();
    }
    
    toggleAutoEmergency(enabled) {
        this.autoEmergency = enabled;
        
        if (enabled && this.isRunning) {
            this.startAutoEmergency();
            this.showStatus('🤖 Auto Emergency Mode ON', 'info');
        } else {
            clearInterval(this.autoEmergencyInterval);
            this.showStatus('🤖 Auto Emergency Mode OFF', 'info');
        }
    }
    
    updateLights() {
        // Remove active class from all lights
        document.querySelectorAll('.light').forEach(light => {
            light.classList.remove('active');
        });
        
        // Add active class to current green's green light
        const greenLight = document.querySelector(`.traffic-light.${this.currentGreen} .green`);
        if (greenLight) {
            greenLight.classList.add('active');
        }
        
        // Add red to others
        ['north', 'south', 'east', 'west'].forEach(dir => {
            if (dir !== this.currentGreen) {
                const redLight = document.querySelector(`.traffic-light.${dir} .red`);
                if (redLight) {
                    redLight.classList.add('active');
                }
            }
        });
        
        // Update signal display
        const signalDisplay = document.getElementById('signal-display');
        if (signalDisplay) {
            signalDisplay.className = `signal ${this.currentGreen}`;
            signalDisplay.innerHTML = `<span class="signal-light"></span> ${this.currentGreen.toUpperCase()} 🟢`;
        }
    }
    
    updateCounts() {
        document.getElementById('north-count').textContent = this.vehicleCounts.north;
        document.getElementById('south-count').textContent = this.vehicleCounts.south;
        document.getElementById('east-count').textContent = this.vehicleCounts.east;
        document.getElementById('west-count').textContent = this.vehicleCounts.west;
    }
    
    updateTimer() {
        const timerDisplay = document.getElementById('timer-display');
        if (timerDisplay) {
            timerDisplay.textContent = this.timer + 's';
        }
    }
    
    updateDisplay() {
        this.updateCounts();
        this.updateTimer();
        this.updateLights();
    }
    
    updateSensors() {
        // Update sensor indicators every second
        setInterval(() => {
            if (!this.isRunning) return;
            
            ['north', 'south', 'east', 'west'].forEach(dir => {
                const sensor = document.getElementById(`sensor-${dir}`);
                if (sensor && this.vehicleCounts[dir] > 0) {
                    sensor.style.display = 'inline';
                } else if (sensor) {
                    sensor.style.display = 'none';
                }
            });
        }, 1000);
    }
    
    showStatus(message, type = 'info') {
        const statusEl = document.getElementById('status-message');
        if (statusEl) {
            statusEl.textContent = message;
            statusEl.className = `status-message show ${type}`;
            
            // Set color based on type
            if (type === 'emergency') {
                statusEl.style.background = '#e74c3c';
            } else if (type === 'success') {
                statusEl.style.background = '#2ecc71';
            } else if (type === 'warning') {
                statusEl.style.background = '#f39c12';
            } else {
                statusEl.style.background = '#2c3e50';
            }
            
            setTimeout(() => {
                statusEl.classList.remove('show');
            }, 3000);
        }
    }
    
    changeDensity(value) {
        this.trafficDensity = value;
        this.showStatus(`Traffic Density: ${value}`, 'info');
    }
}

// Create global instance
window.controller = new TrafficController();