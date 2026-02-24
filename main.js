// Main Integration File
class SmartTrafficSystem {
    constructor() {
        console.log('🚦 Initializing Smart Traffic System...');
        
        // Initialize all components
        this.controller = window.controller;
        this.sounds = window.sounds;
        
        // Initialize detection system
        window.detectionSystem = new VehicleDetectionSystem(this.controller);
        
        // Initialize analytics if not already done
        if (!window.analytics) {
            window.analytics = new TrafficAnalytics();
        }
        
        // Initialize priority algorithm if not already done
        if (!window.priorityAlgo) {
            window.priorityAlgo = new PriorityAlgorithm();
        }
        
        // Setup additional event listeners
        this.setupEventListeners();
        
        // Update system status
        this.updateSystemStatus('System Ready');
        
        console.log('✅ Smart Traffic System Initialized');
    }
    
    setupEventListeners() {
        // Algorithm mode toggle
        const algoMode = document.getElementById('algoMode');
        if (algoMode) {
            algoMode.addEventListener('change', (e) => {
                this.toggleAlgorithmMode(e.target.checked);
            });
        }
        
        // Window resize handler
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        // Keyboard shortcuts
        window.addEventListener('keydown', (e) => {
            // Spacebar to start/stop
            if (e.code === 'Space' && !e.target.matches('input, select, textarea')) {
                e.preventDefault();
                if (this.controller.isRunning) {
                    this.controller.stop();
                } else {
                    this.controller.start();
                }
            }
            
            // 'R' key to reset
            if (e.code === 'KeyR' && !e.target.matches('input, select, textarea')) {
                e.preventDefault();
                this.controller.reset();
            }
            
            // 'E' key for emergency (with number keys 1-4 for direction)
            if (e.code === 'KeyE' && !e.target.matches('input, select, textarea')) {
                e.preventDefault();
                this.showEmergencyDirectionSelector();
            }
            
            // Number keys for emergency direction (1-4)
            if (e.code.startsWith('Digit') && e.shiftKey) {
                const num = parseInt(e.code.replace('Digit', ''));
                const directions = ['north', 'south', 'east', 'west'];
                if (num >= 1 && num <= 4) {
                    this.controller.addEmergencyVehicle(directions[num - 1]);
                }
            }
        });
        
        // Sound toggle
        const soundToggle = document.createElement('div');
        soundToggle.className = 'sound-toggle';
        soundToggle.innerHTML = '<i class="fas fa-volume-up"></i>';
        soundToggle.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: rgba(0,0,0,0.7);
            color: white;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 1000;
            transition: all 0.3s;
        `;
        
        soundToggle.addEventListener('click', () => {
            const enabled = this.sounds.toggle();
            soundToggle.innerHTML = enabled ? 
                '<i class="fas fa-volume-up"></i>' : 
                '<i class="fas fa-volume-mute"></i>';
        });
        
        document.body.appendChild(soundToggle);
    }
    
    showEmergencyDirectionSelector() {
        // Create direction selector popup
        const selector = document.createElement('div');
        selector.className = 'direction-selector';
        selector.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 30px;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            z-index: 10000;
            text-align: center;
        `;
        
        selector.innerHTML = `
            <h3 style="margin-bottom: 20px; color: #e74c3c;">
                <i class="fas fa-ambulance"></i> Select Emergency Direction
            </h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                <button onclick="addEmergencyVehicle('north')" 
                    style="background: #3498db; color: white; padding: 15px; border: none; border-radius: 10px; cursor: pointer;">
                    <i class="fas fa-arrow-up"></i> North
                </button>
                <button onclick="addEmergencyVehicle('south')" 
                    style="background: #2ecc71; color: white; padding: 15px; border: none; border-radius: 10px; cursor: pointer;">
                    <i class="fas fa-arrow-down"></i> South
                </button>
                <button onclick="addEmergencyVehicle('east')" 
                    style="background: #f39c12; color: white; padding: 15px; border: none; border-radius: 10px; cursor: pointer;">
                    <i class="fas fa-arrow-right"></i> East
                </button>
                <button onclick="addEmergencyVehicle('west')" 
                    style="background: #e74c3c; color: white; padding: 15px; border: none; border-radius: 10px; cursor: pointer;">
                    <i class="fas fa-arrow-left"></i> West
                </button>
            </div>
            <button onclick="this.parentElement.remove()" 
                style="margin-top: 20px; padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 5px; cursor: pointer;">
                Cancel
            </button>
        `;
        
        document.body.appendChild(selector);
        
        // Remove after 10 seconds
        setTimeout(() => {
            if (selector.parentNode) {
                selector.remove();
            }
        }, 10000);
    }
    
    toggleAlgorithmMode(enabled) {
        if (enabled) {
            // Use smart priority algorithm
            this.controller.simpleSignalChange = null; // Use priority algo
            this.updateSystemStatus('Smart Priority Mode ON');
        } else {
            // Use simple algorithm
            this.controller.simpleSignalChange = this.controller.simpleSignalChange || function() {
                // Fallback to simple logic
                const directions = ['north', 'south', 'east', 'west'];
                const currentIndex = directions.indexOf(this.currentGreen);
                this.currentGreen = directions[(currentIndex + 1) % directions.length];
            };
            this.updateSystemStatus('Simple Mode ON');
        }
    }
    
    handleResize() {
        // Adjust layout on resize
        const intersection = document.querySelector('.intersection');
        if (intersection) {
            const width = Math.min(700, window.innerWidth - 100);
            intersection.style.width = width + 'px';
            intersection.style.height = width + 'px';
        }
    }
    
    updateSystemStatus(message) {
        const statusBadge = document.querySelector('.status-badge');
        if (statusBadge) {
            statusBadge.textContent = message;
            
            // Add animation
            statusBadge.style.animation = 'pulse 0.5s';
            setTimeout(() => {
                statusBadge.style.animation = '';
            }, 500);
        }
    }
    
    generateReport() {
        if (window.analytics) {
            const report = window.analytics.generateReport();
            console.log('📊 System Report:', report);
            
            // Display report in console
            console.log('=== Traffic System Report ===');
            console.log(`Total Emergencies: ${report.stats.emergencyCount}`);
            console.log(`Cycles Completed: ${report.stats.cycleCount}`);
            console.log('Average Green Times:');
            console.log(`  North: ${report.averageGreenTimes.north}s`);
            console.log(`  South: ${report.averageGreenTimes.south}s`);
            console.log(`  East: ${report.averageGreenTimes.east}s`);
            console.log(`  West: ${report.averageGreenTimes.west}s`);
            
            return report;
        }
        return null;
    }
}

// Global functions for button clicks
function startSimulation() {
    window.controller?.start();
}

function stopSimulation() {
    window.controller?.stop();
}

function resetSimulation() {
    window.controller?.reset();
}

function changeDensity(value) {
    window.controller?.changeDensity(value);
}

function addEmergencyVehicle(direction) {
    window.controller?.addEmergencyVehicle(direction);
    
    // Remove direction selector if open
    const selector = document.querySelector('.direction-selector');
    if (selector) {
        selector.remove();
    }
}

function toggleAutoEmergency(enabled) {
    window.controller?.toggleAutoEmergency(enabled);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.system = new SmartTrafficSystem();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
    }
    
    .status-message.show {
        animation: slideIn 0.3s;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .direction-selector button:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
    
    .sound-toggle:hover {
        transform: scale(1.1);
        background: rgba(0,0,0,0.9);
    }
`;
document.head.appendChild(style);