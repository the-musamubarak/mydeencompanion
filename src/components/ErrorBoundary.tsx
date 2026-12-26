import { Component, type ErrorInfo, type ReactNode } from 'react';

/** If a screen ever fails, show a way back instead of a blank white page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Screen failed', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center" role="alert">
        <h1 className="text-[1.4rem] font-semibold text-foreground">This screen didn’t open</h1>
        <p className="mt-2 max-w-xs text-[0.95rem] text-muted-foreground">Your bookmarks, streak and settings are safe.</p>
        <button
          type="button"
          onClick={() => window.location.replace('/')}
          className="mt-6 h-12 rounded-full bg-primary px-6 font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
        >
          Go to Today
        </button>
      </main>
    );
  }
}
