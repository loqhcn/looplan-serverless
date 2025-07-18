class ConsoleLogGateway {

    static write(logs: any[]) {
        logs.forEach(log => {
            const { message, level, timestamp } = log;
            const formattedTime = new Date(timestamp).toISOString();
            
            switch (level) {
                case 'debug':
                    console.debug(`[${formattedTime}] [DEBUG] ${message}`);
                    break;
                case 'info':
                    console.info(`[${formattedTime}] [INFO] ${message}`);
                    break;
                case 'warn':
                    console.warn(`[${formattedTime}] [WARN] ${message}`);
                    break;
                case 'error':
                    console.error(`[${formattedTime}] [ERROR] ${message}`);
                    break;
                default:
                    console.log(`[${formattedTime}] [${level.toUpperCase()}] ${message}`);
            }
        });
    }

}

export { ConsoleLogGateway };
