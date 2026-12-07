import { useEffect } from "react";
import bodyHtml from "./body.raw.html?raw";
import { startPortfolioRuntime } from "./runtime";
import "../styles/portfolio.css";

export const PORTFOLIO_BODY_HTML = bodyHtml;

export default function PortfolioPage() {
  useEffect(() => startPortfolioRuntime(), []);

  return (
    <div
      className="portfolio-root"
      dangerouslySetInnerHTML={{ __html: bodyHtml }}
    />
  );
}
