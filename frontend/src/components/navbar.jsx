"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import "./navbar.css";
// import { useTheme } from "@/context/ThemeContext";
import { useUser } from "@/context/UserContext";



export default function Navbar() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { user, logoutUser } = useUser();
  // const { darkMode, toggleTheme } = useTheme();


  useEffect(() => {
    const token = localStorage.getItem("token");

    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
    logoutUser()
  };

  return (
    <nav className="navbar">
      <h2 className="logo" onClick={() => router.push("/")}>
        Library App
      </h2>

      {user ? (
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            onClick={() => router.push("/dashboard")}
            className="btn primary"
          >
            Dashboard
          </button>
          {user?.role === "admin" && (
            <button className="btn primary" onClick={() => router.push("/admin/requests")}>
              Manage Requests
            </button>

          )}
          {user?.role === "admin" && (
            <button className="btn primary" onClick={() => router.push("/admin/books")}>
              Manage Books
            </button>

          )}
          {user?.role === "admin" && (
            <button className="btn primary" onClick={() => router.push("/manage-books")}>
              Assign Books
            </button>

          )}
          {user?.role === "user" && (
            <button
              onClick={() => router.push("/requests")}
              className="btn primary"
            >
              Books
            </button>
          )}
          {user?.role === "user" && (
            <button
              onClick={() => router.push("/my-books")}
              className="btn primary"
            >
              My Books
            </button>
          )}

          <button
            onClick={() => {
              logoutUser();
              router.push("/login");
            }}
            className="btn danger"
          >
            Logout
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            onClick={() => router.push("/login")}
            className="btn primary"
          >
            Login
          </button>
          <button
            onClick={() => router.push("/signup")}
            className="btn primary"
          >
            Signup
          </button>
        </div>
      )}
    </nav>
  );
}
