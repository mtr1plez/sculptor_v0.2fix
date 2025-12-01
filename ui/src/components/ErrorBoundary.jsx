import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Error Boundary - ловит ошибки React и показывает fallback UI
 * Предотвращает полный краш приложения
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({ 
      hasError: false, 
      error: null,
      errorInfo: null 
    });
    // Reload page to fully reset state
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen bg-gray-950 flex items-center justify-center text-white">
          <div className="max-w-md text-center">
            <AlertCircle size={64} className="mx-auto mb-4 text-red-500" />
            <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
            <p className="text-gray-400 mb-4">
              The application encountered an error. Try refreshing the page.
            </p>
            
            {this.state.error && (
              <div className="bg-gray-900 p-4 rounded mb-4 text-left">
                <p className="text-sm text-red-400 font-mono">
                  {this.state.error.toString()}
                </p>
              </div>
            )}
            
            <button
              onClick={this.handleReset}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded mx-auto transition-colors"
            >
              <RefreshCw size={20} />
              Reload Application
            </button>
            
            <p className="text-xs text-gray-500 mt-4">
              If the problem persists, check the browser console (F12)
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}