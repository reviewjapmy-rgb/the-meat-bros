import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="hub-canvas-grid hub-safe-pad flex min-h-[100svh] items-center justify-center">
          <div className="w-full max-w-[380px] rounded-3xl bg-white p-6 text-center shadow-[0_14px_34px_rgba(17,17,17,0.08)] ring-1 ring-black/[0.06]">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#9B1414]">
              THE MEAT BROS
            </p>
            <h1 className="mt-1 text-[18px] font-extrabold tracking-[-0.02em] text-[#141416]">
              Something went wrong
            </h1>
            <p className="mt-1.5 text-[13px] text-[#52525B]">
              Please reload the page to see the latest weekly steak batch.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="hub-obsidian-gradient mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-2xl px-5 text-[13.5px] font-bold text-white"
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
