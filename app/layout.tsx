import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Merybery Flowers - Premium Flowers from Around the World",
  description: "Import and export premium flowers with our global network of trusted suppliers. Quality guaranteed, delivered fresh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          <CartProvider>
            {children}
          </CartProvider>
        </Providers>
      </body>
    </html>
  );
}
