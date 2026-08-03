import { Link } from "react-router-dom";
import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <nav className="footer-links" aria-label="Footer navigation">
        <Link to="/faq">FAQ</Link>
        <Link to="/return-policy">Return Policy</Link>
      </nav>
    </footer>
  );
}

export default Footer;