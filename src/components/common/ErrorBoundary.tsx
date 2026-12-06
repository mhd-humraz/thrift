import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F3ED] text-[#101010] flex items-center justify-center p-6">
          <div className="max-w-md w-full border-2 border-[#101010] bg-white p-8 brutal-shadow">
            <p className="font-mono text-xs uppercase tracking-widest text-[#DC2626] mb-2">
              System Error
            </p>
            <h1 className="font-display text-3xl uppercase mb-3">Something Broke</h1>
            <p className="text-sm text-[#737373] mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-3 bg-[#101010] text-[#F5F3ED] font-heading text-sm uppercase tracking-wider hover:bg-[#2455FF] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
