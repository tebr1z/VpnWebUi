// Error handler utilities for API errors
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

export const formatError = (error: any): ApiError => {
  if (error.response) {
    // Server responded with error
    return {
      message: error.response.data?.message || error.response.data?.error || 'An error occurred',
      code: error.response.data?.code,
      status: error.response.status,
      details: error.response.data?.details,
    };
  } else if (error.request) {
    // Request made but no response
    return {
      message: 'Network error. Please check your connection.',
      code: 'NETWORK_ERROR',
    };
  } else {
    // Error in request setup
    return {
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
    };
  }
};

export const getErrorMessage = (error: any): string => {
  const formatted = formatError(error);
  return formatted.message;
};

// Common error codes mapping to user-friendly messages
export const ERROR_MESSAGES: Record<string, string> = {
  QUOTA_EXCEEDED: 'Data quota exceeded. Please upgrade your plan.',
  MULTI_LOGIN_DETECTED: 'Multi-login limit exceeded. Please disconnect other devices.',
  USER_BANNED: 'Your account has been banned. Please contact support.',
  IP_BANNED: 'Your IP address has been banned.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Unauthorized access. Please login again.',
  FORBIDDEN: 'Access forbidden.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
};

export const getUserFriendlyMessage = (error: any): string => {
  const formatted = formatError(error);

  if (formatted.code && ERROR_MESSAGES[formatted.code]) {
    return ERROR_MESSAGES[formatted.code];
  }

  return formatted.message;
};
