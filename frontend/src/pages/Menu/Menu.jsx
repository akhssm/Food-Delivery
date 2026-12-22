import React, { useContext, useLayoutEffect, useMemo, useState } from 'react';
import './Menu.css';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { menu_list } from '../../assets/assets';
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay';
import { StoreContext } from '../../context/storeContext';
import { BagIcon, SearchIcon } from '../../components/Icons/Icons';

const Menu = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialExpand = searchParams.get('expand') === '1';

  const [category, setCategory] = useState(initialCategory);
  const [dietaryFilter, setDietaryFilter] = useState('all'); // 'all' | 'veg' | 'non-veg'
  const [under12, setUnder12] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');

  const { food_list, searchQuery, setSearchQuery, cartItems, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  useLayoutEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setCategory(paramCat);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [searchParams]);

  const normalizedQuery = (searchQuery || '').trim().toLowerCase();

  const matchesItem = (item, targetCat = 'All') => {
    if (targetCat !== 'All' && item.category !== targetCat) return false;
    const isVeg = item.veg !== false;
    if (dietaryFilter === 'veg' && !isVeg) return false;
    if (dietaryFilter === 'non-veg' && isVeg) return false;
    if (under12 && Number(item.price) >= 12) return false;
    if (normalizedQuery) {
      const hay = `${item.name} ${item.category} ${item.flavour || ''} ${item.description || ''}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  };

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const item of food_list) {
      if (matchesItem(item, 'All')) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    }
    return counts;
  }, [food_list, dietaryFilter, under12, normalizedQuery]);

  const totalMatching = useMemo(
    () => food_list.filter((item) => matchesItem(item, category)).length,
    [food_list, category, dietaryFilter, under12, normalizedQuery]
  );

  const clearAllFilters = () => {
    setCategory('All');
    setDietaryFilter('all');
    setUnder12(false);
    setSortBy('recommended');
    if (searchQuery) setSearchQuery('');
  };

  const handleSelectCategory = (targetCat) => {
    const next = category === targetCat && targetCat !== 'All' ? 'All' : targetCat;
    setCategory(next);
    if (next !== 'All') {
      setTimeout(() => {
        const el = document.getElementById('food-display');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const totalItems = Object.values(cartItems || {}).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );
  const subtotal = getTotalCartAmount();
  const totalDishes = food_list.length || 256;

  return (
    <div className="menu-page">
      {/* Menu Showcase Header + Docked Command Toolbar */}
      <section className="menu-showcase-card">
        <div className="menu-showcase-hero">
          <div className="menu-showcase-copy">
            <div className="menu-showcase-badges">
              <span className="menu-showcase-tag">Curated Kitchen Menu</span>
              <span className="menu-showcase-count">
                {totalMatching} {totalMatching === 1 ? 'dish' : 'dishes'} ready to order
              </span>
            </div>
            <h1>Our Complete Menu</h1>
            <p>
              Discover freshly prepared South Indian tiffins, royal Hyderabadi biryanis, artisan pizzas, momos, and chilled beverages across {menu_list.length} authentic cuisines.
            </p>
          </div>

          <div className="menu-showcase-stats" aria-label="Menu highlights">
            <div className="menu-stat-tile">
              <strong>{menu_list.length}</strong>
              <span>Cuisines</span>
            </div>
            <div className="menu-stat-tile">
              <strong>{totalDishes}</strong>
              <span>Dish Varieties</span>
            </div>
            <div className="menu-stat-tile">
              <strong>Veg &amp; Non-Veg</strong>
              <span>Balanced Picks</span>
            </div>
            <div className="menu-stat-tile">
              <strong>From $5</strong>
              <span>$2 Flat Delivery</span>
            </div>
          </div>
        </div>

        <div className="menu-docked-toolbar">
          <div className="menu-toolbar-left">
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

            <button
              type="button"
              className={`menu-price-toggle ${under12 ? 'active' : ''}`}
              onClick={() => setUnder12((prev) => !prev)}
            >
              Under $12
            </button>
          </div>

          <div className="menu-toolbar-right">
            <div className="menu-inline-search">
              <SearchIcon size={14} className="menu-inline-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes or flavours..."
                aria-label="Filter menu dishes"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="menu-inline-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <select
              className="menu-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort menu dishes"
            >
              <option value="recommended">Sort: Top Selling</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* 16-Category Visual Tile Gallery */}
      <section className="menu-cuisine-section">
        <div className="menu-cuisine-header">
          <div>
            <h2>Browse by Cuisine ({menu_list.length} Categories)</h2>
            <p>Tap any cuisine card to filter dishes, or switch back to all categories.</p>
          </div>
          <button
            type="button"
            className={`menu-all-cuisines-btn ${category === 'All' ? 'active' : ''}`}
            onClick={() => setCategory('All')}
          >
            All {menu_list.length} Categories
          </button>
        </div>

        <div className="menu-cat-gallery">
          {menu_list.map((item) => {
            const isActive = category === item.menu_name;
            const count = categoryCounts[item.menu_name] || 0;
            return (
              <button
                key={item.menu_name}
                type="button"
                className={`menu-cat-tile ${isActive ? 'active' : ''}`}
                onClick={() => handleSelectCategory(item.menu_name)}
              >
                <div className="menu-cat-tile-img-wrap">
                  <img src={item.menu_image} alt={item.menu_name} />
                </div>
                <div className="menu-cat-tile-meta">
                  <span className="menu-cat-tile-name">{item.menu_name}</span>
                  <span className="menu-cat-tile-count">{count} items</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <FoodDisplay
        category={category}
        setCategory={setCategory}
        dietaryFilter={dietaryFilter}
        maxPrice={under12 ? 12 : null}
        sortBy={sortBy}
        onClearFilters={clearAllFilters}
        onSwitchDietary={setDietaryFilter}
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
