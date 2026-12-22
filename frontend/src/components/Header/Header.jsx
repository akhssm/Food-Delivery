import React, { useContext, useMemo } from 'react'
import './Header.css'
import { useNavigate } from 'react-router-dom'
import { assets, menu_list } from '../../assets/assets'
import { StoreContext } from '../../context/storeContext'

/** Pick 4 distinct categories deterministically for the current calendar day. */
function getDailyPopularCategories(categories, count = 4) {
  if (!Array.isArray(categories) || categories.length === 0) return [];
  const now = new Date();
  const daySeed = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  const total = categories.length;
  const offset = (daySeed * 5) % total;
  const step = 3;
  const picked = [];

  for (let i = 0; i < total && picked.length < count; i += 1) {
    const idx = (offset + i * step) % total;
    const name = categories[idx]?.menu_name;
    if (name && !picked.includes(name)) picked.push(name);
  }
  return picked;
}

const Header = () => {
  const navigate = useNavigate();
  const { food_list } = useContext(StoreContext);

  const totalDishes = food_list?.length || 256;
  const totalCategories = menu_list.length;
  const dailyPopular = useMemo(() => getDailyPopularCategories(menu_list, 4), []);

  const scrollToExplore = () => {
    const el = document.getElementById('explore-menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="header-section">
      <div
        className='header'
        style={{ backgroundImage: `url(${assets.header_img})` }}
      >
        <div className="header-overlay">
          <div className="header-contents">
            <span className="header-badge">Freshly Prepared • 20–30 Min Delivery</span>
            <h2>Order your favourite food here</h2>
            <p>
              Explore {totalCategories} authentic cuisines from crispy South Indian tiffins and Hyderabadi dum biryani to wood-fired pizzas and artisan desserts.
            </p>

            <div className="header-popular-row">
              <span className="header-popular-label">Popular right now:</span>
              <div className="header-popular-chips">
                {dailyPopular.map((catName) => (
                  <span key={catName} className="header-popular-chip">
                    {catName}
                  </span>
                ))}
              </div>
            </div>

            <div className="header-actions">
              <button type="button" className="header-btn-primary" onClick={() => navigate('/menu')}>
                View Full Menu ({totalDishes} Dishes)
              </button>
              <button type="button" className="header-btn-secondary" onClick={scrollToExplore}>
                Explore Categories
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="header-stats-bar" aria-label="Platform highlights">
        <div className="header-stat-card">
          <strong>{totalCategories}</strong>
          <span>Food Categories</span>
        </div>
        <div className="header-stat-card">
          <strong>{totalDishes}+</strong>
          <span>Dishes &amp; Flavours</span>
        </div>
        <div className="header-stat-card">
          <strong>4.8 ★</strong>
          <span>Avg Dish Rating</span>
        </div>
        <div className="header-stat-card">
          <strong>25 min</strong>
          <span>Avg Doorstep ETA</span>
        </div>
      </div>
    </section>
  )
}

export default Header
