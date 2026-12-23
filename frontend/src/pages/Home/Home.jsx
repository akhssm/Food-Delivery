import React, { useContext, useState } from 'react'
import './Home.css'
import Header from '../../components/Header/Header'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay'
import AppDownload from '../../components/AppDownload/AppDownload'
import { StoreContext } from '../../context/storeContext'
import { useNavigate } from 'react-router-dom'
import { BagIcon } from '../../components/Icons/Icons'

const HIGHLIGHTS = [
  {
    title: 'South Indian Tiffins',
    subtitle: '16 crispy dosas, idlis & vadas from $8',
    buttonLabel: 'Explore',
    category: 'South Indian',
    variant: 'solid'
  },
  {
    title: '8 Veg + 8 Non-Veg',
    subtitle: 'Balanced choices in Biryani, Pizza & Thali',
    buttonLabel: 'Try Now',
    category: 'Biryani',
    variant: 'solid'
  },
  {
    title: 'Flat $2 Delivery Fee',
    subtitle: 'Fast Stripe checkout & live tracking',
    buttonLabel: 'Drinks',
    category: 'Beverages',
    variant: 'outline'
  }
];

const Home = () => {
  const [category, setCategory] = useState("All");
  const { cartItems, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  const totalItems = Object.values(cartItems || {}).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );
  const subtotal = getTotalCartAmount();

  const handleQuickCategorySelect = (catName) => {
    setCategory((prev) => (prev === catName ? "All" : catName));
    setTimeout(() => {
      const el = document.getElementById('food-display');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="home-page">
      <Header />
      <ExploreMenu category={category} setCategory={setCategory} />

      <section className="home-highlights-strip" aria-label="Featured highlights">
        {HIGHLIGHTS.map((item) => {
          const isActive = category === item.category;
          return (
            <div
              key={item.category}
              className={`home-highlight-card ${isActive ? 'is-active' : ''}`}
            >
              <div className="home-highlight-copy">
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </div>
              <button
                type="button"
                className={`home-highlight-btn ${item.variant} ${isActive ? 'active' : ''}`}
                onClick={() => handleQuickCategorySelect(item.category)}
              >
                {item.buttonLabel}
              </button>
            </div>
          );
        })}
      </section>

      <FoodDisplay category={category} setCategory={setCategory} isMenuPage={false} />

      {totalItems > 0 && (
        <div className="home-sticky-cart">
          <div className="home-sticky-cart-info">
            <span className="home-sticky-cart-badge">{totalItems}</span>
            <div>
              <strong>
                {totalItems} {totalItems === 1 ? 'item' : 'items'} in your basket
              </strong>
              <p>Subtotal ${subtotal} • $2 delivery fee at checkout</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate('/cart')} className="home-sticky-cart-btn">
            <BagIcon size={17} />
            <span>View Cart →</span>
          </button>
        </div>
      )}

      <AppDownload />
    </div>
  )
}

export default Home
