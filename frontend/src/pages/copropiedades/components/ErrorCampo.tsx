export function ErrorCampo({ texto }: { texto?: string | undefined }) {
  if (!texto) return null;
  return (
    <small role="alert" className="text-destructive">
      {texto}
    </small>
  );
}
