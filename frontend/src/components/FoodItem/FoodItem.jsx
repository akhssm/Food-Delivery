import React, { useContext } from 'react'
import './FoodItem.css'
import { StoreContext } from '../../context/storeContext'
import { MinusIcon, PlusIcon, StarRating } from '../Icons/Icons'

const PREP_TIME_BY_CATEGORY = {
  Beverages: '8m',
  Deserts: '12m',
  Salad: '12m',
  Sandwich: '14m',
  'South Indian': '15m',
  Burgers: '18m',
  Rolls: '18m',
  Momos: '18m',
  Noodles: '20m',
  Pasta: '20m',
  Pizza: '22m',
  Cake: '20m',
  'Pure Veg': '22m',
  'North Indian': '25m',
  Biryani: '26m',
  Thali: '25m'
};

function getHighlightBadge(rating, category) {
  const num = Number(rating || 4.5);
  if (num >= 4.9) return { label: 'Bestseller', featured: true };
  if (num >= 4.8) return { label: 'Popular', featured: true };
  return { label: category || 'Chef Pick', featured: false };
}

const FoodItem = ({ id, name, category, price, description, image, veg = true, flavour = "", rating = 4.5, onQuickView }) => {
  const { cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const qty = cartItems?.[id] || 0;
  const safeDescription = (description || "").trim() || "Freshly prepared dish crafted with quality ingredients.";
  const badge = getHighlightBadge(rating, category);
  const prepTime = PREP_TIME_BY_CATEGORY[category] || '20m';

  return (
    <div className='food-item'>
      <div className="food-item-image-container" onClick={onQuickView}>
        <img className='food-item-image' src={url + "/images/" + image} alt={name} loading="lazy" />
        {badge.label && (
          <span className={`food-item-badge ${badge.featured ? 'is-featured' : ''}`}>
            {badge.label}
          </span>
        )}
        <span
          className={`food-veg-mark ${veg ? 'veg' : 'non-veg'}`}
          title={veg ? 'Pure Veg' : 'Non-Veg'}
          aria-label={veg ? 'Vegetarian' : 'Non-Vegetarian'}
        >
          <span className="food-veg-dot" />
        </span>
      </div>

      <div className="food-item-info">
        <div className="food-item-name-rating" onClick={onQuickView}>
          <p>{name}</p>
          <span className="food-rating-pill">
            <StarRating rating={rating} />
            <span className="food-rating-num">{Number(rating).toFixed(1)}</span>
          </span>
        </div>

        <div className="food-flavour-row" onClick={onQuickView}>
          <span className="food-flavour-tag">
            {flavour || category || "Chef's Special"}
          </span>
          <span className="food-prep-time">{prepTime}</span>
        </div>

        <p className="food-item-description" onClick={onQuickView}>
          {safeDescription}
        </p>

        <div className="food-item-bottom">
          <p className="food-item-price" onClick={onQuickView}>${price}</p>

          {qty === 0 ? (
            <button
              type="button"
              className='food-add-inline-btn'
              onClick={() => addToCart(id)}
              aria-label={`Add ${name} to cart`}
            >
              <PlusIcon size={14} />
              <span>Add</span>
            </button>
          ) : (
            <div className='food-item-counter'>
              <button
                type="button"
                className="counter-btn counter-minus"
                onClick={() => removeFromCart(id)}
                aria-label={`Remove one ${name}`}
              >
                <MinusIcon size={13} />
              </button>
              <p>{qty}</p>
              <button
                type="button"
                className="counter-btn counter-plus"
                onClick={() => addToCart(id)}
                aria-label={`Add one more ${name}`}
              >
                <PlusIcon size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FoodItem
