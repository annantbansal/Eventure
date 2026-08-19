import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(false);
  const [role, setRole] = useState("student");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setUser(true);

    const savedRole = localStorage.getItem("role");
    if (savedRole) setRole(savedRole);
  }, []);

  const loginuser = (token, newRole) => {
        localStorage.setItem("token", token);
        localStorage.setItem("role", newRole);
        setUser(true);
        setRole(newRole);
  };

  const logoutuser = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setUser(false);
  };

  return (
    <AuthContext.Provider
      value={{ loginuser, role, logoutuser, user, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
