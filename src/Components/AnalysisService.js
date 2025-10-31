const indicators = require('Indicators');
const logger = require('Logger');

class AnalysisService {
    
    // 🧠 PHÂN TÍCH THỊ TRƯỜNG VỚI SMART ALGORITHM
    analyzeMarket(marketData, currentPosition) {
        logger.info('Đang phân tích thị trường...');
        
        const currentPrice = marketData[marketData.length - 1].close;
        const technicalIndicators = indicators.calculateAllIndicators(marketData);
        
        const signals = this.analyzeMultipleSignals(technicalIndicators, currentPrice);
        
        logger.info(`Algorithm Score - Buy: ${signals.buyScore}/10, Sell: ${signals.sellScore}/10`);

        const decision = this.makeTradingDecision(signals, currentPosition);
        
        // Thêm thông tin phân tích chi tiết
        decision.analysis = this.getDetailedAnalysis(technicalIndicators, signals);
        decision.technicalIndicators = technicalIndicators;

        logger.success('Phân tích hoàn tất');
        return decision;
    }

    // 📊 PHÂN TÍCH ĐA TÍN HIỆU
    analyzeMultipleSignals(indicators, currentPrice) {
        let buyScore = 0;
        let sellScore = 0;
        let buyReasons = [];
        let sellReasons = [];

        // 1. RSI ANALYSIS
        if (indicators.rsi < 30) {
            buyScore += 3;
            buyReasons.push("RSI quá bán");
        } else if (indicators.rsi < 40) {
            buyScore += 2;
            buyReasons.push("RSI thấp");
        } else if (indicators.rsi > 70) {
            sellScore += 3;
            sellReasons.push("RSI quá mua");
        } else if (indicators.rsi > 60) {
            sellScore += 2;
            sellReasons.push("RSI cao");
        }

        // 2. TREND ANALYSIS
        if (indicators.trend === "STRONG_UPTREND") {
            buyScore += 2;
            buyReasons.push("Xu hướng tăng mạnh");
        } else if (indicators.trend === "UPTREND") {
            buyScore += 1;
            buyReasons.push("Xu hướng tăng");
        } else if (indicators.trend === "STRONG_DOWNTREND") {
            sellScore += 2;
            sellReasons.push("Xu hướng giảm mạnh");
        } else if (indicators.trend === "DOWNTREND") {
            sellScore += 1;
            sellReasons.push("Xu hướng giảm");
        }

        // 3. BOLLINGER BANDS
        const bbPosition = (currentPrice - indicators.bb.lower) / (indicators.bb.upper - indicators.bb.lower);
        if (bbPosition < 0.2) {
            buyScore += 2;
            buyReasons.push("Giá gần đáy Bollinger");
        } else if (bbPosition > 0.8) {
            sellScore += 2;
            sellReasons.push("Giá gần đỉnh Bollinger");
        }

        // 4. VOLUME ANALYSIS
        if (indicators.volumeSpike && indicators.trend.includes("UPTREND")) {
            buyScore += 1;
            buyReasons.push("Volume tăng cùng xu hướng");
        } else if (indicators.volumeSpike && indicators.trend.includes("DOWNTREND")) {
            sellScore += 1;
            sellReasons.push("Volume tăng cùng xu hướng giảm");
        }

        // 5. SUPPORT/RESISTANCE
        if (Math.abs(currentPrice - indicators.support) / currentPrice < 0.01) {
            buyScore += 1;
            buyReasons.push("Giá test hỗ trợ");
        }
        if (Math.abs(currentPrice - indicators.resistance) / currentPrice < 0.01) {
            sellScore += 1;
            sellReasons.push("Giá test kháng cự");
        }

        return {
            buyScore,
            sellScore,
            buyReasons,
            sellReasons
        };
    }

    // 🎯 ĐƯA RA QUYẾT ĐỊNH TRADING
    makeTradingDecision(signals, currentPosition) {
        let decision = "HOLD";
        let confidence = 5;
        let reason = "Thị trường cân bằng";
        let riskLevel = 5;

        if (signals.buyScore >= 7 && !currentPosition) {
            decision = "BUY";
            confidence = Math.min(9, 5 + signals.buyScore - 5);
            reason = `🎯 TÍN HIỆU MUA MẠNH: ${signals.buyReasons.join(', ')}`;
            riskLevel = Math.max(2, 8 - signals.buyScore);
        } else if (signals.sellScore >= 7 && currentPosition) {
            decision = "SELL";
            confidence = Math.min(9, 5 + signals.sellScore - 5);
            reason = `🎯 TÍN HIỆU BÁN MẠNH: ${signals.sellReasons.join(', ')}`;
            riskLevel = Math.max(2, 8 - signals.sellScore);
        } else if (signals.buyScore >= 5 && !currentPosition) {
            decision = "BUY";
            confidence = 6;
            reason = `📈 Tín hiệu mua: ${signals.buyReasons.join(', ')}`;
            riskLevel = 6;
        } else if (signals.sellScore >= 5 && currentPosition) {
            decision = "SELL";
            confidence = 6;
            reason = `📉 Tín hiệu bán: ${signals.sellReasons.join(', ')}`;
            riskLevel = 6;
        }

        return {
            signal: decision,
            confidence: confidence,
            reason: reason,
            riskLevel: riskLevel,
            isAIDriven: false
        };
    }

    // 📈 PHÂN TÍCH CHI TIẾT
    getDetailedAnalysis(indicators, signals) {
        return `Phân tích kỹ thuật:
• RSI: ${indicators.rsi.toFixed(1)} ${indicators.rsi < 30 ? '(QUÁ BÁN)' : indicators.rsi > 70 ? '(QUÁ MUA)' : '(BÌNH THƯỜNG)'}
• Xu hướng: ${indicators.trend}
• Volume: ${indicators.volumeSpike ? 'TĂNG MẠNH' : 'bình thường'}
• Điểm số mua: ${signals.buyScore}/10
• Điểm số bán: ${signals.sellScore}/10`;
    }

    // 💰 TÍNH TOÁN POSITION SIZE
    calculatePositionSize(balance, entryPrice, riskLevel) {
        const riskMultiplier = (10 - riskLevel) / 10;
        const positionSizePercent = 0.15 + (0.25 * riskMultiplier); // 15% - 40%
        
        const usdtAmount = balance.USDT * positionSizePercent;
        const btcAmount = usdtAmount / entryPrice;

        return {
            btcAmount: Math.floor(btcAmount * 1000000) / 1000000, // Làm tròn
            usdtAmount: usdtAmount
        };
    }
}

module.exports = new AnalysisService();