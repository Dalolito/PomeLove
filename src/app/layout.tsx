// <html> and <body> live in app/[locale]/layout.tsx so lang follows the route
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
