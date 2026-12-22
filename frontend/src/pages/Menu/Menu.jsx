import React, { useContext, useEffect, useState } from 'react';
import './Menu.css';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu';
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay';
import { StoreContext } from '../../context/storeContext';
import { BagIcon } from '../../components/Icons/Icons';

const Menu = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const [category, setCategory] = useState(initialCategory);

  const { cartItems, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const totalItems = Object.values(cartItems || {}).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );
  const subtotal = getTotalCartAmount();

  return (
    <div className="menu-page">
      <div className="menu-page-banner">
        <div>
          <span className="menu-page-badge">All Categories &amp; Dishes</span>
          <h1>Our Complete Menu</h1>
          <p>Browse every category, filter by price, or search your favourite dish.</p>
        </div>
        {category !== 'All' && (
          <button
            type="button"
            className="menu-page-all-btn"
            onClick={() => setCategory('All')}
          >
            View All Categories
          </button>
        )}
      </div>

      <ExploreMenu category={category} setCategory={setCategory} isMenuPage />
      <FoodDisplay category={category} />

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
    </div>
  );
};

export default Menu;
