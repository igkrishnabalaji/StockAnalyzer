import "@fontsource-variable/inter/index.css";
import "./globals.css";
export const metadata = {
  title: "StockAnalyzer • Demo portfolio",
  description: "Explore a sample US stock portfolio locally.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
