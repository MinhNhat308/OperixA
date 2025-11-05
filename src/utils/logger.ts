import fs from 'fs'
import path from 'path'

class Logger {
  private logDir: string

  constructor() {
    this.logDir = path.join(process.cwd(), 'logs')
    this.ensureLogDir()
  }

  private ensureLogDir() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true })
    }
  }

  private formatMessage(level: string, message: string, meta?: any): string {
    const timestamp = new Date().toISOString()
    const metaStr = meta ? `\n${JSON.stringify(meta, null, 2)}` : ''
    return `[${timestamp}] [${level}] ${message}${metaStr}\n`
  }

  private writeToFile(filename: string, content: string) {
    const filepath = path.join(this.logDir, filename)
    fs.appendFileSync(filepath, content)
  }

  info(message: string, meta?: any) {
    const logMessage = this.formatMessage('INFO', message, meta)
    console.log(`ℹ️  ${message}`, meta || '')
    this.writeToFile('info.log', logMessage)
    this.writeToFile('combined.log', logMessage)
  }

  error(message: string, error?: Error | any, meta?: any) {
    const errorMeta = {
      ...meta,
      error: error?.message,
      stack: error?.stack,
      ...(error?.statusCode && { statusCode: error.statusCode }),
    }
    const logMessage = this.formatMessage('ERROR', message, errorMeta)
    console.error(`❌ ${message}`, errorMeta)
    this.writeToFile('error.log', logMessage)
    this.writeToFile('combined.log', logMessage)
  }

  warn(message: string, meta?: any) {
    const logMessage = this.formatMessage('WARN', message, meta)
    console.warn(`⚠️  ${message}`, meta || '')
    this.writeToFile('warn.log', logMessage)
    this.writeToFile('combined.log', logMessage)
  }

  debug(message: string, meta?: any) {
    if (process.env.NODE_ENV === 'development') {
      const logMessage = this.formatMessage('DEBUG', message, meta)
      console.debug(`🐛 ${message}`, meta || '')
      this.writeToFile('debug.log', logMessage)
    }
  }

  // Log HTTP requests
  http(req: any, res: any, duration: number) {
    const logMessage = this.formatMessage('HTTP', `${req.method} ${req.url}`, {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    })
    console.log(`📡 ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`)
    this.writeToFile('http.log', logMessage)
    this.writeToFile('combined.log', logMessage)
  }
}

// Export singleton instance
export const logger = new Logger()
