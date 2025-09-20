"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/fetch";
import { useRouter } from "next/navigation";
import "./style.css";

export default function UserDashboard({ user }) {
    const [books, setBooks] = useState([]);
    const [requests, setRequests] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        const fetchData = async () => {
            const booksData = await apiFetch("http://localhost:3000/books", token, router);
            const requestsData = await apiFetch("http://localhost:3000/requests/my", token, router);

            setBooks(booksData);
            setRequests(requestsData);
        };
        fetchData();
    }, [router]);

    // ✅ Fix: use user._id, not user.userId
    const myBooks = books.filter((b) => b.rentedBy?._id === user.userId);
    const myRequests = requests.length ? requests?.filter((r) => r.userId?._id === user.userId) : []

    return (
        <div className="user-dashboard">
            {/* Quick Stats */}
            <div className="stats-cards">
                <div className="stat-card">📚 Borrowed Books: {myBooks.length}</div>
                <div className="stat-card">📩 My Requests: {myRequests.length}</div>
                <div className="stat-card">✅ Approved: {myRequests.filter(r => r.status === "approved").length}</div>
                <div className="stat-card">⏳ Pending: {myRequests.filter(r => r.status === "pending").length}</div>
            </div>

            {/* My Books Section */}
            <section>
                <h2>📖 My Books</h2>
                {myBooks.length > 0 ? (
                    <div className="card-grid">
                        {myBooks.map((book) => (
                            <div key={book._id} className="card my-book">
                                <h3>{book.title}</h3>
                                <p>Author: {book.author}</p>
                                <p>Genre: {book.genre}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>No books assigned yet.</p>
                )}
            </section>

            {/* Low Stack Section */}
            <div className="low-stack">
                {myBooks.length < 3 ? (
                    <section className="low-stack-box">
                        <span>You are Low on Stack, Let's add more Books.</span>
                        <button
                            className="btn btn-primary"
                            onClick={() => router.push("/requests")}
                        >
                            Rent New Book
                        </button>
                    </section>
                ) : (
                    <p>Enjoy your Books {user.name}</p>
                )}
            </div>
        </div>
    );
}
