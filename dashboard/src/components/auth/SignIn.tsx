/**
 * SignIn - Two-screen authentication form
 * 
 * Screen 1: Phone (tel) + Password
 * Screen 2: OTP Code (numeric)
 * 
 * Features:
 * - Generic error messages (security)
 * - Focus moves to first field on screen change
 * - Design-system tokens and classes
 * - Accessibility: aria-live errors, autocomplete hints
 */

import { useState, useRef, useEffect } from 'react';
import { authService } from '../../services/authService';
import '../../styles/tokens.css';

interface SignInProps {
  onSuccess: () => void;
  onCancel?: () => void;
}

type Screen = 'credentials' | 'code';

export const SignIn = ({ onSuccess }: SignInProps) => {
  const [screen, setScreen] = useState<Screen>('credentials');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [challengeId, setChallengeId] = useState('');

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Focus on first field when screen changes
  useEffect(() => {
    if (screen === 'credentials') {
      phoneInputRef.current?.focus();
    } else if (screen === 'code') {
      codeInputRef.current?.focus();
    }
  }, [screen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(phone, password);
      setChallengeId(response.challenge_id);
      setCode('');
      setScreen('code');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.verify(challengeId, code, phone);
      onSuccess();
    } catch (err) {
      setError('Invalid code. Please try again.');
      setCode('');
      console.error('Verify error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToCredentials = () => {
    setScreen('credentials');
    setCode('');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-0 px-4">
      <div className="w-full max-w-md">
        <div className="bg-surface-1 rounded-lg shadow-lg p-8">
          <h1 className="text-2xl font-bold text-ink-primary mb-2 text-center">
            Housr
          </h1>
          <p className="text-sm text-ink-secondary text-center mb-8">
            Pricing Intelligence Dashboard
          </p>

          {/* Error messages - aria-live for screen readers */}
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md"
            >
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Screen 1: Credentials */}
          {screen === 'credentials' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="field">
                <label htmlFor="phone" className="block text-sm font-medium text-ink-primary mb-1.5">
                  Phone Number
                </label>
                <input
                  ref={phoneInputRef}
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="input w-full"
                  required
                  disabled={loading}
                />
              </div>

              <div className="field">
                <label htmlFor="password" className="block text-sm font-medium text-ink-primary mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="input w-full"
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Screen 2: OTP Code */}
          {screen === 'code' && (
            <form onSubmit={handleVerify} className="space-y-4">
              <p className="text-sm text-ink-secondary mb-4">
                Enter the code sent to your phone
              </p>

              <div className="field">
                <label htmlFor="code" className="block text-sm font-medium text-ink-primary mb-1.5">
                  Verification Code
                </label>
                <input
                  ref={codeInputRef}
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="input w-full text-center tracking-widest text-lg"
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </button>

              <button
                type="button"
                onClick={handleBackToCredentials}
                disabled={loading}
                className="w-full px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink-primary rounded-md border border-line hover:bg-surface-hover"
              >
                Back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
