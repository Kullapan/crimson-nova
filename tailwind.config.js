/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // We can add custom colors here later for the premium feel
            },
            fontFamily: {
                // We can add custom fonts here
            }
        },
    },
    plugins: [],
}
