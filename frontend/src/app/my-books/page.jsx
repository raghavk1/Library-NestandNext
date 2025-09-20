"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/fetch";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import "./style.css";

export default function UserBooks() {
    const { user, logoutUser } = useUser();
    const [books, setBooks] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        apiFetch("http://localhost:3000/books", token, router).then(setBooks);
    }, [router]);
    debugger
    const myBooks = books.filter((b) => b.rentedBy?._id === user._id);
    console.log(myBooks);

    return (
        <div className="dashboard">
            {/* <h1>My Books</h1> */}
            <div>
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

                <div className="low-stack">
                    {myBooks.length < 3 ? (
                        <section className="low-stack-box">
                            <span>You are Low on Stack, Let's add more Books.</span>
                            <button className="btn btn-primary" onClick={() => router.push("/requests")}>
                                Rent New Book
                            </button>
                        </section>
                    ) : (
                        <p>Enjoy your Books {user.name}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
