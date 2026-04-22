import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import "./styles/index.css";
import { ErrorBoundary } from "./app/components/ErrorBoundary";
import { initAnalytics, initAppCheck } from "./app/firebase";

function installSafeDomPatch() {
  if (typeof window === "undefined") return;

  const marker = "__leveldaySafeDomPatchInstalled" as const;
  const win = window as Window & { [key: string]: boolean | undefined };
  if (win[marker]) return;
  win[marker] = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (!child || child.parentNode !== this) {
      return child;
    }

    try {
      return originalRemoveChild.call(this, child) as T;
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotFoundError") {
        return child;
      }
      throw error;
    }
  };
}

installSafeDomPatch();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

void initAnalytics();
void initAppCheck();
