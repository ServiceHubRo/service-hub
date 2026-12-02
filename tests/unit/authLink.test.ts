import { describe, expect, it } from 'vitest';
import { isSignupConfirmation } from '../../src/lib/authLink';

// Eduard, 2 Dec 2026: the link that confirms a new account must not sign the person in.
describe('isSignupConfirmation', () => {
  it('is the link that confirms a new account', () => {
    expect(isSignupConfirmation('#access_token=a&refresh_token=b&expires_in=3600&token_type=bearer&type=signup')).toBe(true);
  });

  it('leaves every other link alone', () => {
    expect(isSignupConfirmation('#access_token=a&refresh_token=b&type=recovery')).toBe(false);
    expect(isSignupConfirmation('#access_token=a&refresh_token=b&type=email_change')).toBe(false);
    expect(isSignupConfirmation('#access_token=a&refresh_token=b&type=magiclink')).toBe(false);
    // Google and Apple put no type in the address.
    expect(isSignupConfirmation('#access_token=a&refresh_token=b&provider_token=c')).toBe(false);
    expect(isSignupConfirmation('')).toBe(false);
  });

  it('is not a link that failed', () => {
    expect(isSignupConfirmation('#error=access_denied&error_code=otp_expired&type=signup')).toBe(false);
  });
});
