"use client";

import { useFormStatus } from "react-dom";

type AdminSubmitButtonProps = {
  children: string;
  pendingLabel?: string;
  className?: string;
  disabled?: boolean;
};

export function AdminSubmitButton({
  children,
  pendingLabel = "Saving...",
  className = "",
  disabled = false,
}: AdminSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-disabled={disabled || pending}
      aria-live="polite"
      className={`${className} inline-flex items-center justify-center gap-2 transition-opacity disabled:cursor-wait disabled:opacity-70`}
    >
      {pending && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {pending ? pendingLabel : children}
    </button>
  );
}
