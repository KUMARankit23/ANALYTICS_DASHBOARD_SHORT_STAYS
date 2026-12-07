/**
 * OTP Provider Interface
 * Implementations: console, SMS (future), email (future)
 */

const providers = {};

/**
 * Console OTP Provider - prints code to stdout
 */
class ConsoleOtpProvider {
  constructor() {
    this.lastCode = null;
    this.lastPhone = null;
    this.lastTimestamp = null;
  }

  async sendCode(phone, code) {
    // Store for retrieval in dev mode
    this.lastCode = code;
    this.lastPhone = phone;
    this.lastTimestamp = Date.now();

    console.log(`\n${'='.repeat(60)}`);
    console.log(`📞 OTP CODE FOR ${phone}`);
    console.log(`Code: ${code}`);
    console.log(`${'='.repeat(60)}\n`);
    return true;
  }

  getLastCode() {
    return {
      code: this.lastCode,
      phone: this.lastPhone,
      timestamp: this.lastTimestamp
    };
  }
}

providers.console = new ConsoleOtpProvider();

/**
 * SMS OTP Provider (future implementation)
 */
class SmsOtpProvider {
  async sendCode(phone, code) {
    // TODO: Implement SMS sending via Twilio or similar
    throw new Error('SMS provider not yet implemented');
  }
}

providers.sms = new SmsOtpProvider();

/**
 * Email OTP Provider (future implementation)
 */
class EmailOtpProvider {
  async sendCode(email, code) {
    // TODO: Implement email sending via SendGrid or similar
    throw new Error('Email provider not yet implemented');
  }
}

providers.email = new EmailOtpProvider();

/**
 * Get OTP provider by name
 */
export function getOtpProvider(name) {
  if (!providers[name]) {
    throw new Error(`Unknown OTP provider: ${name}`);
  }
  return providers[name];
}

/**
 * Send OTP code
 */
export async function sendOtp(providerName, destination, code) {
  const provider = getOtpProvider(providerName);
  return provider.sendCode(destination, code);
}

/**
 * Get last OTP code (development only)
 */
export function getLastOtpCode() {
  const consoleProvider = providers.console;
  if (consoleProvider && consoleProvider.getLastCode) {
    return consoleProvider.getLastCode();
  }
  return null;
}
