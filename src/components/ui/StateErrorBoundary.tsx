'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  fallbackComponent?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorId?: string;
  retryCount: number;
}

class StateErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    const errorId = `state-error-${Date.now()}`;
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('StateErrorBoundary caught an error:', error, errorInfo);

    // Log state management error details
    console.error('State error details:', {
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      retryCount: this.state.retryCount,
      userAgent: navigator.userAgent,
      url: window.location.href,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });

    // Check if this is a storage-related error
    if (error.message.includes('storage') || error.message.includes('quota')) {
      this.handleStorageError(error);
    }

    this.props.onError?.(error, errorInfo);
  }

  private handleStorageError = (error: Error) => {
    console.warn('Storage error detected, attempting recovery:', error.message);

    try {
      // Clear potentially corrupted storage data
      const keysToRemove = ['hikari-cart', 'hikari-user-preferences', 'hikari-ui-state'];

      keysToRemove.forEach((key) => {
        try {
          localStorage.removeItem(key);
        } catch (e) {
          console.warn(`Failed to remove ${key}:`, e);
        }
      });

      console.log('Storage cleared, attempting recovery');
    } catch (clearError) {
      console.error('Failed to clear storage:', clearError);
    }
  };

  private handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState((prevState) => ({
        hasError: false,
        error: undefined,
        errorId: undefined,
        retryCount: prevState.retryCount + 1,
      }));
    } else {
      // Max retries reached, reload the page
      window.location.reload();
    }
  };

  private handleReset = () => {
    try {
      // Clear all application storage
      localStorage.clear();
      sessionStorage.clear();

      // Reload the page
      window.location.reload();
    } catch (error) {
      console.error('Failed to reset application state:', error);
      // Fallback to just reloading
      window.location.reload();
    }
  };

  override render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallbackComponent) {
        return this.props.fallbackComponent;
      }

      const canRetry = this.state.retryCount < this.maxRetries;

      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mx-auto mb-4">
              <svg
                className="w-8 h-8 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 text-center mb-2">
              Application Error
            </h2>

            <p className="text-gray-600 text-center mb-6">
              {canRetry
                ? 'We encountered an unexpected error. This might be a temporary issue.'
                : 'Multiple errors occurred. The application needs to be reset.'}
            </p>

            <div className="space-y-3">
              {canRetry ? (
                <>
                  <button
                    onClick={this.handleRetry}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Try Again ({this.maxRetries - this.state.retryCount} attempts left)
                  </button>

                  <button
                    onClick={this.handleReset}
                    className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Reset Application
                  </button>
                </>
              ) : (
                <button
                  onClick={this.handleReset}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Reset Application
                </button>
              )}
            </div>

            {this.state.errorId && (
              <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-600">
                <p>
                  <strong>Error ID:</strong> {this.state.errorId}
                </p>
                <p>
                  <strong>Retry Count:</strong> {this.state.retryCount}
                </p>
                {this.state.error && (
                  <p>
                    <strong>Error:</strong> {this.state.error.message}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default StateErrorBoundary;
