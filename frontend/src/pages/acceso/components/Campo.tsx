import type { ReactNode } from "react";

export function Campo({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      {children}
      {error && (
        <small role="alert" className="!text-destructive">
          {error}
        </small>
      )}
    </label>
  );
}
