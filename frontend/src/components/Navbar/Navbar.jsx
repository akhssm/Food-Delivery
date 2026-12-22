import React, { useContext, useEffect, useRef, useState } from 'react'
import './Navbar.css'
import { assets } from '../../assets/assets'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StoreContext } from '../../context/storeContext'
import { BagIcon, LogoutIcon, OrdersIcon, SearchIcon, UserIcon } from '../Icons/Icons'

const Navbar = () => {
  const [activeSection, setActiveSection] = useState("Home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    cartItems,
    token,
    setToken,
    setCartItems,
    user,
    setUser,
    searchQuery,
    setSearchQuery
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);

  const totalCartItems = Object.values(cartItems || {}).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );

  const rawName = (user?.name || "").trim();
  const getShortName = () => {
    if (user?.displayName) return user.displayName.trim().split(/\s+/)[0];
    if (!rawName) return "Account";
    const words = rawName.split(/\s+/);
    if (words.length === 1) return words[0];
    const emailLocal = (user?.email || "").split("@")[0].toLowerCase();
    const candidates = words.length >= 3 ? [...words.slice(1), words[0]] : words;
    const emailMatch = candidates.find((w) => w.length >= 3 && emailLocal.includes(w.toLowerCase()));
    if (emailMatch) return emailMatch;
    return words.length >= 3 ? words[1] : words[0];
  };
  const shortName = getShortName();

  useEffect(() => {
    if (location.pathname === "/menu") {
      setActiveSection("Menu");
    } else if (location.pathname === "/") {
      if (activeSection === "Menu") setActiveSection("Home");
    } else {
      setActiveSection("");
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setCartItems({});
    setProfileOpen(false);
    navigate("/login");
  };

  const handleNavAnchor = (label, sectionId) => {
    setActiveSection(label);
    setMobileMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (location.pathname !== "/" && location.pathname !== "/menu") {
      navigate("/menu");
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== "/menu") {
      navigate("/menu");
    } else {
      const el = document.getElementById("food-display");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className='navbar-wrapper'>
      <div className='navbar'>
        <div className="navbar-left">
          <button
            type="button"
            className="navbar-mobile-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>
          <Link to='/' className="navbar-brand" onClick={() => setActiveSection("Home")}>
            <img src={assets.logo} alt="Tomato" className="logo" />
          </Link>
        </div>

        <ul className="navbar-menu">
          <li>
            <Link to='/' onClick={() => setActiveSection("Home")} className={activeSection === "Home" ? "active" : ""}>
              Home
            </Link>
          </li>
          <li>
            <Link to='/menu' onClick={() => setActiveSection("Menu")} className={activeSection === "Menu" ? "active" : ""}>
              Menu
            </Link>
          </li>
          <li>
            <a href='#app-download' onClick={(e) => { e.preventDefault(); handleNavAnchor("Mobile-App", "app-download"); }} className={activeSection === "Mobile-App" ? "active" : ""}>
              Mobile-App
            </a>
          </li>
          <li>
            <a href='#footer' onClick={(e) => { e.preventDefault(); handleNavAnchor("Contact Us", "footer"); }} className={activeSection === "Contact Us" ? "active" : ""}>
              Contact Us
            </a>
          </li>
        </ul>

        <div className="navbar-right">
          <form className="navbar-search-inline" onSubmit={handleSearchSubmit}>
            <SearchIcon size={16} className="navbar-search-bar-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search dishes..."
              aria-label="Search dishes"
            />
            {searchQuery && (
              <button
                type="button"
                className="navbar-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </form>

          <Link to='/cart' className="navbar-search-icon navbar-icon-btn" aria-label="Cart">
            <BagIcon size={19} />
            {totalCartItems > 0 && <span className="cart-count-badge">{totalCartItems}</span>}
          </Link>

          {!token ? (
            <button type="button" className="navbar-signin-btn" onClick={() => navigate('/login')}>
              Sign In
            </button>
          ) : (
            <div className='navbar-profile' ref={profileRef}>
              <button
                type="button"
                className="navbar-profile-trigger"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
              >
                <span className="navbar-profile-avatar">
                  <UserIcon size={15} />
                </span>
                <span className="navbar-profile-name" title={rawName || "Account"}>{shortName}</span>
              </button>

              {profileOpen && (
                <ul className="nav-profile-dropdown">
                  <li onClick={() => { setProfileOpen(false); navigate('/profile'); }}>
                    <UserIcon size={17} className="dropdown-icon" />
                    <p>Profile</p>
                  </li>
                  <hr />
                  <li onClick={() => { setProfileOpen(false); navigate('/myorders'); }}>
                    <OrdersIcon size={17} className="dropdown-icon" />
                    <p>Orders</p>
                  </li>
                  <hr />
                  <li onClick={logout}>
                    <LogoutIcon size={17} className="dropdown-icon" />
                    <p>Logout</p>
                  </li>
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="navbar-mobile-drawer">
          <Link to='/' onClick={() => { setActiveSection("Home"); setMobileMenuOpen(false); }}>Home</Link>
          <Link to='/menu' onClick={() => { setActiveSection("Menu"); setMobileMenuOpen(false); }}>Menu</Link>
          <button type="button" onClick={() => handleNavAnchor("Mobile-App", "app-download")}>Mobile-App</button>
          <button type="button" onClick={() => handleNavAnchor("Contact Us", "footer")}>Contact Us</button>
        </div>
      )}
    </div>
  )
}

export default Navbar
