import { Outlet } from "react-router-dom";
import GuestNavbar from "./GuestNavbar";

export default function GuestLayout() {
  return (
    <div className="guest-layout min-vh-100 d-flex flex-column bg-light">
      <GuestNavbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <footer className="bg-white border-top py-4 text-center text-muted small">
        © 2026 OpenCircle. Built for developers and passionate communities.
      </footer>
    </div>
  );
}
