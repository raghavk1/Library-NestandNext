"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/fetch";
import "./style.css";
import AdminDashboard from "./adminDashboard";
import UserDashboard from "./userDashboard";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const profile = await apiFetch(
          "http://localhost:3000/auth/profile",
          token,
          router
        );
        setUser(profile);

        if (profile.role === "admin") {
          const usersData = await apiFetch(
            "http://localhost:3000/users",
            token,
            router
          );
          setUsers(usersData);
        }

        const booksData = await apiFetch(
          "http://localhost:3000/books",
          token,
          router
        );
        setBooks(booksData);
        console.log(booksData);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [router]);

  if (!user) return <p>Loading...</p>;

  const myBooks = books.length ? books.filter((b) => b.rentedBy?._id === user.userId) : [];

  return (
    <div className="dashboard">
      <h1>Welcome {user.name} 👋</h1>
      {user.role === "admin" ? (
        <AdminDashboard user={user} />
      ) : (
        <UserDashboard user={user} />
      )}
    </div>
  );
}
