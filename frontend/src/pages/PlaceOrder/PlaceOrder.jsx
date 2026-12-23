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
    const orderItems = [];
    food_list.forEach((item) => {
      if (cartItems[item._id] > 0) {
        orderItems.push({ ...item, quantity: cartItems[item._id] });
      }
    });

    const orderData = {
      address: data,
      items: orderItems,
      amount: summary.total,
      promoCode: summary.appliedPromo || promoCode || '',
      cookingNote: cookingNote || user?.deliveryNote || '',
      noCutlery
    };

    const response = await axios.post(url + '/api/order/place', orderData, { headers: { token } });
    if (response.data.success) {
      const { session_url } = response.data;
      window.location.replace(session_url);
    } else {
      alert('Error placing order. Please try again.');
    }
  };

  useEffect(() => {
    if (!token || summary.subtotal === 0) {
      navigate('/cart');
    }
  }, [token, summary.subtotal]);

  return (
    <form onSubmit={placeOrder} className="place-order">
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input required name="firstName" onChange={onChangeHandler} value={data.firstName} type="text" placeholder="First Name" />
          <input required name="lastName" onChange={onChangeHandler} value={data.lastName} type="text" placeholder="Last Name" />
        </div>
        <input required name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="Email address" />
        <input required name="street" onChange={onChangeHandler} value={data.street} type="text" placeholder="Street" />
        <div className="multi-fields">
          <input required name="city" onChange={onChangeHandler} value={data.city} type="text" placeholder="City" />
          <input required name="state" onChange={onChangeHandler} value={data.state} type="text" placeholder="State" />
        </div>
        <div className="multi-fields">
          <input required name="zipcode" onChange={onChangeHandler} value={data.zipcode} type="text" placeholder="Zip code" />
          <input required name="country" onChange={onChangeHandler} value={data.country} type="text" placeholder="Country" />
        </div>
        <input required name="phone" onChange={onChangeHandler} value={data.phone} type="text" placeholder="Phone" />
      </div>

      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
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
                <div className="cart-total-details">
                  <p>Promo ({summary.appliedPromo})</p>
                  <p>-${summary.discount.toFixed(2)}</p>
                </div>
              </>
            )}
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>${summary.total.toFixed(2)}</b>
            </div>
          </div>
          <button type="submit">PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
