// Các hàm tính toán chỉ báo kỹ thuật
class Indicators {
    calculateRSI(closes, period = 14) {
        if (closes.length < period + 1) return [50];
        
        let gains = [];
        let losses = [];
        
        for (let i = 1; i < closes.length; i++) {
            const diff = closes[i] - closes[i - 1];
            gains.push(diff > 0 ? diff : 0);
            losses.push(diff < 0 ? Math.abs(diff) : 0);
        }

        let avgGain = gains.slice(0, period).reduce((a, b) => a + b) / period;
        let avgLoss = losses.slice(0, period).reduce((a, b) => a + b) / period;
        
        const rsi = [100 - (100 / (1 + avgGain / avgLoss))];

        for (let i = period; i < gains.length; i++) {
            avgGain = (avgGain * (period - 1) + gains[i]) / period;
            avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
            const rs = avgGain / avgLoss;
            rsi.push(100 - (100 / (1 + rs)));
        }

        return rsi;
    }

    calculateBollingerBands(data, period = 20, stdDev = 2) {
        if (data.length < period) return [];
        
        const bands = [];
        
        for (let i = period - 1; i < data.length; i++) {
            const slice = data.slice(i - period + 1, i + 1);
            const mean = slice.reduce((a, b) => a + b) / period;
            const variance = slice.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / period;
            const standardDeviation = Math.sqrt(variance);
            
            bands.push({
                upper: mean + (standardDeviation * stdDev),
                middle: mean,
                lower: mean - (standardDeviation * stdDev)
            });
        }
        
        return bands;
    }

    analyzeTrendStrength(marketData) {
        if (marketData.length < 10) return "SIDEWAY";
        
        const shortTerm = marketData.slice(-5);
        const mediumTerm = marketData.slice(-10);
        
        const shortChange = (shortTerm[shortTerm.length - 1].close - shortTerm[0].close) / shortTerm[0].close;
        const mediumChange = (mediumTerm[mediumTerm.length - 1].close - mediumTerm[0].close) / mediumTerm[0].close;

        if (shortChange > 0.02 && mediumChange > 0.03) return "STRONG_UPTREND";
        if (shortChange > 0.01 && mediumChange > 0.015) return "UPTREND";
        if (shortChange < -0.02 && mediumChange < -0.03) return "STRONG_DOWNTREND";
        if (shortChange < -0.01 && mediumChange < -0.015) return "DOWNTREND";
        
        return "SIDEWAY";
    }

    detectVolumeSpike(volumes) {
        if (volumes.length < 5) return false;
        const avgVolume = volumes.reduce((a, b) => a + b) / volumes.length;
        const currentVolume = volumes[volumes.length - 1];
        return currentVolume > avgVolume * 1.5;
    }

    calculateSupportResistance(marketData) {
        if (!marketData || marketData.length < 5) {
            const currentPrice = marketData && marketData.length > 0 ? marketData[marketData.length - 1].close : 50000;
            return { support: currentPrice * 0.98, resistance: currentPrice * 1.02 };
        }
        const highs = marketData.map(d => d.high);
        const lows = marketData.map(d => d.low);
        return {
            support: Math.min(...lows.slice(-10)),
            resistance: Math.max(...highs.slice(-10))
        };
    }

    calculateAllIndicators(marketData) {
        const closes = marketData.map(d => d.close);
        const volumes = marketData.map(d => d.volume);
        const currentPrice = closes[closes.length - 1];

        const rsi = this.calculateRSI(closes, 14);
        const trend = this.analyzeTrendStrength(marketData);
        const bb = this.calculateBollingerBands(closes, 20, 2);
        const volumeSpike = this.detectVolumeSpike(volumes);
        const { support, resistance } = this.calculateSupportResistance(marketData);

        return {
            rsi: rsi[rsi.length - 1] || 50,
            trend: trend,
            bb: bb[bb.length - 1] || { upper: currentPrice * 1.02, middle: currentPrice, lower: currentPrice * 0.98 },
            volumeSpike: volumeSpike,
            support: support,
            resistance: resistance
        };
    }
}

module.exports = new Indicators();