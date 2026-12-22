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
  const initialExpand = searchParams.get('expand') === '1';
  const [category, setCategory] = useState(initialCategory);
  const [dietaryFilter, setDietaryFilter] = useState('all'); // 'all' | 'veg' | 'non-veg'

  const { cartItems, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setCategory(paramCat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams]);

  const totalItems = Object.values(cartItems || {}).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );
  const subtotal = getTotalCartAmount();

  return (
    <div className="menu-page">
      <div className="menu-page-banner">
        <div>
          <span className="menu-page-badge">16 Categories • 256 Varieties &amp; Flavours</span>
          <h1>Our Complete Menu</h1>
          <p>Browse all South Indian tiffins, Veg &amp; Non-Veg combos, and desserts.</p>
        </div>

        <div className="menu-page-actions">
          <div className="menu-dietary-pills" role="group" aria-label="Dietary filter">
            <button
              type="button"
              className={dietaryFilter === 'all' ? 'active' : ''}
              onClick={() => setDietaryFilter('all')}
            >
              All
            </button>
            <button
              type="button"
              className={dietaryFilter === 'veg' ? 'active veg-active' : ''}
              onClick={() => setDietaryFilter('veg')}
            >
              <span className="diet-dot veg" /> Pure Veg
            </button>
            <button
              type="button"
              className={dietaryFilter === 'non-veg' ? 'active nonveg-active' : ''}
              onClick={() => setDietaryFilter('non-veg')}
            >
              <span className="diet-dot nonveg" /> Non-Veg
            </button>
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
      </div>

      <ExploreMenu category={category} setCategory={setCategory} isMenuPage />
      <FoodDisplay
        category={category}
        setCategory={setCategory}
        dietaryFilter={dietaryFilter}
        isMenuPage
        initialExpandedCategory={initialExpand && initialCategory !== 'All' ? initialCategory : null}
      />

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
