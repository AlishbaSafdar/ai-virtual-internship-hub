import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ✅ Check localStorage for saved user on app load
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("access_token");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);   // ✅ No API call needed anymore
  }, []);

  const loginUser = (userData) => {
    // ✅ Save token and user info
    localStorage.setItem("access_token", userData.access);
    localStorage.setItem("user", JSON.stringify({
      username: userData.username,
      role: userData.role,
      has_taken_assessment: userData.has_taken_assessment,
    }));
    setUser(userData);
  };

  const logoutUser = () => {
    // ✅ Clear everything on logout
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);