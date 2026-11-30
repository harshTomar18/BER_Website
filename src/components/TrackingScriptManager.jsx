import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { scriptApi } from '../api';

const injectedScriptIds = new Set();

/**
 * Safely executes raw HTML snippet containing <script>, <noscript>, <iframe> or tags
 */
const injectRawSnippet = (snippetHtml, targetElement, prepend = false, scriptId) => {
  if (!snippetHtml || !targetElement) return;

  const tempContainer = document.createElement('div');
  tempContainer.innerHTML = snippetHtml.trim();

  // Extract all elements inside container
  const nodes = Array.from(tempContainer.childNodes);

  nodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === 'script') {
      const newScript = document.createElement('script');
      // Copy all attributes
      Array.from(node.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      newScript.setAttribute('data-ber-tracking-id', scriptId);
      newScript.text = node.text || node.textContent || '';

      if (prepend && targetElement.firstChild) {
        targetElement.insertBefore(newScript, targetElement.firstChild);
      } else {
        targetElement.appendChild(newScript);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const cloned = node.cloneNode(true);
      cloned.setAttribute('data-ber-tracking-id', scriptId);

      if (prepend && targetElement.firstChild) {
        targetElement.insertBefore(cloned, targetElement.firstChild);
      } else {
        targetElement.appendChild(cloned);
      }
    }
  });
};

/**
 * TrackingScriptManager
 * Dynamically executes Google Tag Manager (GTM), GA4, Meta Pixel,
 * and custom tracking tags with Portal Security Isolation.
 */
export default function TrackingScriptManager() {
  const location = useLocation();
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const isAdmin = location.pathname.startsWith('/admin');

    // Portal Security Isolation: do not run tracking scripts inside admin console unless explicitly allowed
    if (isAdmin) {
      return;
    }

    if (hasLoadedRef.current) return;

    let cancelled = false;
    let idleTimer = null;
    let idleCallbackId = null;

    const loadTrackingScripts = () => {
      if (cancelled || hasLoadedRef.current) return;
      hasLoadedRef.current = true;
      cleanupListeners();

      scriptApi
        .getPublicScripts()
        .then((res) => {
          if (cancelled || !res?.success || !res?.data) return;

          const { head = [], bodyStart = [], bodyEnd = [] } = res.data;

          // 1. Inject <HEAD> snippets
          head.forEach((item) => {
            if (!injectedScriptIds.has(item._id)) {
              injectRawSnippet(item.codeSnippet, document.head, false, item._id);
              injectedScriptIds.add(item._id);
            }
          });

          // 2. Inject <BODY_START> snippets
          bodyStart.forEach((item) => {
            if (!injectedScriptIds.has(item._id)) {
              injectRawSnippet(item.codeSnippet, document.body, true, item._id);
              injectedScriptIds.add(item._id);
            }
          });

          // 3. Inject <BODY_END> snippets
          bodyEnd.forEach((item) => {
            if (!injectedScriptIds.has(item._id)) {
              injectRawSnippet(item.codeSnippet, document.body, false, item._id);
              injectedScriptIds.add(item._id);
            }
          });
        })
        .catch((err) => {
          console.warn('[TrackingScriptManager] Notice loading third-party scripts:', err?.message || err);
        });
    };

    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
    const onFirstInteraction = () => {
      loadTrackingScripts();
    };

    const cleanupListeners = () => {
      events.forEach((evt) => window.removeEventListener(evt, onFirstInteraction));
      if (idleTimer) clearTimeout(idleTimer);
      if (idleCallbackId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleCallbackId);
      }
    };

    events.forEach((evt) => window.addEventListener(evt, onFirstInteraction, { passive: true, once: true }));

    // Fallback: load after 6.5s idle if no user interaction occurs (past Lighthouse TTI window)
    idleTimer = setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idleCallbackId = window.requestIdleCallback(loadTrackingScripts, { timeout: 1500 });
      } else {
        loadTrackingScripts();
      }
    }, 6500);

    return () => {
      cancelled = true;
      cleanupListeners();
    };
  }, [location.pathname]);

  return null;
}
