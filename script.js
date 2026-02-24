// Smart Traffic Control System
class TrafficController {
    constructor() {
        // Initial state
        this.isRunning = false;
        this.currentGreen = 'south';
        this.timer = 15;
        this.trafficDensity = 'medium';
        
        // Vehicle counts per direction
        this.vehicleCounts = {
            north: 0,
            south: 0,
            east: 0,
            west: 0
        };
        
        // Emergency vehicle tracking
        this.emergencyVehicle = null;
        
        // Served directions tracking (for fair distribution)
        this.servedDirections = [];
        
        // Timer reference
        this.interval = null;
        
        // Vehicle positions
        this.vehicles = [];
        
        // Initialize
        this.init();
    }
    
    init() {
        this.updateDisplay();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Control buttons
        document.getElementById('startBtn')?.addEventListener('click', () => this.start());
        document.getElementById('stopBtn')?.addEventListener('click', () => this.stop());
        document.getElementById('resetBtn')?.addEventListener('click', () => this.reset());
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.startTimer();
        this.startVehicleGeneration();
        this.updateStatus('Simulation Started');
    }
    
    stop() {
        this.isRunning = false;
        clearInterval(this.interval);
        clearInterval(this.genInterval);
        this.updateStatus('Simulation Stopped');
    }
    
    reset() {
        this.stop();
        this.currentGreen = 'south';
        this.timer = 15;
        this.vehicleCounts = { north: 0, south: 0, east: 0, west: 0 };
        this.emergencyVehicle = null;
        this.servedDirections = [];
        this.clearVehicles();
        this.updateLights();
        this.updateDisplay();
        this.updateStatus('System Reset');
    }
    
    startTimer() {
        this.interval = setInterval(() => {
            this.timer--;
            this.updateTimer();
            
            if (this.timer <= 0) {
                this.changeSignal();
            }
        }, 1000);
    }
    
    startVehicleGeneration() {
        // Generate vehicles based on density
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
    
    generateVehicle() {
        const directions = ['north', 'south', 'east', 'west'];
        const randomDir = directions[Math.floor(Math.random() * directions.length)];
        this.addVehicle(randomDir, 'normal');
    }
    
    addVehicle(direction, type = 'normal') {
        // Increment count
        this.vehicleCounts[direction]++;
        
        // Create visual vehicle
        this.createVehicleElement(direction, type);
        
        // Update display
        this.updateCounts();
        this.checkAndAdjustSignal();
    }
    
    createVehicleElement(direction, type) {
        const container = document.getElementById('vehicles-container');
        const vehicle = document.createElement('div');
        vehicle.className = `vehicle ${type}`;
        
        // Position based on direction
        const positions = {
            north: { bottom: '0', left: '280px' },
            south: { top: '0', left: '280px' },
            east: { left: '0', top: '280px' },
            west: { right: '0', top: '280px' }
        };
        
        Object.assign(vehicle.style, positions[direction]);
        
        // Add emoji based on type
        vehicle.innerHTML = type === 'emergency' ? '🚑' : '🚗';
        
        container.appendChild(vehicle);
        
        // Store vehicle data
        this.vehicles.push({
            element: vehicle,
            direction: direction,
            type: type,
            position: 0
        });
        
        // Start movement
        this.moveVehicle(vehicle, direction, type);
    }
    
    moveVehicle(vehicle, direction, type) {
        const move = () => {
            if (!this.isRunning) return;
            
            const speed = type === 'emergency' ? 5 : 2;
            const maxPos = 550;
            
            // Check if vehicle can move (signal green for destination)
            const destination = this.getDestination(direction);
            const canMove = type === 'emergency' || destination === this.currentGreen;
            
            if (canMove) {
                switch(direction) {
                    case 'north':
                        let bottom = parseInt(vehicle.style.bottom) || 0;
                        bottom += speed;
                        if (bottom < maxPos) {
                            vehicle.style.bottom = bottom + 'px';
                        } else {
                            this.removeVehicle(vehicle, direction, type);
                            return;
                        }
                        break;
                        
                    case 'south':
                        let top = parseInt(vehicle.style.top) || 0;
                        top += speed;
                        if (top < maxPos) {
                            vehicle.style.top = top + 'px';
                        } else {
                            this.removeVehicle(vehicle, direction, type);
                            return;
                        }
                        break;
                        
                    case 'east':
                        let left = parseInt(vehicle.style.left) || 0;
                        left += speed;
                        if (left < maxPos) {
                            vehicle.style.left = left + 'px';
                        } else {
                            this.removeVehicle(vehicle, direction, type);
                            return;
                        }
                        break;
                        
                    case 'west':
                        let right = parseInt(vehicle.style.right) || 0;
                        right += speed;
                        if (right < maxPos) {
                            vehicle.style.right = right + 'px';
                        } else {
                            this.removeVehicle(vehicle, direction, type);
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
    
    removeVehicle(vehicle, direction, type) {
        vehicle.remove();
        this.vehicleCounts[direction]--;
        
        if (type === 'emergency') {
            this.emergencyVehicle = null;
            this.updateStatus('Emergency Vehicle Cleared');
        }
        
        this.updateCounts();
    }
    
    clearVehicles() {
        document.getElementById('vehicles-container').innerHTML = '';
        this.vehicles = [];
    }
    
    changeSignal() {
        // Emergency priority
        if (this.emergencyVehicle) {
            this.currentGreen = this.emergencyVehicle.direction;
            this.timer = 15;
            this.updateLights();
            this.updateDisplay();
            return;
        }
        
        // Reset served list if all directions served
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
        this.timer = 15;
        
        // Mark as served
        if (!this.servedDirections.includes(selectedDir)) {
            this.servedDirections.push(selectedDir);
        }
        
        // Update UI
        this.updateLights();
        this.updateDisplay();
        this.updateStatus(`Green for ${selectedDir.toUpperCase()}`);
    }
    
    checkAndAdjustSignal() {
        // If current direction has no vehicles and others have, consider changing
        if (this.vehicleCounts[this.currentGreen] === 0 && this.timer > 5) {
            // Check if other directions have vehicles
            const othersHaveVehicles = Object.entries(this.vehicleCounts)
                .some(([dir, count]) => dir !== this.currentGreen && count > 0);
            
            if (othersHaveVehicles) {
                // Reduce timer to change soon
                this.timer = Math.min(this.timer, 3);
            }
        }
    }
    
    addEmergencyVehicle(direction) {
        if (this.emergencyVehicle) {
            alert('Emergency vehicle already present!');
            return;
        }
        
        this.emergencyVehicle = { direction: direction };
        this.addVehicle(direction, 'emergency');
        this.updateStatus(`🚨 EMERGENCY from ${direction.toUpperCase()}`);
        
        // Immediate priority
        this.currentGreen = direction;
        this.timer = 15;
        this.updateLights();
    }
    
    updateLights() {
        // Remove active class from all lights
        document.querySelectorAll('.light').forEach(light => {
            light.classList.remove('active');
        });
        
        // Add active class to current green's green light
        const greenLight = document.querySelector(`.traffic-light.${this.currentGreen} .green`);
        if (greenLight) greenLight.classList.add('active');
        
        // Add red to others
        ['north', 'south', 'east', 'west'].forEach(dir => {
            if (dir !== this.currentGreen) {
                const redLight = document.querySelector(`.traffic-light.${dir} .red`);
                if (redLight) redLight.classList.add('active');
            }
        });
        
        // Update signal display
        const signalDisplay = document.getElementById('signal-display');
        if (signalDisplay) {
            signalDisplay.className = `signal ${this.currentGreen}`;
            signalDisplay.innerHTML = `${this.currentGreen.toUpperCase()} 🟢`;
        }
    }
    
    updateCounts() {
        document.getElementById('north-count').textContent = this.vehicleCounts.north;
        document.getElementById('south-count').textContent = this.vehicleCounts.south;
        document.getElementById('east-count').textContent = this.vehicleCounts.east;
        document.getElementById('west-count').textContent = this.vehicleCounts.west;
    }
    
    updateTimer() {
        document.getElementById('timer-display')?.textContent = this.timer + 's';
    }
    
    updateDisplay() {
        this.updateCounts();
        this.updateTimer();
        this.updateLights();
    }
    
    updateStatus(message) {
        const statusEl = document.getElementById('status-message');
        if (statusEl) {
            statusEl.textContent = message;
            statusEl.style.display = 'block';
            setTimeout(() => {
                statusEl.style.display = 'none';
            }, 3000);
        }
    }
    
    changeDensity(value) {
        this.trafficDensity = value;
        this.updateStatus(`Traffic Density: ${value}`);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.trafficControl = new TrafficController();
});

// Global functions for button clicks
function startSimulation() {
    window.trafficControl?.start();
}

function stopSimulation() {
    window.trafficControl?.stop();
}

function resetSimulation() {
    window.trafficControl?.reset();
}-

function changeDensity(value) {
    window.trafficControl?.changeDensity(value);
}

function addEmergencyVehicle(direction) {
    window.trafficControl?.addEmergencyVehicle(direction);
}