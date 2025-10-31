const fs = require('fs');
const path = require('path');

class Logger {
    constructor() {
        this.logFile = path.join(__dirname, '../../logs/trading.log');
        this.ensureLogDirectory();
    }

    ensureLogDirectory() {
        const logDir = path.dirname(this.logFile);
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }
    }

    log(message, type = 'INFO') {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${type}] ${message}`;
        
        console.log(logMessage);
        
        // Ghi file log
        fs.appendFileSync(this.logFile, logMessage + '\n');
    }

    tradeLog(entry) {
        console.log('\n' + '='.repeat(80));
        console.log('📋 LỆNH GIAO DỊCH');
        console.log('='.repeat(80));
        
        for (const [key, value] of Object.entries(entry)) {
            const formattedKey = key.replace(/_/g, ' ').toUpperCase();
            console.log(`🔸 ${formattedKey}: ${value}`);
        }
        
        console.log('='.repeat(80) + '\n');
        
        // Lưu vào file trade log
        const tradeLogFile = path.join(__dirname, '../../logs/trades.log');
        fs.appendFileSync(tradeLogFile, JSON.stringify(entry) + '\n');
    }

    stats(stats) {
        console.log('\n' + '📊'.repeat(25));
        console.log('📈 THỐNG KÊ LỆNH VỪA THỰC HIỆN');
        console.log('📊'.repeat(25));
        
        for (const [key, value] of Object.entries(stats)) {
            const formattedKey = key.replace(/_/g, ' ').toUpperCase();
            console.log(`📊 ${formattedKey}: ${value}`);
        }
        
        console.log('📊'.repeat(25));
    }

    error(message, error = null) {
        this.log(`❌ ${message} ${error ? '- ' + error.message : ''}`, 'ERROR');
    }

    info(message) {
        this.log(`ℹ️ ${message}`, 'INFO');
    }

    success(message) {
        this.log(`✅ ${message}`, 'SUCCESS');
    }

    warning(message) {
        this.log(`⚠️ ${message}`, 'WARNING');
    }
}

module.exports = new Logger();