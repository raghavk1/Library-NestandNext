// "use client";
// import { createContext, useContext, useState, useEffect } from "react";

// const ThemeContext = createContext();

// export function ThemeProvider({ children }) {
//   const [darkMode, setDarkMode] = useState(false);

//   // Load theme from localStorage (so refresh doesn’t reset theme)
//   useEffect(() => {
//     const savedTheme = localStorage.getItem("darkMode") === "true";
//     setDarkMode(savedTheme);
//     document.body.classList.toggle("dark", savedTheme);
//   }, []);

//   const toggleTheme = () => {
//     setDarkMode((prev) => {
//       const newTheme = !prev;
//       localStorage.setItem("darkMode", newTheme);
//       document.body.classList.toggle("dark", newTheme);
//       return newTheme;
//     });
//   };

//   return (
//     <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
//       {children}
//     </ThemeContext.Provider>
//   );
// }

// // Hook for easy usage
// export function useTheme() {
//   return useContext(ThemeContext);
// }
