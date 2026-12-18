/**
 * Wraps an async Express handler so rejected promises are forwarded to the
 * error middleware. Express 4 does not catch errors thrown from async
 * handlers, which would otherwise leave requests hanging with no response.
 */
export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
