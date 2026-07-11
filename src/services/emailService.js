/**
 * Client-side Simulation of Email Operations
 * Used to log email logs directly to the browser console for debugging auth OTPs
 */
const emailService = {
  logOTPEmail: (email, otpCode) => {
    console.log(`%c[SIMULATED EMAIL] Sent to: ${email}\nOTP Verification Code: ${otpCode}\nExpires in: 2 minutes`, 'background: #312e81; color: #a5b4fc; padding: 6px; border-radius: 4px; font-weight: bold;');
  },

  logResetEmail: (email, resetCode) => {
    console.log(`%c[SIMULATED EMAIL] Sent to: ${email}\nReset Password Code: ${resetCode}\nExpires in: 5 minutes`, 'background: #881337; color: #fda4af; padding: 6px; border-radius: 4px; font-weight: bold;');
  }
};

export default emailService;
