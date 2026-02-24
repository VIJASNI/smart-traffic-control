class PriorityAlgorithm {
    constructor() {
        this.weights = {
            vehicleCount: 0.4,
            waitingTime: 0.3,
            emergency: 0.3
        };
        
        this.waitingTimes = {
            north: 0,
            south: 0,
            east: 0,
            west: 0
        };
    }
    
    calculatePriority(direction, vehicleCount, hasEmergency) {
        let score = 0;
        
        // Factor 1: Vehicle count (more vehicles = higher score)
        const vehicleScore = Math.min(vehicleCount / 10, 1) * this.weights.vehicleCount;
        
        // Factor 2: Waiting time (longer wait = higher score)
        const waitScore = Math.min(this.waitingTimes[direction] / 60, 1) * this.weights.waitingTime;
        
        // Factor 3: Emergency (highest priority)
        const emergencyScore = hasEmergency ? this.weights.emergency : 0;
        
        score = vehicleScore + waitScore + emergencyScore;
        
        return score;
    }
    
    getNextGreen(currentGreen, vehicleCounts, emergencyDir) {
        const scores = {};
        
        for (let dir in vehicleCounts) {
            const hasEmergency = emergencyDir === dir;
            scores[dir] = this.calculatePriority(
                dir, 
                vehicleCounts[dir], 
                hasEmergency
            );
        }
        
        // Find direction with highest score
        let maxScore = -1;
        let nextGreen = currentGreen;
        
        for (let dir in scores) {
            if (scores[dir] > maxScore && dir !== currentGreen) {
                maxScore = scores[dir];
                nextGreen = dir;
            }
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
}