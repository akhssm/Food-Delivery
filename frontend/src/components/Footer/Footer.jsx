import React from 'react'
import './Footer.css'
import { assets } from '../../assets/assets'
import { FacebookIcon, LinkedInIcon, TwitterXIcon } from '../Icons/Icons'

const Footer = () => {
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
          <img src={assets.logo} alt="Tomato" />
          <p>Freshly prepared meals delivered fast from our kitchen to your doorstep. Browse by category, customize your cart, and pay securely online with Stripe.</p>
          <div className="footer-social-icons">
            <a href="#footer" aria-label="Facebook" className="footer-social-btn"><FacebookIcon /></a>
            <a href="#footer" aria-label="X (Twitter)" className="footer-social-btn"><TwitterXIcon /></a>
            <a href="#footer" aria-label="LinkedIn" className="footer-social-btn"><LinkedInIcon /></a>
          </div>
        </div>
        <div className="footer-content-center">
          <h2>COMPANY</h2>
          <ul>
            <li>Home</li>
            <li>About Us</li>
            <li>Delivery</li>
            <li>Privacy Policy</li>
          </ul>
        </div>
        <div className="footer-content-right">
          <h2>GET IN TOUCH</h2>
          <ul>
            <li>+91-123-456-7890</li>
            <li>contact@tomato.com</li>
          </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">Copyright 2026 © Tomato.com - All Rights Reserved</p>
    </div>
  )
}

export default Footer
