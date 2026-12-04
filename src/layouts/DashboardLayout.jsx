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
    <div className="min-h-screen bg-[#eef2fc] text-slate-900 selection:bg-[var(--accent)] selection:text-white lg:p-4 xl:p-5">
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px] bg-white overflow-x-clip lg:min-h-[calc(100vh-2rem)] xl:min-h-[calc(100vh-2.5rem)] lg:rounded-[28px] lg:shadow-[0_24px_65px_-15px_rgba(15,35,95,0.12)] lg:border lg:border-white/80">
        <Sidebar user={user} open={open} onClose={() => setOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col bg-white transition-all duration-300 lg:rounded-r-[28px]">
          <Navbar user={user} onMenu={() => setOpen(true)} />
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-4 sm:px-7 sm:py-5 lg:px-9 lg:py-6">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
