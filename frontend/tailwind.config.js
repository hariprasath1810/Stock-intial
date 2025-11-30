/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Stockland Brand Colors
                stockland: {
                    green: {
                        DEFAULT: '#006442',
                        50: '#e6f5f0',
                        100: '#ccebe0',
                        200: '#99d7c1',
                        300: '#66c3a2',
                        400: '#33af83',
                        500: '#006442', // Primary Stockland Green
                        600: '#005036',
                        700: '#003c29',
                        800: '#00281b',
                        900: '#00140e',
                    },
                    grey: {
                        50: '#f9fafb',
                        100: '#f3f4f6',
                        200: '#e5e7eb',
                        300: '#d1d5db',
                        400: '#9ca3af',
                        500: '#6b7280',
                        600: '#4b5563',
                        700: '#374151',
                        800: '#1f2937',
                        900: '#111827',
                    },
                },
                // Keep primary as Stockland green for compatibility
                primary: {
                    50: '#e6f5f0',
                    100: '#ccebe0',
                    200: '#99d7c1',
                    300: '#66c3a2',
                    400: '#33af83',
                    500: '#006442', // Stockland Primary Green
                    600: '#005036',
                    700: '#003c29',
                    800: '#00281b',
                    900: '#00140e',
                },
                success: {
                    50: '#f0fdf4',
                    500: '#22c55e',
                    700: '#15803d',
                },
                warning: {
                    50: '#fffbeb',
                    500: '#f59e0b',
                    700: '#b45309',
                },
                danger: {
                    50: '#fef2f2',
                    500: '#ef4444',
                    700: '#b91c1c',
                },
            },
        },
    },
    plugins: [],
}
