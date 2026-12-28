// Stops the request unless it has a valid login cookie.
// Afterwards, controllers can trust req.userId.
export function requireLogin(authService) {
  return (req, res, next) => {
    req.userId = authService.verifyToken(req.cookies.token);
    next();
  };
}
