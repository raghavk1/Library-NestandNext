import Navbar from "@/components/navbar";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { UserProvider } from "@/context/UserContext";
import GlobalLoader from "@/components/globalLoader";
// import { ThemeProvider } from "@/context/ThemeContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className="bg-gray-100 text-gray-900"
        suppressHydrationWarning={true}
      >
        <main className="container mx-auto p-4">
          <UserProvider>
            <GlobalLoader />
            <Navbar />
            {children}
            <Toaster position="top-right" />
          </UserProvider>
        </main>
      </body>
    </html>
  );
}
