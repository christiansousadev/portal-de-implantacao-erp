import "./style.css";
export const metadata = { title: "Lagoa Materiais · Implantação" };
export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
