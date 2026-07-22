import { NavLink } from "react-router-dom";
import { Home, Pill, HeartPulse, BarChart, User } from "lucide-react";

const navLinks = [
  { to: "/", label: "Home", icon: Home },
  { to: "/medications", label: "Meds", icon: Pill },
  { to: "/health-hub", label: "Health", icon: HeartPulse },
  { to: "/progress", label: "Progress", icon: BarChart },
  { to: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t h-16 flex justify-around items-center md:hidden">
      {navLinks.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-full h-full text-sm ${
              isActive ? "text-primary" : "text-muted-foreground"
            }`
          }
        >
          <Icon className="w-6 h-6 mb-1" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
