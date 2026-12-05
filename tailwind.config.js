/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {50:"#eef7ff",100:"#d9ecff",200:"#b9dcff",500:"#0b6bcb",600:"#0959ad",700:"#0a4a8a",800:"#0a3563",900:"#0b2a4a",950:"#061a30"},
        gold: "#c9a227",
      },
      boxShadow: {
        premium: "0 24px 60px rgba(6,26,48,0.16)",
        card: "0 10px 35px rgba(8,47,73,0.07)",
      },
    },
  },
  plugins: [],
};
