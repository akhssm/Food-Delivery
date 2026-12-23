import React from 'react'
import './Footer.css'
import { assets } from '../../assets/assets'
import { Link } from 'react-router-dom'
import { FacebookIcon, LinkedInIcon, TwitterXIcon } from '../Icons/Icons'

const Footer = () => {
  const scrollTopInstant = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <footer className='footer' id='footer'>
      <div className="footer-inner">
        <div className="footer-content">
          {/* Column 1: Brand, Hours & Social */}
          <div className="footer-brand-col">
            <div className="footer-brand-top">
              <img src={assets.logo} alt="Tomato" className="footer-logo" />
              <span className="footer-hours-pill">Open 7 AM – 11:30 PM</span>
            </div>
            <p className="footer-tagline">
              Freshly prepared meals across 16 authentic cuisines, delivered fast from our kitchen to your doorstep with secure Stripe payments.
            </p>
            <div className="footer-social-icons">
              <Link to="/contact" aria-label="Facebook" className="footer-social-btn"><FacebookIcon /></Link>
              <Link to="/contact" aria-label="X (Twitter)" className="footer-social-btn"><TwitterXIcon /></Link>
              <Link to="/contact" aria-label="LinkedIn" className="footer-social-btn"><LinkedInIcon /></Link>
            </div>
          </div>

          {/* Columns 2, 3, 4 */}
          <div className="footer-links-group">
            <div className="footer-col">
              <h3>Quick Links</h3>
              <ul>
                <li><Link to="/" onClick={scrollTopInstant}>Home</Link></li>
                <li><Link to="/menu">Explore Menu</Link></li>
                <li><Link to="/myorders">My Orders</Link></li>
                <li><Link to="/cart">Food Basket</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h3>Popular Cuisines</h3>
              <ul>
                <li><Link to="/menu?category=South%20Indian&expand=1">South Indian Tiffins</Link></li>
                <li><Link to="/menu?category=Biryani&expand=1">Hyderabadi Biryani</Link></li>
                <li><Link to="/menu?category=Pizza&expand=1">Wood-Fired Pizza</Link></li>
                <li><Link to="/menu?category=Beverages&expand=1">Drinks &amp; Desserts</Link></li>
              </ul>
            </div>

            <div className="footer-col footer-col-contact">
              <h3>Help &amp; Contact</h3>
              <ul>
                <li><Link to="/contact">Support Center &amp; FAQs</Link></li>
                <li><Link to="/profile">Account &amp; Address</Link></li>
                <li><a href="tel:+911234567890">+91-123-456-7890</a></li>
                <li><a href="mailto:contact@tomato.com">contact@tomato.com</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">Copyright 2026 © Tomato.com — All Rights Reserved</p>
          <div className="footer-trust-pills">
            <span>Stripe Secure</span>
            <span>$2 Flat Delivery</span>
            <span>Veg &amp; Non-Veg Packed Separately</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
