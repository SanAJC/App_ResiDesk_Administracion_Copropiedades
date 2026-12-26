// El navegador avisa una sola vez que la app se puede instalar, a veces antes de que
// cargue la landing: por eso se captura desde el arranque.
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let evento: InstallEvent | null = null;
let recienInstalada = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((oyente) => oyente());

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  evento = e as InstallEvent;
  avisar();
});
window.addEventListener("appinstalled", () => {
  evento = null;
  recienInstalada = true;
  avisar();
});

export function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export const puedeInstalar = () => evento !== null;

export const estaInstalada = () =>
  recienInstalada || window.matchMedia?.("(display-mode: standalone)").matches === true;

export async function instalar() {
  if (!evento) return;
  await evento.prompt();
  await evento.userChoice;
  // El evento solo sirve una vez
  evento = null;
  avisar();
}
