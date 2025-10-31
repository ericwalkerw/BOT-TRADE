const apiService = require('ApiService');
const analysisService = require('AnalysisService');
const tradingService = require('TradingService');
const storageService = require('StorageService');
const logger = require('Logger');
const config = require('BotConfig');

class MainController {
    constructor() {
        this.isRunning = false;
    }

    // 🚀 KHỞI CHẠY BOT
    async start() {
        logger.success('🤖 SMART TRADING BOT KHỞI ĐỘNG!');
        logger.info('🎯 Kiến trúc Modular - Dễ dàng nâng cấp');
        logger.info(`⏰ Chu kỳ: ${config.INTERVALS.TRADING_CYCLE / 1000} giây`);

        this.isRunning = true;
        
        // Chạy chu kỳ đầu tiên
        await this.runTradingCycle();

        // Thiết lập interval
        setInterval(async () => {
            if (this.isRunning) {
                await this.runTradingCycle();
            }
        }, config.INTERVALS.TRADING_CYCLE);
    }

    // // ⏸️ DỪNG BOT
    // stop() {
    //     this.isRunning = false;
    //     logger.warning('🛑 Bot đã dừng');
    // }

    // // 🔄 CHU KỲ TRADING CHÍNH
    // async runTradingCycle() {
    //     try {
    //         logger.info('\n' + '🚀'.repeat(40));
    //         logger.info('🔄 CHU KỲ TRADING MỚI');
    //         logger.info('🚀'.repeat(40));

    //         // 1. 📊 LẤY DỮ LIỆU MỚI TỪ API
    //         const marketData = await apiService.fetchMarketData(25);
    //         const balance = await apiService.fetchBalance();

    //         if (!marketData || marketData.length === 0) {
    //             logger.error('Không có dữ liệu thị trường');
    //             return;
    //         }

    //         // 2. 🛡️ KIỂM TRA VÀ QUẢN LÝ VỊ THẾ HIỆN TẠI
    //         await tradingService.checkAutoClose(apiService);

    //         // 3. 🧠 CHỈ PHÂN TÍCH NẾU KHÔNG CÓ VỊ THẾ
    //         const currentPosition = tradingService.getCurrentPosition();
    //         if (!currentPosition) {
    //             await this.analyzeAndTrade(marketData, balance);
    //         }

    //         // 4. 📈 IN BÁO CÁO
    //         await tradingService.printSummary(apiService);

    //     } catch (error) {
    //         logger.error('Lỗi trong chu kỳ trading', error);
    //     }
    // }

    // // 🧠 PHÂN TÍCH VÀ GIAO DỊCH
    // async analyzeAndTrade(marketData, balance) {
    //     try {
    //         // 1. PHÂN TÍCH THỊ TRƯỜNG
    //         const decision = analysisService.analyzeMarket(marketData, null);
            
    //         // Lưu AI decision (nếu có)
    //         storageService.saveAIDecision(decision);

    //         // 2. HIỂN THỊ KẾT QUẢ PHÂN TÍCH
    //         this.displayAnalysisResult(decision);

    //         // 3. THỰC THI GIAO DỊCH NẾU ĐỦ ĐIỀU KIỆN
    //         if (decision.confidence >= config.TRADING.MIN_CONFIDENCE) {
    //             if (decision.signal === "BUY" && balance.USDT > 10) {
    //                 await tradingService.executeBuy(apiService, balance, marketData, decision);
    //             } else if (decision.signal === "SELL" && tradingService.getCurrentPosition()) {
    //                 await tradingService.executeSell(apiService, balance, marketData, decision);
    //             } else {
    //                 logger.info('⚪ Điều kiện không phù hợp để thực thi');
    //             }
    //         } else {
    //             logger.info('🔄 Độ tin cậy thấp, không thực hiện giao dịch');
    //         }

    //     } catch (error) {
    //         logger.error('Lỗi trong quá trình phân tích và giao dịch', error);
    //     }
    // }

    // // 📊 HIỂN THỊ KẾT QUẢ PHÂN TÍCH
    // displayAnalysisResult(decision) {
    //     logger.info('\n🎯 KẾT QUẢ PHÂN TÍCH:');
    //     logger.info(`📊 Tín hiệu: ${decision.signal}`);
    //     logger.info(`🎯 Độ tin cậy: ${decision.confidence}/10`);
    //     logger.info(`📝 Lý do: ${decision.reason}`);
    //     logger.info(`🔍 Phân tích: ${decision.analysis}`);
    //     logger.info(`⚡ Mức độ rủi ro: ${decision.riskLevel}/10`);
    // }

    // // 📈 LẤY THỐNG KÊ
    // getStats() {
    //     return tradingService.getStats();
    // }

    // // 💰 LẤY VỊ THẾ HIỆN TẠI
    // getCurrentPosition() {
    //     return tradingService.getCurrentPosition();
    // }

    // // 🗂️ LẤY LỊCH SỬ GIAO DỊCH
    // getTradeHistory() {
    //     // Có thể implement thêm để lấy từ database
    //     return [];
    // }
}

module.exports = new MainController();