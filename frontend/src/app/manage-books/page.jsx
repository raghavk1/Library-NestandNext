"use client";
import { useEffect, useState } from "react";
import "./styles.css";

export default function ManageBooksPage() {
    const [books, setBooks] = useState([]);
    const [users, setUsers] = useState([]);
    const [assignments, setAssignments] = useState({});

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch("http://localhost:3000/books", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => res.json())
            .then(setBooks);

        fetch("http://localhost:3000/users", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => res.json())
            .then(setUsers);
    }, []);

    const handleAssign = (bookId) => {
        const token = localStorage.getItem("token");
        const userId = assignments[bookId];
        if (!userId) return alert("Select a user first!");

        fetch(`http://localhost:3000/books/${bookId}/assign`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ userId }),
        })
            .then((res) => res.json())
            .then(() => {
                alert("Book assigned ✅");
                window.location.reload();
            });
    };

    const handleUnassign = (bookId) => {
        const token = localStorage.getItem("token");
        fetch(`http://localhost:3000/books/${bookId}/unassign`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => res.json())
            .then(() => {
                alert("Book unassigned ❌");
                window.location.reload();
            });
    };

    return (
        <div className="manage-books">
            <h1>📚 Books Assignment</h1>
            <div className="card-grid">
                {books?.map((book) => (
                    <div key={book._id} className="card">
                        <h3>{book.title}</h3>
                        <p><strong>Author:</strong> {book.author}</p>
                        <p><strong>Genre:</strong> {book.genre}</p>
                        <p><strong>Price:</strong> ${book.price}</p>

                        {book.rentedBy ? (
                            <div className="assigned-user">
                                <p>
                                    <strong>Assigned to:</strong>{" "}
                                    {book?.rentedBy.name || "Unknown"}
                                </p>
                                <button onClick={() => handleUnassign(book._id)} className="unassign-btn">
                                    Unassign
                                </button>
                            </div>
                        ) : (
                            <div className="assign-section">
                                <select
                                    value={assignments[book._id] || ""}
                                    onChange={(e) =>
                                        setAssignments({ ...assignments, [book._id]: e.target.value })
                                    }
                                >
                                    <option value="">-- Select User --</option>
                                    {users.map((u) => (
                                        <option key={u._id} value={u._id}>
                                            {u.name} ({u.email})
                                        </option>
                                    ))}
                                </select>
                                <button onClick={() => handleAssign(book._id)} className="assign-btn">
                                    Assign
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
