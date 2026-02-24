// Smart Priority Algorithm Class
class PriorityAlgorithm {
    constructor() {
        this.weights = {
            vehicleCount: 0.4,    // 40% weight
            waitingTime: 0.3,      // 30% weight
            emergency: 0.3         // 30% weight
        };
        
        this.waitingTimes = {
            north: 0,
            south: 0,
            east: 0,
            west: 0
        };
        
        this.history = [];
        this.emergencyServed = 0;
    }
    
    calculatePriority(direction, vehicleCount, hasEmergency, waitingTime) {
        let score = 0;
        
        // Factor 1: Vehicle Count (normalized to 0-1)
        const vehicleScore = Math.min(vehicleCount / 10, 1) * this.weights.vehicleCount;
        
        // Factor 2: Waiting Time (normalized to 0-1)
        const waitScore = Math.min(waitingTime / 60, 1) * this.weights.waitingTime;
        
        // Factor 3: Emergency (binary 0 or 1)
        const emergencyScore = hasEmergency ? this.weights.emergency : 0;
        
        // Calculate total score
        score = vehicleScore + waitScore + emergencyScore;
        
        // Store for analytics
        this.history.push({
            direction,
            timestamp: Date.now(),
            score,
            components: { vehicleScore, waitScore, emergencyScore }
        });
        
        // Keep only last 100 records
        if (this.history.length > 100) {
            this.history.shift();
        }
        
        return score;
    }
    
    getNextGreen(currentGreen, vehicleCounts, emergencyDir) {
        const scores = {};
        
        // Calculate scores for all directions
        for (let dir in vehicleCounts) {
            const hasEmergency = emergencyDir === dir;
            const waitingTime = this.waitingTimes[dir];
            
            scores[dir] = this.calculatePriority(
                dir,
                vehicleCounts[dir],
                hasEmergency,
                waitingTime
            );
        }
        
        // Emergency override
        if (emergencyDir) {
            this.emergencyServed++;
            return emergencyDir;
        }
        
        // Find direction with highest score (excluding current if others have higher)
        let maxScore = -1;
        let nextGreen = currentGreen;
        
        for (let dir in scores) {
            // If this direction has significantly higher score, switch to it
            if (scores[dir] > maxScore + 0.1) {
                maxScore = scores[dir];
                nextGreen = dir;
            }
        }
        
        // If score difference is small, maintain current to avoid frequent switching
        if (scores[currentGreen] >= maxScore - 0.1) {
            nextGreen = currentGreen;
        }
        
        return nextGreen;
    }
    
    updateWaitingTimes(currentGreen) {
        // Increment waiting time for all directions except current green
        for (let dir in this.waitingTimes) {
            if (dir !== currentGreen) {
                this.waitingTimes[dir] += 1;
            } else {
                this.waitingTimes[dir] = 0; // Reset waiting time when served
            }
        }
    }
    
    getAverageScore() {
        if (this.history.length === 0) return 0;
        
        const sum = this.history.reduce((acc, record) => acc + record.score, 0);
        return (sum / this.history.length).toFixed(2);
    }
    
    getOptimalGreenTime(vehicleCount) {
        // Calculate optimal green time based on vehicle count
        // Base time: 15 seconds
        // Each vehicle adds 2 seconds, max 30 seconds
        const baseTime = 15;
        const extraTime = Math.min(vehicleCount * 2, 15);
        return baseTime + extraTime;
    }
    
    reset() {
        this.waitingTimes = {
            north: 0,
            south: 0,
            east: 0,
            west: 0
        };
        this.history = [];
    }
}

// Create global instance
window.priorityAlgo = new PriorityAlgorithm();