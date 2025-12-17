// Helper function to decode JWT and check expiration
export const isTokenExpired = (token: string): boolean => {
  if (!token) {
    return true;
  }
  
  try {
    // JWT format: header.payload.signature
    const payload = token.split('.')[1];
    if (!payload) {
      return true; // Malformed token
    }
    
    // Decode the base64 payload. 'atob' is a browser function.
    const decodedPayload = JSON.parse(atob(payload));
    
    // The 'exp' field is the expiration time in Unix epoch seconds
    const expirationTime = decodedPayload.exp;

    if (!expirationTime) {
      return true; // Token has no expiration time
    }

    // Convert exp time to milliseconds
    const expirationDate = expirationTime * 1000;
    
    // Check if expiration is within the next 10 seconds (gives a small buffer)
    const isExpired = (expirationDate - 10000) < Date.now();
    console.log(`[Token Check] Expire Time (ms): ${expirationDate}`);
console.log(`[Token Check] Current Time (ms): ${Date.now()}`);
console.log(`[Token Check] Is Expired: ${isExpired}`);

    return isExpired;

  } catch (error) {
    console.error("Error decoding or checking token expiration:", error);
    return true; // Treat any decode error as expired/invalid
  }
};