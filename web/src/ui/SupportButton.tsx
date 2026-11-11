// A way to reach a person, from inside the app.
//
// Where "ask for help" goes is a deployment decision, not an app fact — so the destination is
// served by the engine (`/api/session` → `brand.supportLink`, which reads LITE_SUPPORT_LINK in
// env.ts terms upstream keeps separate). With no value set the button renders nothing: a button
// that opens a dead channel reads as broken, and the upstream route this replaced must never be
// this deploy's answer.

import { useSession } from "../people/SessionGate.tsx";
import "./SupportButton.css";

export function SupportButton() {
  const link = useSession().me.brand.supportLink;
  if (!link) return null;
  return (
    <a
      className="cc-support"
      href={link}
      // Opens away from the app: a run in progress must not be navigated out from under someone.
      // `noopener` because the opened page gets a handle on this window without it.
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Ask for help — opens in a new tab"
      title="Ask for help — opens in a new tab"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {/* A speech bubble with a question mark: any help desk, not any vendor. */}
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8Z" />
        <path d="M9.75 9.5a2.25 2.25 0 1 1 3.9 1.54c-.5.53-1.15.85-1.15 1.71" />
        <circle cx="12.5" cy="15.35" r="0.2" fill="currentColor" stroke="none" />
      </svg>
    </a>
  );
}
