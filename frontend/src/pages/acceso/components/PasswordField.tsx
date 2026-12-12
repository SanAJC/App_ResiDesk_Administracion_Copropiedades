import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PasswordField({
  confirm = false,
  registration = false,
}: {
  confirm?: boolean;
  registration?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const label = confirm ? "Confirmar contraseña" : "Contraseña";
  return (
    <label className="auth-field">
      <span>{label}</span>
      <div className="auth-password">
        <Input
          name={confirm ? "confirmPassword" : "password"}
          type={visible ? "text" : "password"}
          required
          maxLength={128}
          minLength={registration ? 8 : 1}
          autoComplete={registration ? "new-password" : "current-password"}
          placeholder={
            confirm
              ? "Repite tu contraseña"
              : registration
                ? "Mínimo 8 caracteres"
                : "Tu contraseña"
          }
        />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          aria-label={`${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
          title={`${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </label>
  );
}
