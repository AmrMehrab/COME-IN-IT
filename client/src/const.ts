const AUTH_RETURN_TO_KEY = "comein.auth.returnTo";
const ALLOWED_AUTH_RETURN_PATHS = new Set(["/kyc", "/profile"]);

type LoginOptions = { returnTo?: string };
type ClickEventArgument = { preventDefault: () => void };

/** Consume only an allow-listed same-origin path from the tab that began login. */
export const consumeLoginReturnTo = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    const path = window.sessionStorage.getItem(AUTH_RETURN_TO_KEY);
    window.sessionStorage.removeItem(AUTH_RETURN_TO_KEY);
    return path && ALLOWED_AUTH_RETURN_PATHS.has(path) ? path : null;
  } catch {
    return null;
  }
};

/**
 * The only interactive sign-in entry point for COME IN IT.
 * Google OAuth is started by the server so client secrets never reach the browser.
 */
export const startGoogleLogin = (argument?: LoginOptions | ClickEventArgument) => {
  const options = argument && "returnTo" in argument ? argument : undefined;
  try {
    if (options?.returnTo && ALLOWED_AUTH_RETURN_PATHS.has(options.returnTo)) {
      window.sessionStorage.setItem(AUTH_RETURN_TO_KEY, options.returnTo);
    } else {
      window.sessionStorage.removeItem(AUTH_RETURN_TO_KEY);
    }
  } catch {
    // Authentication can complete even when sessionStorage is unavailable.
  }

  window.location.assign("/api/oauth/google/start");
};

/** Backward-compatible name for existing buttons; it now always starts Google OAuth. */
export const startLogin = startGoogleLogin;
