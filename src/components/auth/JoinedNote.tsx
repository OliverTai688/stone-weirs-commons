"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MailCheck, MailX } from "lucide-react";
import { useI18n } from "@/i18n/client";

const noChanges = () => () => {};
function joinedHere() {
  try { return Boolean(localStorage.getItem("demo_session")); } catch { return false; }
}

/** Takes `?mail=` out of the address once the page has used it, so reloading or sharing it doesn't say it again. */
export function SayMailOnce() {
  useEffect(dropMail, []);
  return null;
}
function dropMail() {
  const url = new URL(location.href);
  if (!url.searchParams.has("mail")) return;
  url.searchParams.delete("mail");
  // null (not history.state) lets the router take over the new address
  history.replaceState(null, "", url.pathname + url.search + url.hash);
}

/** For people sent back here after signing up: says it worked, and what happened to the welcome email (`?mail=`). */
export function JoinedNote() {
  const { joined } = useI18n().t.join;
  const param = useSearchParams().get("mail");
  const [mail, setMail] = useState(param);
  // The page they left to sign up is kept and shown again, so the answer can arrive after the first render
  if (param && param !== mail) setMail(param);
  const dropping = useRef(false);
  useEffect(() => {
    if (param) {
      dropping.current = true;
      dropMail();
    } else if (dropping.current) dropping.current = false;
    // Back on this page later, by another way: it has been said
    else setMail(null);
  }, [param]);
  // Someone who opens a link shared from here hasn't signed up
  const here = useSyncExternalStore(noChanges, joinedHere, () => false);
  if (!mail || !here) return null;
  const sent = mail === "sent";
  const Icon = sent ? MailCheck : MailX;
  return (
    <p role="status" className="mb-4 flex items-start gap-2 text-sm font-medium text-navy">
      <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${sent ? "text-tide" : "text-coral"}`} />
      {sent ? joined.sent : mail === "recipient_limit" ? joined.already : joined.notSent}
    </p>
  );
}
