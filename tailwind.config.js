/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          800: '#020816',
          900: '#01050f',
        }
      },
      backgroundImage: {
        'mesh-1': 'radial-gradient(at 40% 20%, rgba(26,111,232,0.12) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(10,191,168,0.09) 0px, transparent 50%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'typing':     'typing 1.2s ease-in-out infinite',
      },
      keyframes: {
        float:  { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        typing: { '0%,60%,100%': { transform: 'translateY(0)' }, '30%': { transform: 'translateY(-6px)' } },
      }
    },
  },
  plugins: [],
}
