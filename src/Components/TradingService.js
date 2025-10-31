const config = require('BotConfig');
const logger = require('Logger');
const storageService = require('StorageService');

class TradingService {
    constructor() {
        this.stats = storageService.loadStats();
        this.currentPosition = storageService.loadCurrentPosition();
        this.initialBalance = storageService.loadInitialBalance();
    }

    // 🎯 THỰC THI LỆNH MUA
    async executeBuy(apiService, balance, marketData, decision) {
        const currentPrice = marketData[marketData.length - 1].close;
        
        const positionSize = this.calculatePositionSize(balance, currentPrice, decision.riskLevel);
        
        if (positionSize.usdtAmount < 10) {
            logger.warning('Khối lượng mua quá nhỏ');
            return false;
        }

        this.currentPosition = {
            type: "BUY",
            entryPrice: currentPrice,
            btcAmount: positionSize.btcAmount,
            usdtAmount: positionSize.usdtAmount,
            timestamp: new Date(),
            decision: decision,
            stopLoss: currentPrice * (1 - config.TRADING.STOP_LOSS),
            takeProfit: currentPrice * (1 + config.TRADING.TAKE_PROFIT)
        };

        // Lưu vào storage
        storageService.saveCurrentPosition(this.currentPosition);

        const logEntry = {
            lệnh: `LỆNH ${this.stats.totalTrades + 1} - MUA [ALGO]`,
            số_dư_trước: `${balance.USDT.toFixed(2)} USDT, ${balance.BTC.toFixed(6)} BTC`,
            giá_mua: currentPrice.toFixed(2),
            số_lượng_BTC: positionSize.btcAmount.toFixed(6),
            số_tiền_USDT_đã_dùng: positionSize.usdtAmount.toFixed(2),
            confidence: `${decision.confidence}/10`,
            risk_level: `${decision.riskLevel}/10`,
            lý_do: decision.reason,
            phân_tích: decision.analysis,
            thời_gian: new Date().toLocaleString()
        };

        logger.tradeLog(logEntry);
        logger.success(`ĐÃ MUA: ${positionSize.btcAmount.toFixed(6)} BTC @ ${currentPrice.toFixed(2)}`);

        return true;
    }

    // 🎯 THỰC THI LỆNH BÁN
    async executeSell(apiService, balance, marketData, decision) {
        if (!this.currentPosition) {
            logger.warning('Không có vị thế để bán');
            return false;
        }

        const currentPrice = marketData[marketData.length - 1].close;
        const profitLoss = (currentPrice - this.currentPosition.entryPrice) * this.currentPosition.btcAmount;
        const profitLossPercent = ((currentPrice - this.currentPosition.entryPrice) / this.currentPosition.entryPrice) * 100;

        // CẬP NHẬT THỐNG KÊ
        this.updateStats(profitLoss, this.currentPosition.usdtAmount);

        const logEntry = {
            lệnh: `LỆNH ${this.stats.totalTrades} - BÁN [ALGO]`,
            số_dư_trước: `${balance.USDT.toFixed(2)} USDT, ${balance.BTC.toFixed(6)} BTC`,
            giá_bán: currentPrice.toFixed(2),
            giá_mua_gốc: this.currentPosition.entryPrice.toFixed(2),
            số_lượng_BTC: this.currentPosition.btcAmount.toFixed(6),
            profit_loss: `${profitLoss.toFixed(2)} USDT`,
            profit_loss_percent: `${profitLossPercent.toFixed(2)}%`,
            trạng_thái: profitLoss >= 0 ? "LỜI 🎯" : "LỖ 💸",
            confidence: `${decision.confidence}/10`,
            lý_do: decision.reason,
            thời_gian: new Date().toLocaleString()
        };

        logger.tradeLog(logEntry);
        
        if (profitLoss >= 0) {
            logger.success(`🎉 CHỐT LỜI: +${profitLoss.toFixed(2)} USDT`);
        } else {
            logger.error(`💸 CẮT LỖ: ${profitLoss.toFixed(2)} USDT`);
        }

        // HIỂN THỊ THỐNG KÊ
        this.printTradeStats();

        // XÓA VỊ THẾ
        this.currentPosition = null;
        storageService.saveCurrentPosition(null);

        return true;
    }

    // 📊 CẬP NHẬT THỐNG KÊ
    updateStats(profitLoss, volume) {
        this.stats.totalTrades++;
        this.stats.totalVolume += volume;

        if (profitLoss > 0) {
            this.stats.profitableTrades++;
            this.stats.totalProfit += profitLoss;
            this.stats.consecutiveWins++;
            this.stats.consecutiveLosses = 0;
            
            if (profitLoss > this.stats.bestTrade) {
                this.stats.bestTrade = profitLoss;
            }
            
            if (this.stats.consecutiveWins > this.stats.maxConsecutiveWins) {
                this.stats.maxConsecutiveWins = this.stats.consecutiveWins;
            }
        } else {
            this.stats.totalLoss += Math.abs(profitLoss);
            this.stats.consecutiveLosses++;
            this.stats.consecutiveWins = 0;
            
            if (profitLoss < this.stats.worstTrade) {
                this.stats.worstTrade = profitLoss;
            }
            
            if (this.stats.consecutiveLosses > this.stats.maxConsecutiveLosses) {
                this.stats.maxConsecutiveLosses = this.stats.consecutiveLosses;
            }
        }

        // Lưu thống kê
        storageService.saveStats(this.stats);
    }

    // 📈 IN THỐNG KÊ
    printTradeStats() {
        const winRate = this.stats.totalTrades > 0 ? 
            (this.stats.profitableTrades / this.stats.totalTrades * 100) : 0;
        const avgProfit = this.stats.profitableTrades > 0 ? 
            (this.stats.totalProfit / this.stats.profitableTrades) : 0;
        const avgLoss = (this.stats.totalTrades - this.stats.profitableTrades) > 0 ? 
            (this.stats.totalLoss / (this.stats.totalTrades - this.stats.profitableTrades)) : 0;
        const profitFactor = this.stats.totalLoss > 0 ? 
            (this.stats.totalProfit / this.stats.totalLoss) : this.stats.totalProfit > 0 ? 999 : 0;

        const statsDisplay = {
            'Tổng số lệnh': this.stats.totalTrades,
            'Lệnh thắng': this.stats.profitableTrades,
            'Lệnh thua': this.stats.totalTrades - this.stats.profitableTrades,
            'Win Rate': `${winRate.toFixed(1)}%`,
            'Tổng lợi nhuận': `${this.stats.totalProfit.toFixed(2)} USDT`,
            'Tổng thua lỗ': `${this.stats.totalLoss.toFixed(2)} USDT`,
            'Lợi nhuận ròng': `${(this.stats.totalProfit - this.stats.totalLoss).toFixed(2)} USDT`,
            'Profit Factor': profitFactor.toFixed(2),
            'Khối lượng giao dịch': `${(this.stats.totalVolume / 1000).toFixed(1)}K USDT`,
            'Lệnh tốt nhất': `${this.stats.bestTrade.toFixed(2)} USDT`,
            'Lệnh tệ nhất': `${this.stats.worstTrade.toFixed(2)} USDT`,
            'Chuỗi thắng hiện tại': this.stats.consecutiveWins,
            'Chuỗi thua hiện tại': this.stats.consecutiveLosses,
            'Chuỗi thắng tối đa': this.stats.maxConsecutiveWins,
            'Chuỗi thua tối đa': this.stats.maxConsecutiveLosses
        };

        logger.stats(statsDisplay);
    }

    // 💰 TÍNH POSITION SIZE
    calculatePositionSize(balance, entryPrice, riskLevel) {
        const riskMultiplier = (10 - riskLevel) / 10;
        const positionSizePercent = 0.15 + (0.25 * riskMultiplier);
        
        const usdtAmount = balance.USDT * positionSizePercent;
        const btcAmount = usdtAmount / entryPrice;

        return {
            btcAmount: Math.floor(btcAmount * 1000000) / 1000000,
            usdtAmount: usdtAmount
        };
    }

    // 🔄 KIỂM TRA AUTO CLOSE
    async checkAutoClose(apiService) {
        if (!this.currentPosition) return;

        const currentPrice = await apiService.fetchCurrentPrice();
        
        if (currentPrice <= this.currentPosition.stopLoss) {
            logger.warning('🛑 AUTO STOP LOSS!');
            const balance = await apiService.fetchBalance();
            const marketData = await apiService.fetchMarketData(10);
            await this.executeSell(apiService, balance, marketData, {
                signal: "SELL", confidence: 9, reason: "AUTO STOP LOSS", riskLevel: 1
            });
        } else if (currentPrice >= this.currentPosition.takeProfit) {
            logger.success('🎯 AUTO TAKE PROFIT!');
            const balance = await apiService.fetchBalance();
            const marketData = await apiService.fetchMarketData(10);
            await this.executeSell(apiService, balance, marketData, {
                signal: "SELL", confidence: 9, reason: "AUTO TAKE PROFIT", riskLevel: 1
            });
        } else {
            const unrealized = (currentPrice - this.currentPosition.entryPrice) * this.currentPosition.btcAmount;
            const percent = ((currentPrice - this.currentPosition.entryPrice) / this.currentPosition.entryPrice * 100);
            logger.info(`Position: ${unrealized >= 0 ? '+' : ''}${unrealized.toFixed(2)} USDT (${percent.toFixed(2)}%)`);
        }
    }

    // 📊 IN BÁO CÁO TỔNG KẾT
    async printSummary(apiService) {
        const balance = await apiService.fetchBalance();
        const winRate = this.stats.totalTrades > 0 ? 
            (this.stats.profitableTrades / this.stats.totalTrades * 100) : 0;
        const netProfit = this.stats.totalProfit - this.stats.totalLoss;
        const profitFactor = this.stats.totalLoss > 0 ? 
            (this.stats.totalProfit / this.stats.totalLoss) : this.stats.totalProfit > 0 ? 999 : 0;

        // Lưu số dư ban đầu nếu chưa có
        if (!this.initialBalance) {
            this.initialBalance = balance;
            storageService.saveInitialBalance(balance);
        }

        const totalProfit = this.initialBalance ? 
            (balance.total - this.initialBalance.total) : netProfit;
        const profitPercent = this.initialBalance ? 
            (totalProfit / this.initialBalance.total * 100) : 0;

        const summary = {
            'Số dư USDT': `${balance.USDT.toFixed(2)}`,
            'Số dư BTC': `${balance.BTC.toFixed(6)}`,
            'Tổng tài sản': `${balance.total.toFixed(2)} USDT`,
            'Lợi nhuận tổng': `${totalProfit.toFixed(2)} USDT (${profitPercent.toFixed(2)}%)`,
            'Tổng số lệnh': this.stats.totalTrades,
            'Lệnh thắng': this.stats.profitableTrades,
            'Lệnh thua': this.stats.totalTrades - this.stats.profitableTrades,
            'Win Rate': `${winRate.toFixed(1)}%`,
            'Tổng lời': `${this.stats.totalProfit.toFixed(2)} USDT`,
            'Tổng lỗ': `${this.stats.totalLoss.toFixed(2)} USDT`,
            'Lợi nhuận ròng': `${netProfit.toFixed(2)} USDT`,
            'Profit Factor': profitFactor.toFixed(2),
            'Khối lượng': `${(this.stats.totalVolume / 1000).toFixed(1)}K USDT`,
            'Chuỗi thắng hiện tại': this.stats.consecutiveWins,
            'Chuỗi thua hiện tại': this.stats.consecutiveLosses
        };

        if (this.currentPosition) {
            const currentPrice = await apiService.fetchCurrentPrice();
            const unrealized = (currentPrice - this.currentPosition.entryPrice) * this.currentPosition.btcAmount;
            summary['Unrealized P&L'] = `${unrealized.toFixed(2)} USDT`;
        }

        logger.info('=== BÁO CÁO TỔNG KẾT ===');
        for (const [key, value] of Object.entries(summary)) {
            logger.info(`${key}: ${value}`);
        }
        logger.info('========================');
    }

    // Getter methods
    getCurrentPosition() {
        return this.currentPosition;
    }

    getStats() {
        return this.stats;
    }
}

module.exports = new TradingService();