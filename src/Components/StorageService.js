const fs = require('fs');
const path = require('path');
const logger = require('Logger');

class StorageService {
    constructor() {
        this.dataDir = path.join(__dirname, '../../data');
        this.ensureDataDirectory();
    }

    ensureDataDirectory() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    // Lưu thống kê trading
    saveStats(stats) {
        try {
            const statsFile = path.join(this.dataDir, 'trading_stats.json');
            fs.writeFileSync(statsFile, JSON.stringify(stats, null, 2));
            logger.info('Đã lưu thống kê trading');
        } catch (error) {
            logger.error('Lỗi lưu thống kê', error);
        }
    }

    // Load thống kê trading
    loadStats() {
        try {
            const statsFile = path.join(this.dataDir, 'trading_stats.json');
            if (fs.existsSync(statsFile)) {
                const data = fs.readFileSync(statsFile, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            logger.error('Lỗi load thống kê', error);
        }
        return this.getDefaultStats();
    }

    getDefaultStats() {
        return {
            totalTrades: 0,
            profitableTrades: 0,
            totalProfit: 0,
            totalLoss: 0,
            consecutiveWins: 0,
            consecutiveLosses: 0,
            maxConsecutiveWins: 0,
            maxConsecutiveLosses: 0,
            totalVolume: 0,
            bestTrade: 0,
            worstTrade: 0,
            startTime: new Date().toISOString()
        };
    }

    // Lưu vị thế hiện tại
    saveCurrentPosition(position) {
        try {
            const positionFile = path.join(this.dataDir, 'current_position.json');
            if (position) {
                fs.writeFileSync(positionFile, JSON.stringify(position, null, 2));
            } else if (fs.existsSync(positionFile)) {
                fs.unlinkSync(positionFile);
            }
        } catch (error) {
            logger.error('Lỗi lưu vị thế', error);
        }
    }

    // Load vị thế hiện tại
    loadCurrentPosition() {
        try {
            const positionFile = path.join(this.dataDir, 'current_position.json');
            if (fs.existsSync(positionFile)) {
                const data = fs.readFileSync(positionFile, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            logger.error('Lỗi load vị thế', error);
        }
        return null;
    }

    // Lưu số dư ban đầu
    saveInitialBalance(balance) {
        try {
            const balanceFile = path.join(this.dataDir, 'initial_balance.json');
            fs.writeFileSync(balanceFile, JSON.stringify(balance, null, 2));
        } catch (error) {
            logger.error('Lỗi lưu số dư ban đầu', error);
        }
    }

    // Load số dư ban đầu
    loadInitialBalance() {
        try {
            const balanceFile = path.join(this.dataDir, 'initial_balance.json');
            if (fs.existsSync(balanceFile)) {
                const data = fs.readFileSync(balanceFile, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            logger.error('Lỗi load số dư ban đầu', error);
        }
        return null;
    }

    // Lưu lịch sử AI decisions
    saveAIDecision(decision) {
        try {
            const decisionsFile = path.join(this.dataDir, 'ai_decisions.json');
            let decisions = [];
            
            if (fs.existsSync(decisionsFile)) {
                const data = fs.readFileSync(decisionsFile, 'utf8');
                decisions = JSON.parse(data);
            }
            
            decisions.push({
                timestamp: new Date().toISOString(),
                ...decision
            });
            
            // Giữ tối đa 100 decisions gần nhất
            if (decisions.length > 100) {
                decisions = decisions.slice(-100);
            }
            
            fs.writeFileSync(decisionsFile, JSON.stringify(decisions, null, 2));
        } catch (error) {
            logger.error('Lỗi lưu AI decision', error);
        }
    }
}

module.exports = new StorageService();