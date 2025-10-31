// Cấu hình config
module.exports = {
    TRADING: {
        SYMBOL: "BTC/USDT",
        RISK_PER_TRADE: 0.02,
        STOP_LOSS: 0.015,
        TAKE_PROFIT: 0.025,
        MIN_CONFIDENCE: 6,
        SANDBOX : true,
    },
    
    INTERVALS: {
        TRADING_CYCLE: 45000,
        DATA_FETCH: 60000
    }
};