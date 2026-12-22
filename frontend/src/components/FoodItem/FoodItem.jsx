import React, { useContext } from 'react'
import './FoodItem.css'
import { StoreContext } from '../../context/storeContext'
import { MinusIcon, PlusIcon, StarRating } from '../Icons/Icons'

const FoodItem = ({ id, name, category, price, description, image, veg = true, flavour = "", rating = 4.5, onQuickView }) => {
  const { cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const qty = cartItems?.[id] || 0;

  return (
    <div className='food-item'>
      <div className="food-item-image-container" onClick={onQuickView}>
        <img className='food-item-image' src={url + "/images/" + image} alt={name} />
        {category && <span className="food-item-badge">{category}</span>}
        <span
          className={`food-veg-mark ${veg ? 'veg' : 'non-veg'}`}
          title={veg ? 'Pure Veg' : 'Non-Veg'}
          aria-label={veg ? 'Vegetarian' : 'Non-Vegetarian'}
        >
          <span className="food-veg-dot" />
        </span>
        <div onClick={(e) => e.stopPropagation()}>
          {qty === 0 ? (
            <button
              type="button"
              className='food-add-btn'
              onClick={() => addToCart(id)}
              aria-label={`Add ${name} to cart`}
            >
              <PlusIcon size={17} />
            </button>
          ) : (
            <div className='food-item-counter'>
              <button
                type="button"
                className="counter-btn counter-minus"
                onClick={() => removeFromCart(id)}
                aria-label={`Remove one ${name}`}
              >
                <MinusIcon size={14} />
              </button>
              <p>{qty}</p>
              <button
                type="button"
                className="counter-btn counter-plus"
                onClick={() => addToCart(id)}
                aria-label={`Add one more ${name}`}
              >
                <PlusIcon size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="food-item-info" onClick={onQuickView}>
        <div className="food-item-name-rating">
          <p>{name}</p>
          <span className="food-rating-pill">
            <StarRating rating={rating} />
            <span className="food-rating-num">{Number(rating).toFixed(1)}</span>
          </span>
        </div>
        {flavour && <span className="food-flavour-tag">{flavour}</span>}
        <p className="food-item-description">{description}</p>
        <div className="food-item-bottom">
          <p className="food-item-price">${price}</p>
          <span className="food-item-quickview">Quick View →</span>
        </div>
      </div>
    </div>
  )
}

export default FoodItem
