import React from 'react'
import './Footer.css'
import { assets } from '../../assets/assets'
import { Link } from 'react-router-dom'
import { FacebookIcon, LinkedInIcon, TwitterXIcon } from '../Icons/Icons'

const Footer = () => {
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
          <img src={assets.logo} alt="Tomato" />
          <p>Freshly prepared meals delivered fast from our kitchen to your doorstep. Browse by category, customize your cart, and pay securely online with Stripe.</p>
          <div className="footer-social-icons">
            <Link to="/contact" aria-label="Facebook" className="footer-social-btn"><FacebookIcon /></Link>
            <Link to="/contact" aria-label="X (Twitter)" className="footer-social-btn"><TwitterXIcon /></Link>
            <Link to="/contact" aria-label="LinkedIn" className="footer-social-btn"><LinkedInIcon /></Link>
          </div>
        </div>
        <div className="footer-content-center">
          <h2>COMPANY</h2>
          <ul>
            <li><Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>Home</Link></li>
            <li><Link to="/menu">Our Menu</Link></li>
            <li><Link to="/myorders">Track Orders</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>
        <div className="footer-content-right">
          <h2>GET IN TOUCH</h2>
          <ul>
            <li><a href="tel:+911234567890">+91-123-456-7890</a></li>
            <li><a href="mailto:contact@tomato.com">contact@tomato.com</a></li>
            <li><Link to="/contact">Support Center &amp; FAQs</Link></li>
          </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">Copyright 2026 © Tomato.com - All Rights Reserved</p>
    </div>
  )
}

export default Footer
