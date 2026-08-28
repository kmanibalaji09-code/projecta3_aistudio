import { createContext, useContext, useState, type ReactNode } from "react";
import type { User } from "../types";
import { loginApi, registerApi } from "../services/apiClient";

interface AppContextValue {
  user: User | null;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
  switchRole: () => void;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: "DEVELOPER" | "CUSTOMER") => Promise<User>;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("a3_user");
    return saved ? (JSON.parse(saved) as User) : null;
  });

  const toggleDrawer = () => setDrawerOpen((prev) => !prev);

  const switchRole = () => {
    if (!user) return;
    const newRole = user.role === "DEVELOPER" ? "CUSTOMER" : "DEVELOPER";
    const updatedUser: User = {
      ...user,
      id: newRole === "DEVELOPER" ? "dev-1" : "cust-1",
      name: newRole === "DEVELOPER" ? "Jordan Diaz" : "Sam Rivera",
      email: newRole === "DEVELOPER" ? "jordan.diaz@company.internal" : "sam.rivera@example.com",
      role: newRole,
      avatarInitials: newRole === "DEVELOPER" ? "JD" : "SR",
    };
    setUser(updatedUser);
    localStorage.setItem("a3_user", JSON.stringify(updatedUser));
  };

  const login = async (email: string, password: string) => {
    const apiUser = await loginApi(email, password);
    const user = {
      ...apiUser,
      avatarInitials: apiUser.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };
    setUser(user);
    localStorage.setItem("a3_user", JSON.stringify(user));
    return user;
  };

  const register = async (name: string, email: string, password: string, role: "DEVELOPER" | "CUSTOMER") => {
    const apiUser = await registerApi(name, email, password, role);
    const user = { ...apiUser, avatarInitials: name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() };
    setUser(user);
    localStorage.setItem("a3_user", JSON.stringify(user));
    return user;
  };

  const logout = () => {
    localStorage.removeItem("a3_access_token");
    localStorage.removeItem("a3_user");
    setUser(null);
    setDrawerOpen(false);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        drawerOpen,
        setDrawerOpen,
        toggleDrawer,
        switchRole,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
