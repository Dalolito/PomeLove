import localFont from 'next/font/local';

// self-hosted latin subsets of the variable fonts (fontsource), licenses in app/fonts
const displayFont = localFont({
  src: './fonts/bricolage-grotesque-variable.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-bricolage',
});

const bodyFont = localFont({
  src: './fonts/dm-sans-variable.woff2',
  weight: '100 1000',
  display: 'swap',
  variable: '--font-dm-sans',
});

// goes on <html>: globals.css maps these variables to font-display and font-sans
export const FONT_VARIABLES_CLASS = `${displayFont.variable} ${bodyFont.variable}`;
