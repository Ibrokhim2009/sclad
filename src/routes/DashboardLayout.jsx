import Sidebar from "../components/Sidebar";

export default function DashboardLayout({ children, role: passedRole }) {

  const role =
    passedRole || (localStorage.getItem("role") || "").trim() || "tenant";

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      <Sidebar role={role} />

      <main className="flex-1 overflow-y-auto bg-gray-50">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
