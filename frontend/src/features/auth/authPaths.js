export const FORGOT_PASSWORD_PATH = '/przypomnij-haslo';
export const RESET_PASSWORD_PATH = '/reset-hasla';
export const ACCOUNT_PATH = '/konto';
// Added to the login address after an account is deleted, so the login page can confirm it.
export const ACCOUNT_DELETED_QUERY = 'konto=usuniete';
export const HTTP_BAD_REQUEST = 400;
export const HTTP_TOO_MANY_REQUESTS = 429;

/** The server's validation messages (already in Polish) as one sentence, or null. */
export function serverReasons(response) {
  if (response?.status !== HTTP_BAD_REQUEST || !response.data || typeof response.data !== 'object') return null;
  const reasons = Object.values(response.data).flat().filter((reason) => typeof reason === 'string');
  return reasons.length > 0 ? reasons.join(' ') : null;
}
