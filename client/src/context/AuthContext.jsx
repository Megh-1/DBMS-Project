import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../api/axios";

const AuthContext = createContext(null);

const getGuestUser = () => ({
  id: "guest-session",
  email: "guest@portal.local",
  role: "GUEST",
  profile: { name: "Guest User" },
});

const normalizeUser = (rawUser) => {
  if (!rawUser) return null;
  if (rawUser.profile) return rawUser;

  const profile =
    rawUser.student ||
    rawUser.faculty ||
    rawUser.stationMentor ||
    rawUser.admin ||
    null;

  return {
    id: rawUser.id,
    email: rawUser.email,
    role: rawUser.role,
    isActive: rawUser.isActive,
    emailVerified: rawUser.emailVerified,
    profile,
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [guestToken, setGuestToken] = useState(
    localStorage.getItem("guestToken"),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    const savedGuestToken = localStorage.getItem("guestToken");

    if (token && savedUser) {
      setUser(normalizeUser(JSON.parse(savedUser)));
      // Verify token is still valid
      authAPI
        .getProfile()
        .then((res) => {
          const normalizedUser = normalizeUser(res.data.user);
          setUser(normalizedUser);
          localStorage.setItem("user", JSON.stringify(normalizedUser));
        })
        .catch(() => {
          logout();
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (savedGuestToken) {
      setGuestToken(savedGuestToken);
      setUser(getGuestUser());
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { user: rawUserData, token } = response.data;
    const userData = normalizeUser(rawUserData);

    localStorage.removeItem("guestToken");
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setGuestToken(null);
    setUser(userData);

    return userData;
  };

  const register = async (data) => {
    const response = await authAPI.register(data);
    const { user: rawUserData, token } = response.data;
    const userData = normalizeUser(rawUserData);

    localStorage.removeItem("guestToken");
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setGuestToken(null);
    setUser(userData);

    return userData;
  };

  const continueAsGuest = () => {
    const nextToken = window.crypto?.randomUUID?.() || `guest-${Date.now()}`;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.setItem("guestToken", nextToken);

    setGuestToken(nextToken);
    setUser(getGuestUser());

    return nextToken;
  };

  const exitGuest = () => {
    localStorage.removeItem("guestToken");
    setGuestToken(null);

    if (user?.role === "GUEST") {
      setUser(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("guestToken");
    setGuestToken(null);
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    continueAsGuest,
    exitGuest,
    loading,
    isAuthenticated: !!user && user.role !== "GUEST",
    isGuest: !!guestToken && user?.role === "GUEST",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
