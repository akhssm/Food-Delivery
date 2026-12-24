import mongoose from "mongoose";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const ALLOWED_ORDER_STATUSES = ["Food Processing", "Out for delivery", "Delivered"];

// Placing user order for frontend
const placeOrder = async (req, res) => {

    const frontend_url = process.env.FRONTEND_URL || "https://food-delivery-frontend-e9mi.onrender.com"

    try {
        const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
        if (rawItems.length === 0) {
            return res.json({ success: false, message: "Your cart is empty" });
        }

        const requestedIds = rawItems
            .map((it) => String(it?._id || ""))
            .filter((id) => mongoose.Types.ObjectId.isValid(id));

        const dbFoods = requestedIds.length
            ? await foodModel.find({ _id: { $in: requestedIds } }).lean()
            : [];
        const foodById = new Map(dbFoods.map((f) => [String(f._id), f]));

        const verifiedItems = [];
        for (const raw of rawItems) {
            const qty = Math.floor(Number(raw?.quantity) || 0);
            if (qty <= 0) continue;
            const dbFood = foodById.get(String(raw?._id || ""));
            if (!dbFood) {
                return res.json({ success: false, message: "One or more items are no longer available" });
            }
            verifiedItems.push({
                _id: dbFood._id,
                name: dbFood.name,
                price: Number(dbFood.price),
                image: dbFood.image,
                category: dbFood.category,
                quantity: qty
            });
        }

        if (verifiedItems.length === 0) {
            return res.json({ success: false, message: "No valid items in order" });
        }

        const subtotal = Number(
            verifiedItems.reduce((sum, it) => sum + it.price * it.quantity, 0).toFixed(2)
        );
        const promo = (req.body.promoCode || "").trim().toUpperCase();
        const deliveryFee = promo === "FREEDEL" ? 0 : 2;
        const discount = promo === "TOMATO20" ? Math.min(6, Number((subtotal * 0.2).toFixed(2))) : 0;
        const serverTotal = Number(Math.max(0, subtotal + deliveryFee - discount).toFixed(2));

        const newOrder = new orderModel({
            userId: req.userId,
            items: verifiedItems,
            amount: serverTotal,
            address: {
                ...(req.body.address || {}),
                ...(req.body.cookingNote ? { cookingNote: req.body.cookingNote } : {}),
                ...(typeof req.body.noCutlery === "boolean" ? { noCutlery: req.body.noCutlery } : {}),
                ...(promo ? { promoCode: promo } : {})
            }
        })
        await newOrder.save();

        const line_items = verifiedItems.map((item)=>({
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
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}&session_id={CHECKOUT_SESSION_ID}`,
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
        await orderModel.findByIdAndUpdate(newOrder._id, { stripeSessionId: session.id });

        res.json({success: true, session_url: session.url})

    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error placing order"})
    }
}

const verifyOrder = async (req, res) => {
    const { orderId, success, sessionId } = req.body;
    try {
        if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.json({ success: false, message: "Invalid order ID" });
        }

        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Order not found" });
        }

        if (success === "true" || success === true) {
            const lookupSessionId = sessionId || order.stripeSessionId;
            if (!lookupSessionId) {
                return res.json({ success: false, message: "Missing Stripe session for verification" });
            }
            if (order.stripeSessionId && sessionId && sessionId !== order.stripeSessionId) {
                return res.json({ success: false, message: "Payment session mismatch" });
            }

            const session = await stripe.checkout.sessions.retrieve(lookupSessionId);
            if (session?.payment_status !== "paid") {
                return res.json({ success: false, message: "Payment has not been completed" });
            }

            if (!order.payment) {
                await orderModel.findByIdAndUpdate(orderId, { payment: true });
            }
            await userModel.findByIdAndUpdate(order.userId, { cartData: {} });
            return res.json({success: true, message: 'Paid'})
        }
        else {
            if (!order.payment) {
                await orderModel.findOneAndDelete({ _id: orderId, payment: false });
            }
            res.json({success: false, message: "Not Paid"})
        }
        
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error verifying payment"})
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
        const { orderId, status } = req.body;
        if (!orderId || !ALLOWED_ORDER_STATUSES.includes(status)) {
            return res.json({ success: false, message: "Invalid order ID or status" });
        }
        const updated = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
        if (!updated) {
            return res.json({ success: false, message: "Order not found" });
        }
        res.json({success: true, message: "Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

export {placeOrder, verifyOrder, userOrders, listOrders, updateStatus}
