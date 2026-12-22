import React, { useContext, useState } from 'react';
import './FoodDisplay.css';
import { StoreContext } from '../../context/storeContext';
import FoodItem from '../FoodItem/FoodItem';
import { CloseIcon, MinusIcon, PlusIcon, StarRating } from '../Icons/Icons';

const FoodDisplay = ({ category }) => {
  const { food_list, searchQuery, setSearchQuery, cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const [selectedDish, setSelectedDish] = useState(null);

  const normalizedQuery = (searchQuery || "").trim().toLowerCase();

  const filteredFoods = food_list.filter((item) => {
    const matchesCategory = category === "All" || category === item.category;
    const matchesSearch =
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      (item.flavour && item.flavour.toLowerCase().includes(normalizedQuery)) ||
      (item.description && item.description.toLowerCase().includes(normalizedQuery));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className='food-delivery' id='food-display'>
      <h2>Top dishes near you</h2>

      {filteredFoods.length === 0 ? (
        <div className="food-display-empty">
          <p>No dishes match your search.</p>
          {normalizedQuery && (
            <button type="button" onClick={() => setSearchQuery('')}>
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="food-display-list">
          {filteredFoods.map((item) => (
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
          ))}
        </div>
      )}

      {selectedDish && (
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
      )}
    </div>
  );
};

export default FoodDisplay;
