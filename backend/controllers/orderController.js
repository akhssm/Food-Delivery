import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// Placing user order for frontend
const placeOrder = async (req, res) => {

    const frontend_url = process.env.FRONTEND_URL || "https://food-delivery-frontend-e9mi.onrender.com"

    try {
        const subtotal = req.body.items.reduce(
            (sum, it) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
            0
        );
        const promo = (req.body.promoCode || "").trim().toUpperCase();
        const deliveryFee = promo === "FREEDEL" ? 0 : 2;
        const discount = promo === "TOMATO20" ? Math.min(6, Number((subtotal * 0.2).toFixed(2))) : 0;
        const serverTotal = Number(Math.max(0, subtotal + deliveryFee - discount).toFixed(2));

        const newOrder = new orderModel({
            userId: req.userId,
            items: req.body.items,
            amount: serverTotal || req.body.amount,
            address: {
                ...(req.body.address || {}),
                ...(req.body.cookingNote ? { cookingNote: req.body.cookingNote } : {}),
                ...(typeof req.body.noCutlery === "boolean" ? { noCutlery: req.body.noCutlery } : {}),
                ...(promo ? { promoCode: promo } : {})
            }
        })
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.userId, { cartData: {} });

        const line_items = req.body.items.map((item)=>({
            price_data:{
                currency:"inr",
                product_data:{
                    name: item.name
                },
                unit_amount: Math.round(item.price*100*80)
            },
            quantity: item.quantity
        }))

        if (deliveryFee > 0) {
            line_items.push({
                price_data:{
                    currency:"inr",
                    product_data:{
                        name:"Delivery Charges"
                    },
                    unit_amount: deliveryFee*100*80
                },
                quantity: 1
            })
        }

        const sessionPayload = {
            line_items: line_items,
            mode: 'payment',
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
        };

        if (discount > 0) {
            const coupon = await stripe.coupons.create({
                amount_off: Math.round(discount * 100 * 80),
                currency: 'inr',
                duration: 'once',
                name: 'TOMATO20 Promo'
            });
            sessionPayload.discounts = [{ coupon: coupon.id }];
        }

        const session = await stripe.checkout.sessions.create(sessionPayload)

        res.json({success: true, session_url: session.url})

    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

const verifyOrder = async (req, res) => {
    const {orderId, success} = req.body;
    try {
        if (success=="true") {
            await orderModel.findByIdAndUpdate(orderId, {payment: true});
            res.json({success: true, message: 'Paid'})
        }
        else {
            await orderModel.findByIdAndDelete(orderId);
            res.json({success: false, message: "Not Paid"})
        }
        
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

// User orders for frontend

const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({userId:req.userId});
        res.json({success: true, data: orders})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

// Listing orders for admin panel
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({});
        res.json({success: true, data: orders})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

// api for updating order status
const updateStatus = async (req, res) => {
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId, {status: req.body.status})
        res.json({success: true, message: "Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

export {placeOrder, verifyOrder, userOrders, listOrders, updateStatus}
