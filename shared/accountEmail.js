// Shared by the signup form and the registration API. Existing accounts keep
// their login address. This checks address format, not mailbox ownership.
export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isSignupEmail(email) {
  const address = normalizeEmail(email);
  return address.length <= 74 && /^[a-z0-9]+(?:\.[a-z0-9]+)*(?:\+[a-z0-9_-]+(?:\.[a-z0-9_-]+)*)?@gmail\.com$/.test(address);
}

export const signupEmailError = 'Use a valid @gmail.com address to sign up.';
