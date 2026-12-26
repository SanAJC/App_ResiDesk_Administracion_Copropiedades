import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Campo } from "./Campo";

type Props = ComponentProps<"input"> & {
  label: string;
  error?: string | undefined;
};

export function PasswordField({ label, error, ...input }: Props) {
  const [visible, setVisible] = useState(false);
  const accion = `${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`;

  return (
    <Campo label={label} error={error}>
      <div className="auth-password">
        <Input {...input} type={visible ? "text" : "password"} maxLength={72} />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          aria-label={accion}
          title={accion}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </Campo>
  );
}
