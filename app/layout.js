import "./globals.css";

export const metadata = {
  title: "Pokemon App",
  description: "Pokemon Explorer",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}