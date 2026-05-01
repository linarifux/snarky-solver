/**
 * Global Error Handling Middleware
 * Because things will break, and we need to blame the user efficiently.
 */
export const errorHandler = (err, req, res, next) => {
  // If the error doesn't have a status code, assume it's a catastrophic server failure (500)
  const statusCode = err.statusCode || 500;

  // Snarky default messages based on the status code
  let defaultMessage = "Something went wrong. It's probably your fault, but we're looking into it.";
  if (statusCode === 400) defaultMessage = "Bad Request. Did you even read the instructions?";
  if (statusCode === 401) defaultMessage = "Unauthorized. Who do you think you are?";
  if (statusCode === 404) defaultMessage = "Not Found. Just like your sense of direction.";

  const message = err.message || defaultMessage;

  // Log the actual error to the console so the devs can fix it
  console.error(`[ERROR 💥] ${err.name}: ${err.message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Send the heavily judged response back to the client
  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message: message,
    // Only leak the stack trace if we are in development mode
    stack: process.env.NODE_ENV === 'development' 
      ? err.stack 
      : '🥞 Stack trace hidden. We are professionals here.',
  });
};