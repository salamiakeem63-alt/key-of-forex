import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      let friendlyMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          friendlyMessage = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'database'})`;
        }
      } catch {
        // Not JSON, keep raw message
      }

      return (
        <div className="min-h-screen bg-[#071721] text-[#eaf0ef] flex items-center justify-center px-6 py-12">
          <div className="max-w-lg w-full bg-[#0f2836] border border-[#1f3d4d] rounded-2xl p-8">
            <div className="flex items-center gap-3 text-[#ef6f64] mb-4">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-xl font-display font-bold text-[#eaf0ef]">
                Something interrupted this view
              </h2>
            </div>
            <p className="text-sm text-[#93aab4] leading-relaxed mb-6 break-words">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 bg-[#c9a24b] text-[#0e2a3a] font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-[#d9b25c] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Academy
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
