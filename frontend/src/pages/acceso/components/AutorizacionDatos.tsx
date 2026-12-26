import { forwardRef, type InputHTMLAttributes } from "react";
import { Link } from "react-router-dom";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { error?: string | undefined };

export const AutorizacionDatos = forwardRef<HTMLInputElement, Props>(
  ({ error, ...props }, ref) => (
    <div className="auth-field">
      <label className="flex items-start gap-2 text-sm">
        <input ref={ref} type="checkbox" className="mt-1 h-4 w-4 shrink-0" {...props} />
        <span>
          Autorizo el tratamiento de mis datos personales según la{" "}
          <Link to="/privacidad" target="_blank" className="underline">
            Política de privacidad
          </Link>{" "}
          (Ley 1581 de 2012).
        </span>
      </label>
      {error && (
        <small role="alert" className="!text-destructive">
          {error}
        </small>
      )}
    </div>
  ),
);
AutorizacionDatos.displayName = "AutorizacionDatos";
