import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  label?: string;
}
interface State {
  hasError: boolean;
}

/** Keeps one broken game from taking down the whole cozy world. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("clav caught an error:", error, info.componentStack);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] grid place-items-center p-6 text-center">
          <div className="bg-cream border-4 border-ink shadow-pixel p-6 max-w-sm">
            <div className="text-4xl mb-3" aria-hidden>
              🍂
            </div>
            <h2 className="font-pixel text-[0.8rem] mb-2">a leaf fell loose</h2>
            <p className="text-lg mb-4 text-ink/80">
              Something hiccuped in {this.props.label ?? "this part of the garden"}.
              Nothing's lost — let's try again.
            </p>
            <button
              onClick={this.reset}
              className="font-pixel text-[0.7rem] bg-meadow text-cream border-4 border-meadow-deep shadow-pixel px-4 py-2"
            >
              try again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
