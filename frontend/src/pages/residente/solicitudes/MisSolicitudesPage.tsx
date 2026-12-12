import { useState } from "react";
import { MessageSquare, Plus } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Status } from "@/components/common/Status";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";

export function MisSolicitudesPage() {
  const { requests, setRequests } = useDemo();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="resident-page-heading">
        <h1>Mis solicitudes</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Nueva solicitud
        </Button>
      </div>
      <div className="resident-list">
        {requests
          .filter((r) => r.property === "alameda" && r.unit === "T2-504")
          .map((r) => (
            <article className="resident-list-item" key={r.id}>
              <span className="resident-list-icon">
                <MessageSquare />
              </span>
              <div>
                <h2>{r.title}</h2>
                <p>{r.description}</p>
                <small>
                  {r.id} · {r.category}
                </small>
              </div>
              <Status>{r.status}</Status>
            </article>
          ))}
      </div>
      <Modal title="Nueva solicitud" open={open} onClose={() => setOpen(false)}>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setRequests((prev) => [
              ...prev,
              {
                id: `PQ-${String(88 + prev.length).padStart(4, "0")}`,
                title: String(f.get("title")),
                category: String(f.get("category")),
                description: String(f.get("description")),
                property: "alameda",
                unit: "T2-504",
                status: "Radicada",
              },
            ]);
            setOpen(false);
            toast.success("Solicitud de ejemplo recibida. No se envió correo.");
          }}
        >
          <Field label="Categoría">
            <select name="category" className="form-select">
              {["Petición", "Queja", "Reclamo", "Sugerencia", "Reporte de daño"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Asunto">
            <Input name="title" required />
          </Field>
          <Field label="¿Qué ocurrió?">
            <Textarea name="description" required rows={4} />
          </Field>
          <Field label="Fotos adjuntas">
            <Input type="file" accept="image/*" multiple />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" required />
            Autorizo el tratamiento de mis datos para atender esta solicitud.
          </label>
          <Button type="submit">Enviar solicitud de ejemplo</Button>
        </form>
      </Modal>
    </>
  );
}
