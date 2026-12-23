import React, { useContext, useLayoutEffect, useMemo, useState } from 'react';
import './Cart.css';
import { PROMO_CODES, StoreContext } from '../../context/storeContext';
import { useNavigate } from 'react-router-dom';
import { BagIcon, MinusIcon, PlusIcon } from '../../components/Icons/Icons';

const Cart = () => {
  const {
    cartItems,
    food_list,
    addToCart,
    removeFromCart,
    clearCartItem,
    getCartSummary,
    promoCode,
    setPromoCode,
    cookingNote,
    setCookingNote,
    noCutlery,
    setNoCutlery,
    url
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoFeedback, setPromoFeedback] = useState('');

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const cartProducts = useMemo(() => {
    return (food_list || []).filter((item) => (cartItems?.[item._id] || 0) > 0);
  }, [food_list, cartItems]);

  const upsells = useMemo(() => {
    const candidates = (food_list || []).filter(
      (item) =>
        (item.category === 'Beverages' || item.category === 'Deserts') &&
        !(cartItems?.[item._id] > 0)
    );
    const sorted = [...candidates].sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));
    const beveragePick = sorted.filter((i) => i.category === 'Beverages').slice(0, 2);
    const dessertPick = sorted.filter((i) => i.category === 'Deserts').slice(0, 1);
    const combined = [...beveragePick, ...dessertPick];
    for (const item of sorted) {
      if (combined.length >= 3) break;
      if (!combined.some((c) => c._id === item._id)) combined.push(item);
    }
    return combined;
  }, [food_list, cartItems]);

  const summary = getCartSummary();

  const handleApplyPromo = (codeOverride = null) => {
    const candidate = (typeof codeOverride === 'string' ? codeOverride : promoInput)
      .trim()
      .toUpperCase();

    if (!candidate) {
      setPromoCode('');
      setPromoFeedback('Enter a promo code or tap TOMATO20 / FREEDEL.');
      return;
    }

    if (PROMO_CODES[candidate]) {
      setPromoCode(candidate);
      setPromoInput(candidate);
      setPromoFeedback(`${candidate} applied (${PROMO_CODES[candidate].label})!`);
    } else {
      setPromoFeedback(`Code "${candidate}" not recognized. Try TOMATO20 or FREEDEL.`);
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setPromoInput('');
    setPromoFeedback('');
  };

  return (
    <div className="cart-page">
      {/* Cart Showcase Hero with 3-Step Checkout Stepper */}
      <section className="cart-showcase-hero">
        <div className="cart-hero-copy">
          <div className="cart-hero-badges">
            <span className="cart-hero-pill">Step 1 of 3 • Review Basket</span>
            <span className="cart-hero-eta">Est. Delivery: 20–30 min</span>
          </div>
          <h1>
            {summary.itemCount === 0
              ? 'Your Food Basket is Empty'
              : `Your Food Basket (${summary.itemCount} ${summary.itemCount === 1 ? 'Item' : 'Items'})`}
          </h1>
          <p>
            Adjust quantities, add refreshing drinks or cooking notes, and apply a promo code before Stripe checkout.
          </p>
        </div>

        <div className="cart-stepper-card" aria-label="Checkout progress">
          <div className="cart-step active">
            <div className="cart-step-bar" />
            <strong>1. Cart</strong>
            <span>Review items</span>
          </div>
          <div className="cart-step">
            <div className="cart-step-bar" />
            <strong>2. Address</strong>
            <span>Delivery info</span>
          </div>
          <div className="cart-step">
            <div className="cart-step-bar" />
            <strong>3. Payment</strong>
            <span>Stripe secure</span>
          </div>
        </div>
      </section>

      {cartProducts.length === 0 ? (
        <section className="cart-empty-card">
          <div className="cart-empty-icon">
            <BagIcon size={28} />
          </div>
          <h2>Nothing in your basket yet</h2>
          <p>
            Browse 16 authentic cuisines and 256 freshly prepared varieties to build your meal.
          </p>
          <button type="button" className="cart-empty-btn" onClick={() => navigate('/menu')}>
            Browse Full Menu →
          </button>
        </section>
      ) : (
        <div className="cart-main-grid">
          {/* Left Column: Selected Dish Cards, Cooking Notes, Quick Upsells */}
          <div className="cart-left-col">
            <div className="cart-section-head">
              <h2>Selected Dishes</h2>
              <button type="button" className="cart-add-more-link" onClick={() => navigate('/menu')}>
                + Add more dishes
              </button>
            </div>

            <div className="cart-items-stack">
              {cartProducts.map((item) => {
                const qty = cartItems[item._id];
                const isVeg = item.veg !== false;
                return (
                  <article key={item._id} className="cart-item-card">
                    <div className="cart-item-lead">
                      <div className="cart-item-thumb-wrap">
                        <img
                          src={`${url}/images/${item.image}`}
                          alt={item.name}
                          className="cart-item-thumb"
                        />
                        <span
                          className={`cart-veg-mark ${isVeg ? 'veg' : 'non-veg'}`}
                          title={isVeg ? 'Pure Veg' : 'Non-Veg'}
                        >
                          <span className="cart-veg-dot" />
                        </span>
                      </div>

                      <div className="cart-item-meta">
                        <h3>{item.name}</h3>
                        <div className="cart-item-tags">
                          <span className="cart-flavour-pill">
                            {item.flavour || item.category}
                          </span>
                          <span className="cart-unit-price">${item.price} each</span>
                        </div>
                      </div>
                    </div>

                    <div className="cart-item-controls">
                      <div className="cart-qty-stepper">
                        <button
                          type="button"
                          className="cart-qty-btn minus"
                          onClick={() => removeFromCart(item._id)}
                          aria-label={`Remove one ${item.name}`}
                        >
                          <MinusIcon size={13} />
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          className="cart-qty-btn plus"
                          onClick={() => addToCart(item._id)}
                          aria-label={`Add one more ${item.name}`}
                        >
                          <PlusIcon size={13} />
                        </button>
                      </div>

                      <strong className="cart-line-total">${item.price * qty}</strong>

                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => clearCartItem(item._id)}
                        aria-label={`Remove ${item.name} from cart`}
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Cooking / Delivery Instructions + Eco Toggle */}
            <section className="cart-notes-card">
              <div className="cart-note-field">
                <label htmlFor="cartCookingNote">Cooking / Delivery Note (Optional)</label>
                <input
                  id="cartCookingNote"
                  type="text"
                  value={cookingNote}
                  onChange={(e) => setCookingNote(e.target.value)}
                  placeholder="e.g. Less spicy, pack extra sambar, ring bell once..."
                />
              </div>

              <label className="cart-cutlery-toggle">
                <input
                  type="checkbox"
                  checked={noCutlery}
                  onChange={(e) => setNoCutlery(e.target.checked)}
                />
                <span>Skip plastic cutlery &amp; tissues (eco-friendly delivery)</span>
              </label>
            </section>

            {/* Complete Your Meal Upsells */}
            {upsells.length > 0 && (
              <section className="cart-upsells-section">
                <div className="cart-upsells-head">
                  <h3>Complete Your Meal</h3>
                  <p>Refreshing beverages &amp; desserts paired with your order</p>
                </div>

                <div className="cart-upsells-grid">
                  {upsells.map((u) => (
                    <div key={u._id} className="cart-upsell-card">
                      <img
                        src={`${url}/images/${u.image}`}
                        alt={u.name}
                        className="cart-upsell-thumb"
                      />
                      <div className="cart-upsell-info">
                        <strong>{u.name}</strong>
                        <span>${u.price}</span>
                      </div>
                      <button
                        type="button"
                        className="cart-upsell-add"
                        onClick={() => addToCart(u._id)}
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Promo Code + Order Summary */}
          <aside className="cart-right-col">
            <section className="cart-promo-card">
              <div className="cart-promo-head">
                <h3>Apply Promo Code</h3>
                {summary.appliedPromo && (
                  <button type="button" className="cart-promo-remove" onClick={handleRemovePromo}>
                    Remove
                  </button>
                )}
              </div>

              <div className="cart-promo-input-row">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code (e.g. TOMATO20)"
                  aria-label="Promo code"
                />
                <button type="button" onClick={() => handleApplyPromo()}>
                  Apply
                </button>
              </div>

              <div className="cart-promo-suggestions">
                <span>Try:</span>
                <button type="button" onClick={() => handleApplyPromo('TOMATO20')}>
                  TOMATO20
                </button>
                <button type="button" onClick={() => handleApplyPromo('FREEDEL')}>
                  FREEDEL
                </button>
              </div>

              {promoFeedback && (
                <p className={`cart-promo-feedback ${summary.appliedPromo ? 'success' : 'error'}`}>
                  {promoFeedback}
                </p>
              )}
            </section>

            <section className="cart-summary-card">
              <h2>Order Summary</h2>

              <div className="cart-summary-lines">
                <div className="cart-summary-line">
                  <span>Item Subtotal ({summary.itemCount} items)</span>
                  <strong>${summary.subtotal.toFixed(2)}</strong>
                </div>

                <div className="cart-summary-line">
                  <span>Delivery Fee</span>
                  <strong className={summary.deliveryFee === 0 ? 'free' : ''}>
                    {summary.deliveryFee === 0 ? 'FREE ($0.00)' : `$${summary.deliveryFee.toFixed(2)}`}
                  </strong>
                </div>

                {summary.discount > 0 && (
                  <div className="cart-summary-line discount">
                    <span>Promo Discount ({summary.appliedPromo})</span>
                    <strong>-${summary.discount.toFixed(2)}</strong>
                  </div>
                )}

                <div className="cart-summary-total">
                  <span>To Pay</span>
                  <strong>${summary.total.toFixed(2)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="cart-checkout-btn"
                onClick={() => navigate('/order')}
              >
                Proceed to Checkout →
              </button>

              <p className="cart-secure-note">
                100% secure Stripe payments • Instant kitchen confirmation
              </p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
