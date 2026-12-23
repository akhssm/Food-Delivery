import React, { useContext, useEffect, useState } from 'react';
import './FoodDisplay.css';
import { StoreContext } from '../../context/storeContext';
import FoodItem from '../FoodItem/FoodItem';
import { menu_list } from '../../assets/assets';
import { useNavigate } from 'react-router-dom';
import { CloseIcon, MinusIcon, PlusIcon, StarRating } from '../Icons/Icons';

const TOP_COUNT = 4;

/** Pick up to 4 top-selling items, balancing Veg and Non-Veg when both exist. */
function pickTopSelling(items, limit = TOP_COUNT, sortBy = 'recommended') {
  if (sortBy !== 'recommended') {
    return items.slice(0, limit);
  }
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

function applySort(items, sortBy) {
  const arr = [...items];
  if (sortBy === 'rating') {
    return arr.sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));
  }
  if (sortBy === 'price-asc') {
    return arr.sort((a, b) => Number(a.price) - Number(b.price));
  }
  if (sortBy === 'price-desc') {
    return arr.sort((a, b) => Number(b.price) - Number(a.price));
  }
  return arr;
}

const FoodDisplay = ({
  category,
  setCategory,
  dietaryFilter = 'all',
  maxPrice = null,
  sortBy = 'recommended',
  onClearFilters,
  onSwitchDietary,
  isMenuPage = false,
  initialExpandedCategory = null
}) => {
  const { food_list, searchQuery, setSearchQuery, cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const navigate = useNavigate();
  const [selectedDish, setSelectedDish] = useState(null);
  const [expandedMap, setExpandedMap] = useState(() =>
    initialExpandedCategory ? { [initialExpandedCategory]: true } : {}
  );

  // Sync expansion when navigating to /menu?category=...&expand=1
  useEffect(() => {
    if (initialExpandedCategory) {
      setExpandedMap({ [initialExpandedCategory]: true });
    } else {
      setExpandedMap({});
    }
  }, [initialExpandedCategory]);

  const normalizedQuery = (searchQuery || '').trim().toLowerCase();

  const matchesDietaryAndPrice = (item) => {
    const isVeg = item.veg !== false;
    if (dietaryFilter === 'veg' && !isVeg) return false;
    if (dietaryFilter === 'non-veg' && isVeg) return false;
    if (maxPrice !== null && Number(item.price) >= maxPrice) return false;
    return true;
  };

  const toggleExpandCategory = (catName) => {
    setExpandedMap((prev) => ({
      ...prev,
      [catName]: !prev[catName]
    }));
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
      flavour={item.flavour || ''}
      rating={item.rating || 4.5}
      onQuickView={() => setSelectedDish(item)}
    />
  );

  const renderEmptyRecovery = (emptyCat = null) => {
    const catAllCount = emptyCat
      ? food_list.filter((item) => item.category === emptyCat).length
      : 0;
    const isPureVegCat =
      emptyCat &&
      catAllCount > 0 &&
      food_list.filter((item) => item.category === emptyCat && item.veg === false).length === 0;

    return (
      <div className="food-display-empty">
        <h3>No dishes match these filters</h3>
        <p>
          {isPureVegCat && dietaryFilter === 'non-veg'
            ? `${emptyCat} is a 100% Pure Veg cuisine. Switch to Pure Veg or All Dietary to see all ${catAllCount} varieties.`
            : 'Try adjusting your search query, dietary selection, or price filter.'}
        </p>
        <div className="food-empty-actions">
          {dietaryFilter !== 'all' && onSwitchDietary && (
            <button type="button" onClick={() => onSwitchDietary('all')}>
              Show All Dietary
            </button>
          )}
          {onClearFilters ? (
            <button type="button" className="secondary" onClick={onClearFilters}>
              View All {menu_list.length} Categories
            </button>
          ) : (
            setSearchQuery &&
            normalizedQuery && (
              <button type="button" onClick={() => setSearchQuery('')}>
                Clear search
              </button>
            )
          )}
        </div>
      </div>
    );
  };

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
    const searched = applySort(
      food_list.filter((item) => {
        if (category !== 'All' && item.category !== category) return false;
        if (!matchesDietaryAndPrice(item)) return false;
        return (
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.category.toLowerCase().includes(normalizedQuery) ||
          (item.flavour && item.flavour.toLowerCase().includes(normalizedQuery)) ||
          (item.description && item.description.toLowerCase().includes(normalizedQuery))
        );
      }),
      sortBy
    );

    return (
      <div className='food-delivery' id='food-display'>
        <div className="food-cat-heading">
          <div>
            <h2>Search results for &ldquo;{searchQuery}&rdquo;</h2>
            <p className="food-display-meta">
              Found {searched.length} matching {searched.length === 1 ? 'dish' : 'dishes'}
              {category !== 'All' ? ` in ${category}` : ''}
            </p>
          </div>
          {category !== 'All' && setCategory && (
            <button
              type="button"
              className="food-selected-chip"
              onClick={() => setCategory('All')}
            >
              <span>Selected: {category}</span>
              <span className="food-selected-x">✕</span>
            </button>
          )}
        </div>
        {searched.length === 0 ? (
          renderEmptyRecovery(category !== 'All' ? category : null)
        ) : (
          <div className="food-display-list">{searched.map(renderCard)}</div>
        )}
        {renderModal()}
      </div>
    );
  }

  // Specific category selected
  if (category !== 'All') {
    const catItems = applySort(
      food_list.filter((item) => item.category === category && matchesDietaryAndPrice(item)),
      sortBy
    );
    const isExpanded = Boolean(expandedMap[category]);
    const visibleItems = isExpanded ? catItems : pickTopSelling(catItems, TOP_COUNT, sortBy);
    const remaining = Math.max(0, catItems.length - visibleItems.length);
    const vegCount = catItems.filter((i) => i.veg !== false).length;
    const nonVegCount = catItems.length - vegCount;

    return (
      <div className='food-delivery' id='food-display'>
        <div className="food-cat-heading">
          <div>
            <h2>{isMenuPage ? category : `Top selling in ${category}`}</h2>
            <p className="food-display-meta">
              Showing {visibleItems.length} of {catItems.length} dishes in {category}
              {dietaryFilter === 'all' && vegCount > 0 && nonVegCount > 0
                ? ` • ${vegCount} Veg • ${nonVegCount} Non-Veg`
                : ''}
            </p>
          </div>

          <div className="food-cat-pills">
            {setCategory && (
              <button
                type="button"
                className="food-selected-chip"
                onClick={() => setCategory('All')}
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
          renderEmptyRecovery(category)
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
                      toggleExpandCategory(category);
                    }
                  }}
                >
                  {isMenuPage && isExpanded ? 'Show top 4 only' : `See more items (${remaining} more)`}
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

  // "All" categories view: show all 16 categories with Top 4 + inline/route expand
  const allOrderedCategories = [
    ...menu_list.map((m) => m.menu_name),
    ...Array.from(new Set(food_list.map((f) => f.category))).filter(
      (c) => !menu_list.some((m) => m.menu_name === c)
    )
  ];

  const handleSeeMoreFromAll = (catName) => {
    if (!isMenuPage) {
      navigate(`/menu?category=${encodeURIComponent(catName)}&expand=1`);
      return;
    }
    toggleExpandCategory(catName);
  };

  const sections = allOrderedCategories
    .map((catName) => {
      const catItems = applySort(
        food_list.filter((item) => item.category === catName && matchesDietaryAndPrice(item)),
        sortBy
      );
      if (catItems.length === 0) return null;

      const isExpanded = Boolean(expandedMap[catName]);
      const visible = isExpanded ? catItems : pickTopSelling(catItems, TOP_COUNT, sortBy);
      const remaining = Math.max(0, catItems.length - visible.length);
      const vegCount = catItems.filter((i) => i.veg !== false).length;
      const nonVegCount = catItems.length - vegCount;
      const mixLabel =
        dietaryFilter === 'all' && vegCount > 0 && nonVegCount > 0
          ? `${vegCount} Veg • ${nonVegCount} Non-Veg`
          : `${catItems.length} Varieties`;

      return (
        <div key={catName} className="food-category-block">
          <div className="food-category-block-header">
            <div className="food-category-title-group">
              <h3>{catName}</h3>
              <span className="food-cat-pill">
                {isExpanded ? `Showing all ${catItems.length}` : `Top ${visible.length} of ${catItems.length}`}
              </span>
              {isMenuPage && <span className="food-category-mix">{mixLabel}</span>}
            </div>
            {catItems.length > TOP_COUNT && (
              <button
                type="button"
                className="food-see-more-link"
                onClick={() => handleSeeMoreFromAll(catName)}
              >
                {isMenuPage && isExpanded ? 'Show top 4 only' : `See more items (${remaining} more) →`}
              </button>
            )}
          </div>
          <div className="food-display-list">{visible.map(renderCard)}</div>
        </div>
      );
    })
    .filter(Boolean);

  return (
    <div className='food-delivery' id='food-display'>
      {!isMenuPage && (
        <div className="food-cat-heading">
          <div>
            <h2>Top selling dishes by category</h2>
            <p className="food-display-meta">
              Showing top 4 dishes across all {allOrderedCategories.length} categories — click See more items to view all varieties in Menu.
            </p>
          </div>
        </div>
      )}

      {sections.length === 0 ? (
        renderEmptyRecovery(null)
      ) : (
        <div className={`food-category-sections ${isMenuPage ? 'is-menu-page' : ''}`}>{sections}</div>
      )}

      {renderBrowseAllBanner()}
      {renderModal()}
    </div>
  );

  function renderModal() {
    if (!selectedDish) return null;
    const isVeg = selectedDish.veg !== false;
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
              <div className="dish-modal-meta-left">
                <span className={`food-veg-mark static ${isVeg ? 'veg' : 'non-veg'}`} title={isVeg ? 'Pure Veg' : 'Non-Veg'}>
                  <span className="food-veg-dot" />
                </span>
                <span className="dish-modal-category">
                  {selectedDish.category}{selectedDish.flavour ? ` • ${selectedDish.flavour}` : ''}
                </span>
              </div>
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
