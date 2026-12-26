import { describe, expect, it } from "vitest";
import { registroSchema } from "@/lib/residesk-registration";

const residente = {
  tipo_documento_id: "1",
  numero_documento: "1000000",
  nombres: "Ana",
  apellidos: "Pérez",
  telefono: "",
  email: "ana@example.com",
  codigo_copropiedad: "ABCD2345",
  password: "clave",
  confirmPassword: "clave",
  autoriza_datos: true,
};

describe("Registro de residentes", () => {
  it("exige el código que entrega la administradora", () => {
    expect(registroSchema.safeParse({ ...residente, codigo_copropiedad: "" }).success).toBe(false);
    expect(registroSchema.safeParse({ ...residente, codigo_copropiedad: "   " }).success).toBe(
      false,
    );
    expect(registroSchema.safeParse(residente).success).toBe(true);
  });
  it("rechaza contraseñas distintas o de menos de 5 caracteres", () => {
    expect(registroSchema.safeParse({ ...residente, confirmPassword: "otra1" }).success).toBe(
      false,
    );
    expect(
      registroSchema.safeParse({ ...residente, password: "1234", confirmPassword: "1234" }).success,
    ).toBe(false);
  });
});
