import React, { useContext, useEffect } from 'react'
import './Verify.css'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { StoreContext } from '../../context/storeContext';
import axios from 'axios';

const Verify = () => {

    const [searchParams, setSearchParams] = useSearchParams();
    const success = searchParams.get("success")
    const orderId = searchParams.get("orderId")
    const sessionId = searchParams.get("session_id")
    const { url, setCartItems, setPromoCode, setCookingNote } = useContext(StoreContext);
    const navigate = useNavigate();

    const verifyPayment = async () => {
        try {
            const response = await axios.post(url + "/api/order/verify", {
                success,
                orderId,
                sessionId
            });
            if (response.data?.success) {
                setCartItems({});
                setPromoCode("");
                setCookingNote("");
                navigate("/myorders", { replace: true });
            } else {
                navigate("/cart", { replace: true });
            }
        } catch {
            navigate("/cart", { replace: true });
        }
    }

    useEffect(()=>{
        verifyPayment();
    },[])

  return (
    <div className="verify">
      <div className="verify-card">
        <span className="verify-pill">Step 3 of 3 • Stripe Checkout</span>
        <div className="spinner" aria-label="Verifying payment" />
        <h1>Verifying Your Payment</h1>
        <p>Hold tight while we confirm your Stripe session and lock in your kitchen order.</p>
      </div>
    </div>
  )
}

export default Verify
