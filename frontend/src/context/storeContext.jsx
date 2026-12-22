import axios from "axios";
import { createContext, useEffect, useState } from "react";

export const StoreContext = createContext(null)

const StoreContextProvider = (props) => {

    const [cartItems, setCartItems] = useState({});
    const url = import.meta.env.VITE_BACKEND_URL || "https://food-delivery-backend-7ntt.onrender.com"
    const [token, setToken] = useState(() => localStorage.getItem("token") || "");
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [food_list, setFoodList] = useState([])

    const addToCart = async (itemId) => {
        if (!cartItems[itemId]) {
            setCartItems((prev) => ({ ...prev, [itemId]: 1 }))
        }
        else {
            setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }))
        }
        if (token) {
            await axios.post(url + "/api/cart/add", {itemId}, {headers:{token}})
        }
    }

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }))

        if (token) {
            await axios.post(url + "/api/cart/remove", {itemId}, {headers:{token}})
        }
    }

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return totalAmount;
    }

    const fetchFoodList = async () => {
        const response = await axios.get(url + "/api/food/list")
        setFoodList(response.data.data)
    }

    const loadCartData = async (activeToken) => {
        const response = await axios.post(url + "/api/cart/get", {}, {headers:{token: activeToken}});
        setCartItems(response.data.cartData || {});
    }

    const loadUserProfile = async (activeToken) => {
        try {
            const response = await axios.get(url + "/api/user/profile", {headers:{token: activeToken}});
            if (response.data.success) {
                setUser(response.data.user);
            }
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(()=>{
        async function loadData() {
            await fetchFoodList()
            const savedToken = localStorage.getItem("token");
            if (savedToken) {
                setToken(savedToken);
                await Promise.all([loadCartData(savedToken), loadUserProfile(savedToken)]);
            }
        }
        loadData();
    },[])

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
        getTotalCartAmount,
        loadCartData,
        loadUserProfile,
        user,
        setUser,
        searchQuery,
        setSearchQuery,
        url,
        token,
        setToken
    }

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )
}

export default StoreContextProvider;
