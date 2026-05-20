import { useState } from "react";
import Dashboard from "../pages/Dashboard";
import Scanner from "../pages/Scanner";
import Reports from "../pages/Reports";


export default function App() {
  const [page, setPage] = useState("dashboard");
  return (
    <>
      {/* Your Navbar calls setPage() */}
      {page === "dashboard" && <Dashboard/>}
      {page === "scanner"   && <Scanner/>}
      {page === "reports"   && <Reports/>}
    </>
  );
}