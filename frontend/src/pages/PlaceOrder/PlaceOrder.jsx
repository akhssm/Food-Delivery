import React, { useContext, useEffect, useState } from 'react';
import './PlaceOrder.css';
import { StoreContext } from '../../context/storeContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const PlaceOrder = () => {
  const {
    getCartSummary,
    promoCode,
    cookingNote,
    noCutlery,
    token,
    user,
    food_list,
    cartItems,
    url
  } = useContext(StoreContext);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [data, setData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  });

  useEffect(() => {
    if (!user) return;
    const parts = (user.name || '').trim().split(/\s+/);
    const savedFirst = parts[0] || '';
    const savedLast = parts.slice(1).join(' ') || '';
    const savedAddr = user.address || {};
    setData((prev) => ({
      firstName: prev.firstName || savedFirst,
      lastName: prev.lastName || savedLast,
      email: prev.email || user.email || '',
      street: prev.street || savedAddr.street || '',
      city: prev.city || savedAddr.city || '',
      state: prev.state || savedAddr.state || '',
      zipcode: prev.zipcode || savedAddr.zipcode || '',
      country: prev.country || savedAddr.country || '',
      phone: prev.phone || user.phone || ''
    }));
  }, [user]);

  const navigate = useNavigate();
  const summary = getCartSummary();

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    const orderItems = [];
    food_list.forEach((item) => {
      if (cartItems[item._id] > 0) {
        orderItems.push({ ...item, quantity: cartItems[item._id] });
      }
    });

    if (orderItems.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    const orderData = {
      address: data,
      items: orderItems,
      amount: summary.total,
      promoCode: summary.appliedPromo || promoCode || '',
      cookingNote: cookingNote || user?.deliveryNote || '',
      noCutlery
    };

    setSubmitting(true);
    try {
      const response = await axios.post(url + '/api/order/place', orderData, { headers: { token } });
      if (response.data?.success && response.data.session_url) {
        window.location.replace(response.data.session_url);
      } else {
        setErrorMsg(response.data?.message || 'Unable to start Stripe checkout. Please try again.');
        setSubmitting(false);
      }
    } catch {
      setErrorMsg('Network error placing order. Please try again.');
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!token || summary.subtotal === 0) {
      navigate('/cart');
    }
  }, [token, summary.subtotal]);

  return (
    <div className="place-order-page">
      <section className="checkout-showcase-hero">
        <div className="checkout-hero-copy">
          <div className="checkout-hero-badges">
            <span className="checkout-hero-pill">Step 2 of 3 • Delivery Details</span>
            <span className="checkout-hero-eta">Auto-filled from Profile</span>
          </div>
          <h1>Confirm Delivery &amp; Pay</h1>
          <p>
            Review your delivery address and order total, then complete secure payment via Stripe Checkout.
          </p>
        </div>

        <div className="checkout-stepper-card" aria-label="Checkout progress">
          <div className="checkout-step done">
            <div className="checkout-step-bar" />
            <strong>1. Cart ✓</strong>
            <span>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</span>
          </div>
          <div className="checkout-step active">
            <div className="checkout-step-bar" />
            <strong>2. Address</strong>
            <span>Delivery info</span>
          </div>
          <div className="checkout-step">
            <div className="checkout-step-bar" />
            <strong>3. Payment</strong>
            <span>Stripe secure</span>
          </div>
        </div>
      </section>

      <form onSubmit={placeOrder} className="place-order">
        <div className="place-order-left">
          <div className="place-order-card-head">
            <h2>Delivery Information</h2>
            <span>Where should our rider bring your order?</span>
          </div>

          <div className="multi-fields">
            <label className="checkout-field">
              <span>First Name</span>
              <input required name="firstName" onChange={onChangeHandler} value={data.firstName} type="text" placeholder="Akshay" />
            </label>
            <label className="checkout-field">
              <span>Last Name</span>
              <input required name="lastName" onChange={onChangeHandler} value={data.lastName} type="text" placeholder="Manda" />
            </label>
          </div>

          <label className="checkout-field">
            <span>Email Address</span>
            <input required name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="you@example.com" />
          </label>

          <label className="checkout-field">
            <span>Street Address</span>
            <input required name="street" onChange={onChangeHandler} value={data.street} type="text" placeholder="House / Flat No., Street, Landmark" />
          </label>

          <div className="multi-fields">
            <label className="checkout-field">
              <span>City</span>
              <input required name="city" onChange={onChangeHandler} value={data.city} type="text" placeholder="Hyderabad" />
            </label>
            <label className="checkout-field">
              <span>State</span>
              <input required name="state" onChange={onChangeHandler} value={data.state} type="text" placeholder="Telangana" />
            </label>
          </div>

          <div className="multi-fields">
            <label className="checkout-field">
              <span>Zip Code</span>
              <input required name="zipcode" onChange={onChangeHandler} value={data.zipcode} type="text" placeholder="500001" />
            </label>
            <label className="checkout-field">
              <span>Country</span>
              <input required name="country" onChange={onChangeHandler} value={data.country} type="text" placeholder="India" />
            </label>
          </div>

          <label className="checkout-field">
            <span>Phone Number</span>
            <input required name="phone" onChange={onChangeHandler} value={data.phone} type="text" placeholder="+91 98765 43210" />
          </label>
        </div>

        <div className="place-order-right">
          <div className="cart-total">
            <h2>Order Summary</h2>
            <div className="checkout-summary-rows">
              <div className="cart-total-details">
                <p>Items ({summary.itemCount})</p>
                <p>${summary.subtotal.toFixed(2)}</p>
              </div>
              <hr />
              <div className="cart-total-details">
                <p>Delivery Fee</p>
                <p>{summary.deliveryFee === 0 ? 'FREE ($0.00)' : `$${summary.deliveryFee.toFixed(2)}`}</p>
              </div>
              {summary.discount > 0 && (
                <>
                  <hr />
                  <div className="cart-total-details checkout-discount-row">
                    <p>Promo ({summary.appliedPromo})</p>
                    <p>-${summary.discount.toFixed(2)}</p>
                  </div>
                </>
              )}
              <hr />
              <div className="cart-total-details checkout-total-row">
                <b>Total</b>
                <b>${summary.total.toFixed(2)}</b>
              </div>
            </div>

            {errorMsg && <p className="place-order-error">{errorMsg}</p>}

            <button type="submit" className="checkout-submit-btn" disabled={submitting}>
              {submitting ? 'REDIRECTING TO STRIPE...' : 'Proceed to Stripe Payment →'}
            </button>
            <button
              type="button"
              className="checkout-back-btn"
              onClick={() => navigate('/cart')}
              disabled={submitting}
            >
              ← Back to Basket
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PlaceOrder;
