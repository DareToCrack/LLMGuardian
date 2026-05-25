import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In production, send to error tracking service
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex flex-col items-center justify-center min-h-64 p-8 text-center">
        <div
          className="flex items-center justify-center w-12 h-12 rounded-xl mb-4"
          style={{ background: 'var(--red-dim)', border: '1px solid var(--red-border)' }}
        >
          <AlertTriangle size={20} style={{ color: 'var(--red)' }} />
        </div>
        <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Something went wrong
        </div>
        <div className="text-xs mb-4 max-w-xs" style={{ color: 'var(--text-muted)' }}>
          {this.state.error?.message || 'An unexpected error occurred in this component.'}
        </div>
        <button
          onClick={() => this.setState({ hasError: false, error: null })}
          className="btn btn-secondary btn-sm flex items-center gap-1.5"
        >
          <RefreshCw size={12} /> Try Again
        </button>
      </div>
    );
  }
}
