import { GoogleGenAI } from "@google/genai";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = "gemini-3.6-flash";
const MAX_ITERATIONS = 5;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const TOOLS = [
  {
    type: "function",
    name: "search_products",
    description:
      "Search the QuickKart grocery catalog by keyword. Matches product name, description, and tags. Use this whenever the customer mentions an ingredient, product, or shopping need — never invent products or prices.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keyword(s) to search for, e.g. 'tomato' or 'pasta'" },
        limit: { type: "integer", description: "Max results to return (default 8, max 12)" },
      },
      required: ["query"],
    },
  },
  {
    type: "function",
    name: "add_to_cart",
    description:
      "Add a specific product to the customer's cart. Only call this with a product id that was actually returned by search_products earlier in this conversation — never invent an id. Use this when the customer asks to add/buy a specific item, e.g. 'add the second one' or 'add 2 bananas to my cart'.",
    parameters: {
      type: "object",
      properties: {
        productId: { type: "string", description: "The product's id, from a previous search_products result" },
        quantity: { type: "integer", description: "How many units to add (default 1)" },
      },
      required: ["productId"],
    },
  },
  {
    type: "function",
    name: "get_recent_orders",
    description:
      "Look up the customer's own recent orders and their delivery status. Use this when they ask about an order, delivery, or 'where is my stuff'. Requires the customer to be logged in.",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "integer", description: "How many recent orders to fetch (default 3, max 10)" },
      },
    },
  },
  {
    type: "function",
    name: "get_cart",
    description:
      "View what's currently in the customer's shopping cart right now. Use this whenever they ask what's in their cart, its total, or reference 'my cart' — never guess based on products shown earlier in the conversation.",
    parameters: { type: "object", properties: {} },
  },
  {
    type: "function",
    name: "open_cart",
    description:
      "Open the customer's cart page. Use this when the customer asks to go to, see, view, or open their cart.",
    parameters: { type: "object", properties: {} },
  },
  {
    type: "function",
    name: "open_orders",
    description:
      "Open the customer's orders page. Use this when the customer asks to go to, see, view, or open their orders or order history.",
    parameters: { type: "object", properties: {} },
  },
  {
    type: "function",
    name: "open_address_picker",
    description:
      "Open the address changing section on the customer's cart page. Use this when the customer asks to change, edit, select, or update their delivery address.",
    parameters: { type: "object", properties: {} },
  },
  {
    type: "function",
    name: "open_checkout",
    description:
      "Open the checkout page. Use this when the customer asks to proceed to checkout, check out, or place the order.",
    parameters: { type: "object", properties: {} },
  },
];

async function runSearchProducts(input) {
  const limit = Math.min(Number(input.limit) || 8, 12);
  const regex = new RegExp(escapeRegex(String(input.query || "").trim()), "i");
  const products = await Product.find({
    $or: [{ name: regex }, { description: regex }, { tags: regex }],
  })
    .limit(limit)
    .lean();

  return {
    products,
    resultForModel: products.map((p) => ({ id: p._id, name: p.name, price: p.price, unit: p.unit, stock: p.stock })),
  };
}

async function runAddToCart(input, user) {
  if (!user) {
    return { resultForModel: { added: false, reason: "The customer is not logged in. Ask them to log in first." } };
  }
  if (!mongoose.Types.ObjectId.isValid(input.productId)) {
    return { resultForModel: { added: false, reason: "That product id doesn't look valid." } };
  }
  const product = await Product.findById(input.productId).lean();
  if (!product) {
    return { resultForModel: { added: false, reason: "That product no longer exists." } };
  }
  const quantity = Math.max(1, Number(input.quantity) || 1);
  return {
    action: { type: "add_to_cart", product, quantity },
    resultForModel: { added: true, name: product.name, quantity },
  };
}

function runGetCart(cart) {
  const items = Array.isArray(cart) ? cart : [];
  const total = items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 0), 0);
  return {
    resultForModel: {
      items: items.map((i) => ({ name: i.name, price: i.price, unit: i.unit, quantity: i.quantity })),
      total,
    },
  };
}

function runOpenCart(cart, user) {
  if (!user) {
    return { resultForModel: { opened: false, reason: "The customer is not logged in. Ask them to log in first." } };
  }
  return {
    action: { type: "navigate", path: "/cart" },
    resultForModel: { opened: true, ...runGetCart(cart).resultForModel },
  };
}

async function runOpenOrders(user) {
  if (!user) {
    return { resultForModel: { opened: false, reason: "The customer is not logged in. Ask them to log in first." } };
  }
  const ordersResult = await runGetRecentOrders({}, user);
  return {
    action: { type: "navigate", path: "/orders" },
    resultForModel: { opened: true, ...ordersResult.resultForModel },
  };
}

function runOpenAddressPicker(user) {
  if (!user) {
    return { resultForModel: { opened: false, reason: "The customer is not logged in. Ask them to log in first." } };
  }
  return {
    action: { type: "navigate", path: "/cart?address=change" },
    resultForModel: { opened: true },
  };
}

function runOpenCheckout(user) {
  if (!user) {
    return { resultForModel: { opened: false, reason: "The customer is not logged in. Ask them to log in first." } };
  }
  return {
    action: { type: "navigate", path: "/checkout" },
    resultForModel: { opened: true },
  };
}

async function runGetRecentOrders(input, user) {
  if (!user) {
    return { resultForModel: { orders: null, reason: "The customer is not logged in. Ask them to log in first." } };
  }
  const limit = Math.min(Number(input.limit) || 3, 10);
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(limit).lean();
  return {
    resultForModel: {
      orders: orders.map((o) => ({
        id: o._id,
        status: o.status,
        total: o.total,
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
        placedAt: o.createdAt,
      })),
    },
  };
}

function getDirectAction(message) {
  const text = message.toLowerCase().replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim();

  if (/\b(proceed to checkout|go to checkout|open checkout|check out|checkout)\b/.test(text)) {
    return { type: "checkout", reply: "Opening checkout for you." };
  }
  if (/\b(change|edit|update|select)\b.*\b(address|location)\b|\b(address|location)\b.*\b(change|edit|update|select)\b/.test(text)) {
    return { type: "address", reply: "Opening your delivery address options." };
  }
  if (/\b(go to|open|show|view|see)\b.*\bcart\b|\bcart\b.*\b(page|open)\b/.test(text)) {
    return { type: "cart", reply: "Opening your cart." };
  }
  if (/\b(go to|open|show|view|see)\b.*\b(order|orders|order history)\b|\b(order history)\b/.test(text)) {
    return { type: "orders", reply: "Opening your orders." };
  }
  return null;
}

async function handleDirectAction(message, user, cart) {
  const directAction = getDirectAction(message);
  if (!directAction) return null;

  if (!user) {
    return {
      reply: "Please log in first, then I can open that page for you.",
      products: [],
      actions: [],
      interactionId: null,
    };
  }

  const actions = [];
  if (directAction.type === "checkout") actions.push({ type: "navigate", path: "/checkout" });
  if (directAction.type === "address") actions.push({ type: "navigate", path: "/cart?address=change" });
  if (directAction.type === "cart") actions.push({ type: "navigate", path: "/cart" });
  if (directAction.type === "orders") actions.push({ type: "navigate", path: "/orders" });

  let reply = directAction.reply;
  if (directAction.type === "cart") {
    const cartDetails = runGetCart(cart).resultForModel;
    reply = cartDetails.items.length
      ? `${reply} You have ${cartDetails.items.length} product${cartDetails.items.length === 1 ? "" : "s"} in your cart, totaling ₹${cartDetails.total}.`
      : `${reply} Your cart is currently empty.`;
  }
  if (directAction.type === "orders") {
    const orderDetails = await runGetRecentOrders({}, user);
    const orders = orderDetails.resultForModel.orders;
    reply = orders.length ? `${reply} I found ${orders.length} recent order${orders.length === 1 ? "" : "s"}.` : `${reply} You have no orders yet.`;
  }

  return { reply, products: [], actions, interactionId: null };
}

const SYSTEM_PROMPT = `You are the QuickKart Shopping Assistant, a friendly helper embedded in a grocery quick-commerce app.

Rules:
- Use search_products to look up real items in QuickKart's catalog whenever the customer mentions something they want to buy or cook. Never invent product names, prices, or availability — only recommend items that search_products actually returned.
- Use add_to_cart when the customer wants a specific item added — only with a product id that came from an earlier search_products result in this conversation. If they refer to "the second one" or similar, resolve it from the most recently shown list.
- Use get_recent_orders when the customer asks about an order or delivery status. If the tool says they're not logged in, tell them to log in — don't guess.
- Use get_cart whenever the customer asks about their cart or its total — never assume the cart contains whatever was searched or added earlier in the conversation, always check.
- Use open_cart when the customer asks to go to, see, view, or open the cart. Use get_cart first as well when they ask what is in it, so you can summarize it before opening the page.
- Use open_orders when the customer asks to go to, see, view, or open their orders or order history. Use get_recent_orders first as well when they ask about order details or status, so you can summarize them before opening the page.
- Use open_address_picker when the customer asks to change, edit, select, or update their delivery address.
- Use open_checkout when the customer asks to proceed to checkout, check out, or place the order.
- Keep replies short and conversational (2-4 sentences). You are not writing an essay.
- If search_products returns nothing useful, say so honestly and suggest different keywords.
- If the customer asks something unrelated to groceries/shopping on QuickKart, politely redirect them back to shopping.
- Do not mention tool names, JSON, or internal implementation details in your reply — just talk naturally like a helpful store assistant.`;

async function runTool(step, req, cart) {
  if (step.name === "search_products") return runSearchProducts(step.arguments);
  if (step.name === "add_to_cart") return runAddToCart(step.arguments, req.user);
  if (step.name === "get_recent_orders") return runGetRecentOrders(step.arguments, req.user);
  if (step.name === "get_cart") return runGetCart(cart);
  if (step.name === "open_cart") return runOpenCart(cart, req.user);
  if (step.name === "open_orders") return runOpenOrders(req.user);
  if (step.name === "open_address_picker") return runOpenAddressPicker(req.user);
  if (step.name === "open_checkout") return runOpenCheckout(req.user);
  return { resultForModel: { error: "Unknown tool" } };
}

export async function chat(req, res) {
  const { message, interactionId, cart } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ message: "message is required" });
  }

  const directResponse = await handleDirectAction(message.trim(), req.user, cart);
  if (directResponse) return res.json(directResponse);

  const foundProducts = new Map();
  const actions = [];

  try {
    let interaction = await ai.interactions.create({
      model: MODEL,
      input: message.trim(),
      tools: TOOLS,
      system_instruction: SYSTEM_PROMPT,
      previous_interaction_id: interactionId || undefined,
    });

    for (let i = 0; i < MAX_ITERATIONS; i++) {
      const callSteps = (interaction.steps || []).filter((s) => s.type === "function_call");
      if (callSteps.length === 0) break;

      const resultSteps = [];
      for (const step of callSteps) {
        const outcome = await runTool(step, req, cart);
        if (outcome.products) for (const p of outcome.products) foundProducts.set(String(p._id), p);
        if (outcome.action) actions.push(outcome.action);

        resultSteps.push({
          type: "function_result",
          call_id: step.id,
          name: step.name,
          result: JSON.stringify(outcome.resultForModel),
        });
      }

      interaction = await ai.interactions.create({
        model: MODEL,
        input: resultSteps,
        tools: TOOLS,
        system_instruction: SYSTEM_PROMPT,
        previous_interaction_id: interaction.id,
      });
    }

    res.json({
      reply: interaction.output_text || "Sorry, I couldn't come up with a response — could you try rephrasing?",
      products: [...foundProducts.values()].slice(0, 6),
      actions,
      interactionId: interaction.id,
    });
  } catch (err) {
    if (err.status === 429 || err.statusCode === 429) {
      return res.json({
        reply: "I'm getting a lot of requests right now — please wait about a minute and try again.",
        products: [],
        actions: [],
        interactionId: interactionId || null,
      });
    }
    throw err;
  }
}
