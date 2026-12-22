import React, { useContext, useEffect, useRef, useState } from 'react';
import './FoodDisplay.css';
import { StoreContext } from '../../context/storeContext';
import FoodItem from '../FoodItem/FoodItem';
import { menu_list } from '../../assets/assets';
import { useNavigate } from 'react-router-dom';
import { CloseIcon, MinusIcon, PlusIcon, StarRating } from '../Icons/Icons';

const TOP_COUNT = 4;

/** Pick up to 4 top-selling items, balancing Veg and Non-Veg when both exist. */
function pickTopSelling(items, limit = TOP_COUNT) {
  const sorted = [...items].sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));
  const vegItems = sorted.filter((i) => i.veg !== false);
  const nonVegItems = sorted.filter((i) => i.veg === false);

  if (vegItems.length > 0 && nonVegItems.length > 0) {
    const half = Math.floor(limit / 2);
    const picked = [...vegItems.slice(0, half), ...nonVegItems.slice(0, half)];
    for (const item of sorted) {
      if (picked.length >= limit) break;
      if (!picked.some((p) => p._id === item._id)) picked.push(item);
    }
    return picked;
  }
  return sorted.slice(0, limit);
}

const FoodDisplay = ({ category, setCategory, dietaryFilter = "all", isMenuPage = false, initialExpandedCategory = null }) => {
  const { food_list, searchQuery, setSearchQuery, cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const navigate = useNavigate();
  const [selectedDish, setSelectedDish] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(initialExpandedCategory);
  const skipNextResetRef = useRef(Boolean(initialExpandedCategory));

  // Sync expansion when navigating to /menu?category=...&expand=1
  useEffect(() => {
    if (initialExpandedCategory) {
      skipNextResetRef.current = true;
      setExpandedCategory(initialExpandedCategory);
    }
  }, [initialExpandedCategory]);

  // Reset expansion whenever user picks a different category or dietary filter
  useEffect(() => {
    if (skipNextResetRef.current) {
      skipNextResetRef.current = false;
      return;
    }
    setExpandedCategory(null);
  }, [category, dietaryFilter]);

  const normalizedQuery = (searchQuery || "").trim().toLowerCase();

  const matchesDietary = (item) => {
    const isVeg = item.veg !== false;
    return (
      dietaryFilter === "all" ||
      (dietaryFilter === "veg" && isVeg) ||
      (dietaryFilter === "non-veg" && !isVeg)
    );
  };

  const renderCard = (item) => (
    <FoodItem
      key={item._id}
      id={item._id}
      name={item.name}
      category={item.category}
      description={item.description}
      price={item.price}
      image={item.image}
      veg={item.veg !== false}
      flavour={item.flavour || ""}
      rating={item.rating || 4.5}
      onQuickView={() => setSelectedDish(item)}
    />
  );

  const renderBrowseAllBanner = () => {
    if (isMenuPage) return null;
    const totalCats = menu_list.length;
    const totalDishes = food_list?.length || 256;
    return (
      <div className="food-browse-all-banner">
        <div className="food-browse-all-copy">
          <h3>Want to browse all {totalCats} categories &amp; {totalDishes} varieties?</h3>
          <p>Includes Pure Veg / Non-Veg filters across Salad, Rolls, Pasta, Momos, Cakes, Beverages &amp; more.</p>
        </div>
        <button
          type="button"
          className="food-browse-all-btn"
          onClick={() => navigate('/menu')}
        >
          Explore All {totalCats} Categories →
        </button>
      </div>
    );
  };

  // Search view across catalog
  if (normalizedQuery) {
    const searched = food_list.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!matchesDietary(item)) return false;
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery) ||
        (item.flavour && item.flavour.toLowerCase().includes(normalizedQuery)) ||
        (item.description && item.description.toLowerCase().includes(normalizedQuery))
      );
    });

    return (
      <div className='food-delivery' id='food-display'>
        <div className="food-cat-heading">
          <h2>Search results for &ldquo;{searchQuery}&rdquo;</h2>
          {category !== "All" && setCategory && (
            <button
              type="button"
              className="food-selected-chip"
              onClick={() => setCategory("All")}
            >
              <span>Selected: {category}</span>
              <span className="food-selected-x">✕</span>
            </button>
          )}
        </div>
        {searched.length === 0 ? (
          <div className="food-display-empty">
            <p>No dishes match your search.</p>
            <button type="button" onClick={() => setSearchQuery('')}>
              Clear search
            </button>
          </div>
        ) : (
          <div className="food-display-list">{searched.map(renderCard)}</div>
        )}
        {renderModal()}
      </div>
    );
  }

  // Specific category selected: show top 4 by default, or all when "See more items" clicked
  if (category !== "All") {
    const catItems = food_list.filter(
      (item) => item.category === category && matchesDietary(item)
    );
    const isExpanded = expandedCategory === category;
    const visibleItems = isExpanded ? catItems : pickTopSelling(catItems, TOP_COUNT);
    const remaining = Math.max(0, catItems.length - visibleItems.length);

    return (
      <div className='food-delivery' id='food-display'>
        <div className="food-cat-heading">
          <div>
            <h2>Top selling in {category}</h2>
            <p className="food-display-meta">
              Showing {visibleItems.length} of {catItems.length} dishes in {category}
            </p>
          </div>

          <div className="food-cat-pills">
            {setCategory && (
              <button
                type="button"
                className="food-selected-chip"
                onClick={() => setCategory("All")}
                aria-label={`Deselect ${category}`}
              >
                <span>Selected: {category}</span>
                <span className="food-selected-x">✕</span>
              </button>
            )}
            <span className="food-cat-pill">
              {isExpanded ? `Showing all ${catItems.length} items` : `Top ${visibleItems.length} of ${catItems.length}`}
            </span>
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="food-display-empty">
            <p>No dishes available in {category} for this dietary filter.</p>
          </div>
        ) : (
          <>
            <div className="food-display-list">{visibleItems.map(renderCard)}</div>
            {catItems.length > TOP_COUNT && (
              <div className="food-see-more-wrap">
                <button
                  type="button"
                  className="food-see-more-btn"
                  onClick={() => {
                    if (!isMenuPage) {
                      navigate(`/menu?category=${encodeURIComponent(category)}&expand=1`);
                    } else {
                      setExpandedCategory(isExpanded ? null : category);
                    }
                  }}
                >
                  {isMenuPage && isExpanded ? "Show top 4 only" : `See more items (${remaining} more)`}
                </button>
              </div>
            )}
          </>
        )}
        {renderBrowseAllBanner()}
        {renderModal()}
      </div>
    );
  }

  // "All" categories view: curated featured categories on Home, all 16 on Menu
  const allOrderedCategories = [
    ...menu_list.map((m) => m.menu_name),
    ...Array.from(new Set(food_list.map((f) => f.category))).filter(
      (c) => !menu_list.some((m) => m.menu_name === c)
    )
  ];

  const categoriesToRender = allOrderedCategories;

  const handleSeeMoreFromAll = (catName) => {
    if (!isMenuPage) {
      navigate(`/menu?category=${encodeURIComponent(catName)}&expand=1`);
      return;
    }
    if (setCategory) {
      skipNextResetRef.current = true;
      setCategory(catName);
      setExpandedCategory(catName);
      const el = document.getElementById('food-display');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setExpandedCategory((prev) => (prev === catName ? null : catName));
    }
  };

  return (
    <div className='food-delivery' id='food-display'>
      <div className="food-cat-heading">
        <div>
          <h2>Top selling dishes by category</h2>
          {!isMenuPage && (
            <p className="food-display-meta">
              Showing top 4 dishes across all {allOrderedCategories.length} categories — click See more items to view all varieties in Menu.
            </p>
          )}
        </div>
      </div>

      <div className="food-category-sections">
        {categoriesToRender.map((catName) => {
          const catItems = food_list.filter(
            (item) => item.category === catName && matchesDietary(item)
          );
          if (catItems.length === 0) return null;

          const isExpanded = expandedCategory === catName;
          const visible = isExpanded ? catItems : pickTopSelling(catItems, TOP_COUNT);

          return (
            <div key={catName} className="food-category-block">
              <div className="food-category-block-header">
                <div className="food-category-title-group">
                  <h3>{catName}</h3>
                  <span className="food-cat-pill">
                    {isExpanded ? `${catItems.length} items` : `Top ${visible.length} of ${catItems.length}`}
                  </span>
                </div>
                {catItems.length > TOP_COUNT && (
                  <button
                    type="button"
                    className="food-see-more-link"
                    onClick={() => handleSeeMoreFromAll(catName)}
                  >
                    See more items →
                  </button>
                )}
              </div>
              <div className="food-display-list">{visible.map(renderCard)}</div>
            </div>
          );
        })}
      </div>

      {renderBrowseAllBanner()}
      {renderModal()}
    </div>
  );

  function renderModal() {
    if (!selectedDish) return null;
    return (
      <div className="dish-modal-backdrop" onClick={() => setSelectedDish(null)}>
        <div className="dish-modal" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="dish-modal-close"
            onClick={() => setSelectedDish(null)}
            aria-label="Close dish details"
          >
            <CloseIcon size={16} />
          </button>
          <img
            className="dish-modal-img"
            src={`${url}/images/${selectedDish.image}`}
            alt={selectedDish.name}
          />
          <div className="dish-modal-body">
            <div className="dish-modal-meta">
              <span className="dish-modal-category">
                {selectedDish.category}{selectedDish.flavour ? ` • ${selectedDish.flavour}` : ''}
              </span>
              <StarRating rating={selectedDish.rating || 4.8} />
            </div>
            <h3>{selectedDish.name}</h3>
            <p className="dish-modal-desc">{selectedDish.description}</p>
            <div className="dish-modal-footer">
              <span className="dish-modal-price">${selectedDish.price}</span>
              {!cartItems?.[selectedDish._id] ? (
                <button
                  type="button"
                  className="dish-modal-add"
                  onClick={() => addToCart(selectedDish._id)}
                >
                  + Add to Cart
                </button>
              ) : (
                <div className="dish-modal-counter">
                  <button
                    type="button"
                    className="counter-btn counter-minus"
                    onClick={() => removeFromCart(selectedDish._id)}
                    aria-label="Remove one"
                  >
                    <MinusIcon size={14} />
                  </button>
                  <span>{cartItems[selectedDish._id]}</span>
                  <button
                    type="button"
                    className="counter-btn counter-plus"
                    onClick={() => addToCart(selectedDish._id)}
                    aria-label="Add one"
                  >
                    <PlusIcon size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
};

export default FoodDisplay;
