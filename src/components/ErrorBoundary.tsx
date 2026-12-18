import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 m3-surface">
          <div className="max-w-lg w-full rounded-3xl p-8 m3-card-low">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-error)] mb-2">
              Recovery Mode
            </p>
            <h1 className="text-xl font-bold mb-2">Something interrupted rendering</h1>
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
              }}
              className="rounded-full px-5 py-2.5 text-sm font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] cursor-pointer"
            >
              Reset to Overview
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
