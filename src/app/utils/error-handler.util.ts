/**
 * Utility to handle structured error responses from APIs
 */

export interface StructuredError {
  error: string;
  details: {
    title: string;
    detail: string;
    isRetryable?: boolean;
    additionalInfo?: any;
    buttons?: any[];
    planChoices?: any[];
  };
  isExpected?: boolean;
}

export class ErrorHandlerUtil {
  /**
   * Extract user-friendly error message from various error formats
   */
  static extractErrorMessage(error: any): string {
    // Handle structured error format
    if (error?.error && typeof error.error === 'object') {
      const structuredError = error.error as StructuredError;
      
      if (structuredError.details?.title || structuredError.details?.detail) {
        return structuredError.details.title || structuredError.details.detail;
      }
      
      if (structuredError.error) {
        return structuredError.error;
      }
    }
    
    // Handle standard HTTP error
    if (error?.error?.message) {
      return error.error.message;
    }
    
    if (error?.message) {
      return error.message;
    }
    
    // Handle error string directly
    if (typeof error === 'string') {
      return error;
    }
    
    // Default error message
    return 'Une erreur est survenue. Veuillez réessayer.';
  }

  /**
   * Check if error is retryable
   */
  static isRetryable(error: any): boolean {
    if (error?.error?.details?.isRetryable !== undefined) {
      return error.error.details.isRetryable;
    }
    
    // Network errors are usually retryable
    if (error?.status === 0 || error?.name === 'NetworkError') {
      return true;
    }
    
    // 5xx errors are usually retryable
    if (error?.status >= 500) {
      return true;
    }
    
    return false;
  }

  /**
   * Get additional error information
   */
  static getAdditionalInfo(error: any): any {
    return error?.error?.details?.additionalInfo || {};
  }

  /**
   * Get error buttons/actions if available
   */
  static getErrorButtons(error: any): any[] {
    return error?.error?.details?.buttons || [];
  }

  /**
   * Get plan choices if available (for subscription/plan errors)
   */
  static getPlanChoices(error: any): any[] {
    return error?.error?.details?.planChoices || [];
  }

  /**
   * Format error for display
   */
  static formatError(error: any): {
    message: string;
    isRetryable: boolean;
    additionalInfo: any;
    buttons: any[];
    planChoices: any[];
  } {
    return {
      message: this.extractErrorMessage(error),
      isRetryable: this.isRetryable(error),
      additionalInfo: this.getAdditionalInfo(error),
      buttons: this.getErrorButtons(error),
      planChoices: this.getPlanChoices(error)
    };
  }
}
