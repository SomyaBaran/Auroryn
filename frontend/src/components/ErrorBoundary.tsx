import { Component, type ReactNode } from "react";
import { PageMessage } from "./PageMessage";

/** Shows a message instead of a blank screen if a page crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed
            ? <PageMessage text="Something went wrong on this page." showHome />
            : this.props.children;
    }
}
