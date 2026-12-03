import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SQL Theatre boundary caught error:', error, info);
  }

  private handleRecover = () => {
    this.setState({ hasError: false, message: '' });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="h-full w-full flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="max-w-lg w-full rounded-xl border border-[var(--accent-rose)]/50 bg-[var(--bg-card)] p-6 space-y-4 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--accent-rose)]/15 text-[var(--accent-rose)] shrink-0">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div className="space-y-1 min-w-0">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {this.props.title ?? 'Display Interrupted'}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                SQL Theatre encountered an unexpected issue while rendering this view. No curriculum
                data was lost.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-mono-code text-xs text-[var(--accent-rose)] break-words">
            {this.state.message}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={this.handleRecover}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-sm font-medium text-[var(--accent-teal)] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recover View</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
