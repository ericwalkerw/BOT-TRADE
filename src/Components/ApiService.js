const ccxt = require('ccxt');
const axios = require('axios');
const config = require('../');
const logger = require('Logger');

class ApiService {
    constructor() {
        this.binance = new ccxt.binance({
            apiKey: config.API.BINANCE.API_KEY,
            secret: config.API.BINANCE.SECRET,
            enableRateLimit: true,
            sandbox: config.API.BINANCE.SANDBOX,
        });
    }

    // 📊 Lấy dữ liệu thị trường từ Binance
    async fetchMarketData(limit = 25) {
        try {
            logger.info(`Đang lấy dữ liệu ${config.TRADING.SYMBOL}...`);
            
            const ohlcv = await this.binance.fetchOHLCV(
                config.TRADING.SYMBOL, 
                "1m", 
                undefined, 
                limit
            );

            const marketData = ohlcv.map(price => ({
                timestamp: new Date(price[0]),
                open: price[1],
                high: price[2],
                low: price[3],
                close: price[4],
                volume: price[5]
            }));

            logger.success(`Đã lấy ${marketData.length} nến dữ liệu`);
            return marketData;

        } catch (error) {
            logger.error('Lỗi lấy dữ liệu từ Binance', error);
            return this.generateMockData(limit);
        }
    }

    // 💰 Lấy số dư tài khoản
    async fetchBalance() {
        try {
            const balance = await this.binance.fetchBalance();
            const currentPrice = await this.fetchCurrentPrice();
            
            const result = {
                USDT: balance.total.USDT || 0,
                BTC: balance.total.BTC || 0,
                total: (balance.total.USDT || 0) + ((balance.total.BTC || 0) * (currentPrice || 0))
            };

            logger.info(`Số dư: ${result.USDT.toFixed(2)} USDT, ${result.BTC.toFixed(6)} BTC`);
            return result;

        } catch (error) {
            logger.error('Lỗi lấy số dư', error);
            return { USDT: 10000, BTC: 1, total: 119000 };
        }
    }

    // 📈 Lấy giá hiện tại
    async fetchCurrentPrice() {
        try {
            const ticker = await this.binance.fetchTicker(config.TRADING.SYMBOL);
            return ticker.last;
        } catch (error) {
            logger.error('Lỗi lấy giá hiện tại', error);
            return 50000;
        }
    }

    // 🧠 Gọi AI API (nếu có)
    async callAIApi(marketContext) {
        try {
            // Có thể tích hợp Groq, OpenRouter ở đây
            // Hiện tại trả về null để dùng algorithm
            return null;
        } catch (error) {
            logger.error('Lỗi gọi AI API', error);
            return null;
        }
    }

    // 🎯 Mock data cho testing
    generateMockData(limit) {
        logger.warning('Đang sử dụng MOCK DATA cho testing');
        
        const data = [];
        let price = 50000;
        const now = Date.now();
        
        for (let i = 0; i < limit; i++) {
            const change = (Math.random() - 0.5) * 1000;
            price += change;
            
            data.push({
                timestamp: new Date(now - (limit - i) * 60000),
                open: price - change,
                high: price + Math.random() * 500,
                low: price - Math.random() * 500,
                close: price,
                volume: 1000 + Math.random() * 5000
            });
        }
        
        return data;
    }
}

module.exports = new ApiService();