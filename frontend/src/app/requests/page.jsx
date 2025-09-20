"use client";
import { useUser } from "@/context/UserContext";
import { useEffect, useState } from "react";
import "./style.css";
import { apiFetch } from "@/lib/fetch";
import { useRouter } from "next/navigation";

export default function RequestsPage() {
  const { user } = useUser();
  const [books, setBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const router = useRouter();


  useEffect(() => {
    const token = localStorage.getItem("token");

    // Fetch available books
    apiFetch("http://localhost:3000/books/available", token, router)
      .then(setBooks);

    // Fetch my requests
    apiFetch("http://localhost:3000/requests/my", token, router)
      .then(setRequests);
  }, []);

  const handleRequest = async (bookId, type) => {
    const confirmAction = window.confirm(
      type === "return"
        ? "Are you sure you want to return this book?"
        : "Do you want to request this book?"
    );

    if (!confirmAction) return;

    const token = localStorage.getItem("token");

    try {
      const newRequest = await apiFetch("http://localhost:3000/requests", token, router, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, type }),
      });

      if (type === "return") {
        // ✅ Just update the request list
        setRequests((prev) =>
          prev.map((r) =>
            r.bookId._id === bookId ? { ...r, ...newRequest } : r
          )
        );
      } else {
        // ✅ Rent request → remove from available + add request
        setBooks((prev) => prev.filter((b) => b._id !== bookId));
        setRequests((prev) => [...prev, newRequest]);
      }
    } catch (err) {
      console.error("Request failed:", err);
      alert("Something went wrong. Please try again.");
    }
  };


  return (
    <div className="requests-page">
      <h1>📚 Available Books</h1>

      <div className="card-grid-container">
        <div className="card-grid">
          {books.map((book) => (
            <div key={book._id} className="card">
              <h3>{book.title}</h3>
              <p>Author: {book.author}</p>
              <p>Price: {book.price}</p>
              <button
                className="btn rent"
                onClick={() => handleRequest(book._id, "rent")}
              >
                Request Rent
              </button>
            </div>
          ))}
        </div>
      </div>

      <br />

      <h2>📋 Books Requested</h2>
      <div className="requests-grid">
        {requests?.map((req) => (
          <div key={req._id} className="request-card">
            <h3>{req.bookId.title}</h3>
            <p>
              <b>Type:</b> {req.type.toUpperCase()}
            </p>
            <p>
              <b>Author:</b> {req.bookId.author}
            </p>
            <p className={`status ${req.status}`}>Status: {req.status}</p>

            {req.type === "rent" && req.status === "approved" && (
              <button
                className="btn return"
                onClick={() => handleRequest(req.bookId._id, "return")}
              >
                Return Book
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
