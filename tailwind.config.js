/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        base: "#FDFBF7", // Oatmeal / Warm Off-white
        glass: "rgba(255, 255, 255, 0.7)",
        primary: {
          light: "#A8E063",
          DEFAULT: "#76C846",
          dark: "#56AB2F",
        },
        text: {
            DEFAULT: "#333333",
            light: "#888888"
        }
      },
      borderRadius: {
        'xl': '20px',
        '2xl': '24px',
        '3xl': '32px',
      }
    },
  },
  plugins: [],
}
