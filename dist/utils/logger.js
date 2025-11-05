"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class Logger {
    constructor() {
        this.logDir = path_1.default.join(process.cwd(), 'logs');
        this.ensureLogDir();
    }
    ensureLogDir() {
        if (!fs_1.default.existsSync(this.logDir)) {
            fs_1.default.mkdirSync(this.logDir, { recursive: true });
        }
    }
    formatMessage(level, message, meta) {
        const timestamp = new Date().toISOString();
        const metaStr = meta ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `[${timestamp}] [${level}] ${message}${metaStr}\n`;
    }
    writeToFile(filename, content) {
        const filepath = path_1.default.join(this.logDir, filename);
        fs_1.default.appendFileSync(filepath, content);
    }
    info(message, meta) {
        const logMessage = this.formatMessage('INFO', message, meta);
        console.log(`ℹ️  ${message}`, meta || '');
        this.writeToFile('info.log', logMessage);
        this.writeToFile('combined.log', logMessage);
    }
    error(message, error, meta) {
        const errorMeta = {
            ...meta,
            error: error?.message,
            stack: error?.stack,
            ...(error?.statusCode && { statusCode: error.statusCode }),
        };
        const logMessage = this.formatMessage('ERROR', message, errorMeta);
        console.error(`❌ ${message}`, errorMeta);
        this.writeToFile('error.log', logMessage);
        this.writeToFile('combined.log', logMessage);
    }
    warn(message, meta) {
        const logMessage = this.formatMessage('WARN', message, meta);
        console.warn(`⚠️  ${message}`, meta || '');
        this.writeToFile('warn.log', logMessage);
        this.writeToFile('combined.log', logMessage);
    }
    debug(message, meta) {
        if (process.env.NODE_ENV === 'development') {
            const logMessage = this.formatMessage('DEBUG', message, meta);
            console.debug(`🐛 ${message}`, meta || '');
            this.writeToFile('debug.log', logMessage);
        }
    }
    // Log HTTP requests
    http(req, res, duration) {
        const logMessage = this.formatMessage('HTTP', `${req.method} ${req.url}`, {
            method: req.method,
            url: req.url,
            status: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip,
            userAgent: req.get('user-agent'),
        });
        console.log(`📡 ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
        this.writeToFile('http.log', logMessage);
        this.writeToFile('combined.log', logMessage);
    }
}
// Export singleton instance
exports.logger = new Logger();
