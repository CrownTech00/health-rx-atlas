import { useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import BottomNav from "./BottomNav";
import { useApp } from "@/context/AppContext";
import { Toaster } from "@/components/ui/sonner";
import { NotificationSimulation } from "@/components/notifications/NotificationSimulation";

export default function Layout() {
  const { user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onboarded = localStorage.getItem('onboarded');
    if (user && !onboarded && location.pathname !== '/onboarding') {
      navigate('/onboarding');
    }
  }, [user, navigate, location.pathname]);
  
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="pb-20 md:pb-0">
        <Outlet />
      </main>
      <BottomNav />
      <Toaster richColors />
      <NotificationSimulation />
    </div>
  );
}
