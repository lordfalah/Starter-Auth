/**
 * Public & auth paths configuration
 *
 * - authPaths: Auth pages that redirect logged-in users to DEFAULT_LOGIN_REDIRECT
 * - exactPaths: Specific paths that are publicly accessible
 * - prefixes: Path prefixes that make all their children public
 */

export const authPaths = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
];

export const publicPathsConfig = {
  // Exact paths that should be publicly accessible
  exactPaths: ["/", "/email-verified", ...authPaths],

  // Path prefixes - any path starting with these will be public
  prefixes: ["/api/auth/"],
};

export function isAuthPath(pathname: string): boolean {
  return authPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isPublicPath(pathname: string): boolean {
  // Check exact path matches
  if (publicPathsConfig.exactPaths.includes(pathname)) {
    return true;
  }

  // Check prefix matches
  for (const prefix of publicPathsConfig.prefixes) {
    if (pathname.startsWith(prefix)) {
      return true;
    }
  }

  return false;
}
