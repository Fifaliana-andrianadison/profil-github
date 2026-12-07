import "./globals.css";

export const metadata = {
  title: "Éditeur de profil GitHub",
  description: "Créez un README de profil GitHub façon portfolio.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
