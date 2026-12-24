import axios from "axios";
import { createContext, useEffect, useState } from "react";

export const StoreContext = createContext(null);

export const PROMO_CODES = {
    TOMATO20: {
        label: "20% off (up to $6)",
        calcDiscount: (subtotal) => Math.min(6, Number((subtotal * 0.2).toFixed(2)))
    },
    FREEDEL: {
        label: "Free Delivery ($2 off)",
        calcDiscount: () => 0
    }
};

const StoreContextProvider = (props) => {

    const [cartItems, setCartItems] = useState({});
    const url = import.meta.env.VITE_BACKEND_URL || "https://food-delivery-backend-7ntt.onrender.com";
    const [token, setToken] = useState(() => localStorage.getItem("token") || "");
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [food_list, setFoodList] = useState([]);
    const [promoCode, setPromoCode] = useState("");
    const [cookingNote, setCookingNote] = useState("");
    const [noCutlery, setNoCutlery] = useState(true);

    const addToCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: (prev?.[itemId] || 0) + 1 }));
        if (token) {
            await axios.post(url + "/api/cart/add", { itemId }, { headers: { token } });
        }
    };

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: Math.max(0, (prev?.[itemId] || 0) - 1) }));
        if (token) {
            await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } });
        }
    };

    const clearCartItem = async (itemId) => {
        const count = Number(cartItems?.[itemId] || 0);
        if (count <= 0) return;
        setCartItems((prev) => {
            const next = { ...prev };
            delete next[itemId];
            return next;
        });
        if (token) {
            for (let i = 0; i < count; i += 1) {
                await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } });
            }
        }
    };

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                const itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return totalAmount;
    };

    const getCartSummary = () => {
        const itemCount = Object.values(cartItems || {}).reduce(
            (sum, qty) => sum + (qty > 0 ? qty : 0),
            0
        );
        const subtotal = getTotalCartAmount();
        if (subtotal === 0) {
            return { itemCount: 0, subtotal: 0, deliveryFee: 0, discount: 0, total: 0, appliedPromo: "" };
        }
        const normalizedPromo = (promoCode || "").trim().toUpperCase();
        const deliveryFee = normalizedPromo === "FREEDEL" ? 0 : 2;
        const discount = normalizedPromo === "TOMATO20" ? PROMO_CODES.TOMATO20.calcDiscount(subtotal) : 0;
        const total = Number(Math.max(0, subtotal + deliveryFee - discount).toFixed(2));
        return {
            itemCount,
            subtotal,
            deliveryFee,
            discount,
            total,
            appliedPromo: PROMO_CODES[normalizedPromo] ? normalizedPromo : ""
        };
    };

    const fetchFoodList = async () => {
        try {
            const response = await axios.get(url + "/api/food/list");
            setFoodList(response.data?.data || []);
        } catch (error) {
            console.log(error);
        }
    };

    const handleExpiredSession = (message) => {
        const msg = String(message || "").toLowerCase();
        if (msg.includes("not authorised") || msg.includes("expired") || msg === "error") {
            localStorage.removeItem("token");
            setToken("");
            setUser(null);
            setCartItems({});
        }
    };

    const loadCartData = async (activeToken) => {
        try {
            const response = await axios.post(url + "/api/cart/get", {}, { headers: { token: activeToken } });
            if (response.data?.success) {
                setCartItems(response.data.cartData || {});
            } else {
                handleExpiredSession(response.data?.message);
            }
        } catch (error) {
            console.log(error);
        }
    };

    const loadUserProfile = async (activeToken) => {
        try {
            const response = await axios.get(url + "/api/user/profile", { headers: { token: activeToken } });
            if (response.data?.success) {
                setUser(response.data.user);
            } else {
                handleExpiredSession(response.data?.message);
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            const savedToken = localStorage.getItem("token");
            if (savedToken) {
                setToken(savedToken);
                await Promise.all([loadCartData(savedToken), loadUserProfile(savedToken)]);
            }
        }
        loadData();
    }, []);

    useEffect(() => {
        if (token && !user) {
            loadUserProfile(token);
        }
    }, [token]);

    const contextValue = {
        food_list,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        clearCartItem,
        getTotalCartAmount,
        getCartSummary,
        promoCode,
        setPromoCode,
        cookingNote,
        setCookingNote,
        noCutlery,
        setNoCutlery,
        loadCartData,
        loadUserProfile,
        user,
        setUser,
        searchQuery,
        setSearchQuery,
        url,
        token,
        setToken
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;
