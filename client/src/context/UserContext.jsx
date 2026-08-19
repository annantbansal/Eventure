import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AuthContext } from "./AuthContext";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const { user, role } = useContext(AuthContext);

  const [name, setName] = useState("");
  const [profile, setProfile] = useState({});
  const [loadingProfile, setLoadingProfile] = useState(true);

  const fetchUserDetails = async (token) => {
    try {
      const result = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/fetch`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (result.data.success) setName(result.data.name);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProfile = async () => {
    try {
      setLoadingProfile(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      if (role === "student") {
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/auth/fetch/profile`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (data.success) setProfile(data.student);
      }

      if (role === "club") {
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/profile`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (data.success) setProfile(data.club);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch profile");
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) fetchUserDetails(token);
  }, [user]);

  useEffect(() => {
    if (user) fetchProfile();
  }, [user, role]);

  return (
    <UserContext.Provider
      value={{
        name,
        profile,
        setProfile,
        refreshProfile: fetchProfile,
        loadingProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
