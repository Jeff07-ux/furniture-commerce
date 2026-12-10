// Tailwind v3 build config. Rebuild assets/tw.css after changing classes:
//   npx tailwindcss@3 -i tailwind.input.css -o assets/tw.css --minify
module.exports = {
  content: ['./*.html', './assets/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        paper: '#EEF0EA',
        paper2: '#E4E7DF',
        ink: '#1B1C19',
        night: '#161714',
        sage: '#878D75',
        sagedeep: '#5E644F',
        olive: '#2E3327',
        mute: '#6B6E66',
      },
      boxShadow: {
        card: '0 1px 0 rgba(255,255,255,.6) inset, 0 24px 48px -28px rgba(38,44,30,.45)',
      },
    },
  },
};
