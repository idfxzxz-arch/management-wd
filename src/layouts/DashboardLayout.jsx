import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getCurrentUser } from "../utils/auth";

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const user = getCurrentUser();

  return (
    <div className="flex min-h-screen bg-slate-50/90 text-slate-900 overflow-x-hidden selection:bg-blue-600 selection:text-white">
      <Sidebar user={user} open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col lg:ml-72 transition-all duration-300">
        <Navbar user={user} onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
