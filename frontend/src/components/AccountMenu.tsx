import { useEffect, useRef, useState } from "react";
import { Settings } from "lucide-react";

export function AccountMenu({
  username,
  role,
  onAccount,
}: {
  username: string;
  role: string;
  onAccount: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const dismissEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [open]);

  return (
    <div className="account-menu" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="avatar account-trigger"
        aria-label="Account menu"
        aria-expanded={open}
        aria-controls="account-menu-panel"
        onClick={() => setOpen((value) => !value)}
      >
        {username.slice(0, 2).toUpperCase()}
      </button>
      {open && (
        <div
          id="account-menu-panel"
          className="account-popover"
          role="group"
          aria-label="Account options"
        >
          <div className="account-popover-user">
            <strong>{username}</strong>
            <span>{role}</span>
          </div>
          <button
            type="button"
            className="account-menu-item"
            onClick={() => {
              setOpen(false);
              onAccount();
            }}
          >
            <Settings size={16} /> My account
          </button>
        </div>
      )}
    </div>
  );
}
