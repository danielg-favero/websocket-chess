export class Logger {
  constructor(private readonly name: string) {}

  public log(message: string) {
    console.log(`✅ [LOG] [${this.name}] ${message}`);
  }

  public error(message: string) {
    console.error(`❌ [ERROR] [${this.name}] ${message}`);
  }

  public warn(message: string) {
    console.warn(`⚠️ [WARN] [${this.name}] ${message}`);
  }
}
