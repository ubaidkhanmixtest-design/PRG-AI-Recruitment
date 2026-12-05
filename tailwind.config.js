/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {50:"#EEF3F8",100:"#DCE6F0",200:"#B9CBDE",500:"#2C5F8F",600:"#1D4A73",700:"#14365C",800:"#0E2C4C",900:"#0B2440",950:"#07182E"},
        gold: "#B08D57",
        goldlight: "#D6B25E",
        golddark: "#8C6A2F",
        mist: "#F4F6F8",
        charcoal: "#17202A",
      },
      boxShadow: {
        premium: "0 24px 60px rgba(6,26,48,0.16)",
        card: "0 10px 35px rgba(8,47,73,0.07)",
      },
    },
  },
  plugins: [],
};
