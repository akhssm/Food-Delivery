import React, { useContext, useState } from 'react'
import './Home.css'
import Header from '../../components/Header/Header'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay'
import AppDownload from '../../components/AppDownload/AppDownload'
import { StoreContext } from '../../context/storeContext'
import { useNavigate } from 'react-router-dom'
import { BagIcon } from '../../components/Icons/Icons'

const Home = () => {
  const [category, setCategory] = useState("All");
  const { cartItems, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  const totalItems = Object.values(cartItems || {}).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );
  const subtotal = getTotalCartAmount();

  return (
    <div className="home-page">
      <Header />
      <ExploreMenu category={category} setCategory={setCategory} />
      <FoodDisplay category={category} />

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

      <AppDownload />
    </div>
  )
}

export default Home
