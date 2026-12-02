import { useEffect, useState } from "react";
import "./PortfolioPreloader.css";

const MIN_VISIBLE_MS = 1100;
const MAX_WAIT_MS = 1500;
const FADE_OUT_MS = 420;

export default function PortfolioPreloader() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const startedAt = performance.now();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const minimumVisibleMs = prefersReducedMotion ? 300 : MIN_VISIBLE_MS;
    let hideQueued = false;
    let hideTimer;
    let fallbackTimer;
    let removeTimer;
    let readinessObserver;

    function beginExit() {
      setExiting(true);
      removeTimer = window.setTimeout(
        () => setVisible(false),
        prefersReducedMotion ? 0 : FADE_OUT_MS
      );
    }

    function queueExit() {
      if (hideQueued) return;
      hideQueued = true;
      readinessObserver?.disconnect();
      window.removeEventListener("load", maybeQueueExit);
      const remaining = Math.max(
        0,
        minimumVisibleMs - (performance.now() - startedAt)
      );
      hideTimer = window.setTimeout(beginExit, remaining);
    }

    function maybeQueueExit() {
      const appStillLoading = document.querySelector(
        "#root .page-status .loader-ring"
      );
      if (document.readyState === "complete" && !appStillLoading) {
        queueExit();
      }
    }

    const root = document.getElementById("root");
    if (root) {
      readinessObserver = new MutationObserver(maybeQueueExit);
      readinessObserver.observe(root, { childList: true, subtree: true });
    }

    window.addEventListener("load", maybeQueueExit, { once: true });
    maybeQueueExit();
    fallbackTimer = window.setTimeout(
      queueExit,
      prefersReducedMotion ? 700 : MAX_WAIT_MS
    );

    return () => {
      window.removeEventListener("load", maybeQueueExit);
      readinessObserver?.disconnect();
      window.clearTimeout(hideTimer);
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`portfolio-preloader${exiting ? " is-exiting" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="portfolio-preloader__content">
        <div className="portfolio-preloader__emblem" aria-hidden="true">
          <span className="portfolio-preloader__ring-glow" />
          <span className="portfolio-preloader__ring" />
          <span className="portfolio-preloader__initials">
            <span>N</span>
            <span>E</span>
          </span>
        </div>

        <div className="portfolio-preloader__name">
          <span>NAHOM</span>
          <span>ESHETU</span>
        </div>

        <div className="portfolio-preloader__subtitle">
          <span aria-hidden="true" />
          <p>Full-Stack Developer</p>
          <span aria-hidden="true" />
        </div>

        <div className="portfolio-preloader__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <p className="portfolio-preloader__message">Loading Portfolio...</p>
      </div>
    </div>
  );
}
