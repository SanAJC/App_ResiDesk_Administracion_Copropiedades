import { Link } from "react-router-dom";

export function LandingFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-5">
      <div className="flex flex-wrap justify-between gap-3 border-t border-foreground/15 py-8 text-xs text-muted-foreground">
        <span>ResiDesk © 2026 · Colombia</span>
        <span className="flex gap-4">
          <Link to="/privacidad" className="underline">
            Privacidad
          </Link>
          <Link to="/cookies" className="underline">
            Cookies
          </Link>
        </span>
        <span>Las pantallas mostradas son ilustrativas.</span>
      </div>
    </footer>
  );
}
