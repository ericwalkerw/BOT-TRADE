const mainController = require('./src/Common/MainController');
const logger = require('Logger');

// 🚀 CHƯƠNG TRÌNH CHÍNH
async function main() {
    try {
        // Xử lý dừng chương trình
        process.on('SIGINT', async () => {
            logger.warning('\n🛑 Nhận tín hiệu dừng...');
            mainController.stop();
            process.exit(0);
        });

        process.on('SIGTERM', async () => {
            logger.warning('\n🛑 Nhận tín hiệu kết thúc...');
            mainController.stop();
            process.exit(0);
        });

        // Khởi chạy bot
        await mainController.start();

    } catch (error) {
        logger.error('Lỗi khởi chạy ứng dụng', error);
        process.exit(1);
    }
}

// Chạy ứng dụng
main().catch(error => {
    logger.error('Lỗi không xác định', error);
    process.exit(1);
});