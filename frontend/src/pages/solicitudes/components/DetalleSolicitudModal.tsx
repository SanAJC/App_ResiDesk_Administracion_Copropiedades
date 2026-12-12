import { useState } from "react";
import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Status } from "@/components/common/Status";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";
import type { RequestItem } from "@/lib/residesk";

export function DetalleSolicitudModal({
  item,
  onClose,
}: {
  item: RequestItem | undefined;
  onClose: () => void;
}) {
  const { setRequests } = useDemo();
  const [reply, setReply] = useState("");
  const [note, setNote] = useState("");
  return (
    <Modal title={`${item?.id ?? ""} · ${item?.title ?? ""}`} open={!!item} onClose={onClose}>
      {item && (
        <>
          <Status>{item.status}</Status>
          <p className="text-sm leading-6">{item.description}</p>
          <Field label="Asignar a">
            <select
              className="form-select"
              onChange={() => {
                setRequests((prev) =>
                  prev.map((r) => (r.id === item.id ? { ...r, status: "En gestión" } : r)),
                );
              }}
            >
              <option>Seleccionar responsable</option>
              <option>María Alejandra · Administradora</option>
              <option>Daniel · Auxiliar</option>
            </select>
          </Field>
          <Field label="Nota interna">
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Seguimiento del caso…"
            />
          </Field>
          <Button
            variant="outline"
            disabled={!note.trim()}
            onClick={() => toast.success("Nota revisada en esta vista. No se guarda al cerrar.")}
          >
            Revisar nota
          </Button>
          <Field label="Respuesta al residente">
            <Textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Escribe la respuesta…"
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={!reply.trim()}
              onClick={() => {
                setRequests((prev) =>
                  prev.map((r) => (r.id === item.id ? { ...r, status: "Respondida" } : r)),
                );
                toast.success("Marcada como respondida en la demostración. No se envió correo.");
              }}
            >
              Registrar respuesta de ejemplo
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setRequests((prev) =>
                  prev.map((r) => (r.id === item.id ? { ...r, status: "Cerrada" } : r)),
                );
                onClose();
              }}
            >
              Cerrar solicitud
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
