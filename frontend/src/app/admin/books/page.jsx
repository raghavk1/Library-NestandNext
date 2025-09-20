"use client";
import { useEffect, useState } from "react";
import { useUser } from "@/context/UserContext";
import "./style.css";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/fetch";

export default function ManageBooks() {
    const { user } = useUser();
    const [books, setBooks] = useState([]);
    const [form, setForm] = useState({ title: "", author: "", genre: "", price: "" });
    const [bookToDelete, setBookToDelete] = useState(null); // track which book to confirm delete
    const router = useRouter();

    // ✅ Load all books
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        apiFetch("http://localhost:3000/books", token, router)
            .then(setBooks)
            .catch((err) => console.error("Error fetching books:", err));
    }, [router]);

    // ✅ Handle input changes
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // ✅ Add a book
    const addBook = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        const body = { ...form, price: parseFloat(form.price) };

        const newBook = await apiFetch("http://localhost:3000/books", token, router, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        setBooks([...books, newBook]);
        setForm({ title: "", author: "", genre: "", price: "" });
    };

    // ✅ Open modal
    const confirmDelete = (book) => {
        setBookToDelete(book);
    };

    // ✅ Delete book
    const handleDelete = async () => {
        if (!bookToDelete) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        await apiFetch(`http://localhost:3000/books/${bookToDelete._id}`, token, router, {
            method: "DELETE",
        });

        setBooks(books.filter((b) => b._id !== bookToDelete._id));
        setBookToDelete(null);
    };

    return (
        <div className="manage-books-page">
            <h1>📚 Manage Books</h1>

            {/* Add Book Form */}
            <h2>Add a Book</h2>
            <div className="form-card">
                <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={form.title}
                    onChange={handleChange}
                />
                <input
                    type="text"
                    name="author"
                    placeholder="Author"
                    value={form.author}
                    onChange={handleChange}
                />
                <input
                    type="text"
                    name="genre"
                    placeholder="Genre"
                    value={form.genre}
                    onChange={handleChange}
                />
                <input
                    type="number"
                    name="price"
                    placeholder="Price"
                    value={form.price}
                    onChange={handleChange}
                />
                <button onClick={addBook}>Add Book</button>
            </div>

            {/* Available Books */}
            <h2>Available Books</h2>
            <div className="card-grid-container">
                <div className="card-grid">
                    {books?.map((book) => (
                        <div key={book._id} className="card">
                            <h3>{book.title}</h3>
                            <p>Author: {book.author}</p>
                            <p>Genre: {book.genre}</p>
                            <p>Price: 💲{book.price}</p>
                            <button className="delete-btn" onClick={() => confirmDelete(book)}>
                                ❌ Remove
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Confirmation Modal */}
            {bookToDelete && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>⚠️ Confirm Delete</h3>
                        <p>
                            Are you sure you want to remove <b>{bookToDelete.title}</b>?
                        </p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setBookToDelete(null)}>
                                Cancel
                            </button>
                            <button className="confirm-btn" onClick={handleDelete}>
                                Yes, Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
