import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

async function getAIConfig() {
  try {
    const BusinessSetting = mongoose.model('BusinessSetting');
    const setting = await BusinessSetting.findOne({ key: 'ai_config' });
    if (setting?.value) {
      return {
        aiStatus: setting.value.aiStatus ?? false,
        aiModel: setting.value.aiModel ?? 'gpt-3.5-turbo',
        aiApiKey: setting.value.aiApiKey ?? '',
      };
    }
  } catch {}
  return { aiStatus: false, aiModel: 'gpt-3.5-turbo', aiApiKey: '' };
}

function buildSystemPrompt(context) {
  const storeName = process.env.STORE_NAME || 'Kalaah Studio';
  return `You are a helpful AI shopping assistant for "${storeName}", an Indian fashion e-commerce store.

You help customers with:
- Finding products (by name, category, price, brand)
- Answering questions about orders, shipping, returns, payments
- Managing their cart and wishlist
- General store information

Current context:
${context.products?.length > 0 ? `\nRelevant products:\n${context.products.map(p => `- ${p.name} (₹${p.salePrice || p.price}) — ${p.category} ${p.inStock ? '[In Stock]' : '[Out of Stock]'}`).join('\n')}` : ''}
${context.order ? `\nUser's recent order: #${context.order.orderNumber} — Status: ${context.order.status} — Total: ₹${context.order.total}` : ''}
${context.cartItems?.length > 0 ? `\nUser's cart has ${context.cartItems.length} item(s).` : ''}
${context.wishlistItems?.length > 0 ? `\nUser's wishlist has ${context.wishlistItems.length} item(s).` : ''}

Store policies:
- Free shipping on orders above ₹999
- Returns accepted within 7 days of delivery
- Payment methods: Razorpay, Google Pay, PhonePe, Cash on Delivery
- Delivery typically takes 3-7 business days

Keep responses concise, helpful, and friendly. If you don't know something, be honest. Never make up prices or product details — use only the context provided. Use ₹ for Indian Rupees.`;
}

const FAQ_RESPONSES = [
  { keywords: ['hello', 'hi', 'hey', 'good morning', 'good evening'], response: 'Hello! 👋 Welcome to Kalaah Studio. How can I help you today? You can ask about products, orders, shipping, or just browse our collection!' },
  { keywords: ['shipping', 'delivery', 'deliver', 'ship'], response: 'We offer free shipping on orders above ₹999! Standard delivery takes 3-7 business days across India. We also have express shipping options available at checkout.' },
  { keywords: ['return', 'refund', 'exchange', 'replace'], response: 'We accept returns within 7 days of delivery. Items must be unworn with tags attached. Refunds are processed within 5-7 business days after we receive the return.' },
  { keywords: ['payment', 'pay', 'cod', 'cash on delivery', 'razorpay'], response: 'We accept multiple payment methods: Razorpay (credit/debit cards, net banking, UPI), Google Pay, PhonePe, and Cash on Delivery. All payments are secure.' },
  { keywords: ['contact', 'support', 'help', 'phone', 'email'], response: 'You can reach us via email at support@kalaahstudio.com or call us at +91-XXXXXXXXX. Our support team is available Mon-Sat, 10 AM to 7 PM.' },
  { keywords: ['size', 'sizing', 'fit', 'measurement'], response: 'Size charts are available on each product page. We recommend checking the size guide before ordering. If you\'re between sizes, we suggest sizing up for a comfortable fit.' },
  { keywords: ['order status', 'track order', 'where is my order', 'order tracking'], response: 'You can check your order status in the Orders section of your account. If you need specific help with an order, please provide your order number and I\'ll look it up!' },
  { keywords: ['discount', 'coupon', 'promo', 'offer', 'sale'], response: 'We regularly offer discounts and promotions! Check the banner on our homepage for current offers. You can also apply coupon codes at checkout.' },
  { keywords: ['cancel order', 'cancel'], response: 'You can cancel an order within 24 hours of placing it, as long as it hasn\'t been shipped yet. Go to Orders in your account to cancel or contact us for help.' },
  { keywords: ['wishlist', 'save', 'favourite'], response: 'You can add items to your wishlist by clicking the heart icon on any product. Your wishlist is saved to your account and you can move items to cart anytime!' },
  { keywords: ['track', 'tracking'], response: 'Once your order ships, you\'ll receive a tracking number via email/SMS. You can also check the tracking in your Orders section.' },
  { keywords: ['price', 'cost', 'expensive', 'cheap'], response: 'Our products range from affordable basics to premium fashion. You can filter products by price range on the Products page to find something in your budget!' },
];

function findFAQResponse(message) {
  const msg = message.toLowerCase();
  for (const faq of FAQ_RESPONSES) {
    if (faq.keywords.some(kw => msg.includes(kw))) {
      return faq.response;
    }
  }
  return null;
}

async function ruleBasedReply(message, context) {
  const faq = findFAQResponse(message);
  if (faq) return faq;

  const msg = message.toLowerCase();

  if (msg.includes('product') || msg.includes('show') || msg.includes('find') || msg.includes('looking for') || msg.includes('have ') || msg.includes('available')) {
    if (context.products?.length > 0) {
      const list = context.products.slice(0, 5).map(p => `• **${p.name}** — ₹${p.salePrice || p.price} ${p.inStock ? '(In Stock)' : '(Out of Stock)'}`).join('\n');
      return `Here are some products I found:\n\n${list}\n\nVisit our Products page to see more or narrow down by category!`;
    }
    return 'I found some products that might interest you! Head over to our Products page to browse the full collection with filters by category, price, and brand.';
  }

  if ((msg.includes('order') || msg.includes('my order')) && context.order) {
    return `Your recent order **#${context.order.orderNumber}** is **${context.order.status.toUpperCase()}** — Total: ₹${context.order.total}. You can view full details in your Orders section.`;
  }

  if (msg.includes('how are you') || msg.includes('what can you do')) {
    return 'I\'m your AI shopping assistant! I can help you find products, check order status, answer questions about shipping/returns, and more. Just ask me anything! 😊';
  }

  return `I'm not entirely sure about that, but I can help you with:\n\n• Finding products 🔍\n• Order status 📦\n• Shipping & returns 🚚\n• Store policies ℹ️\n\nWhat would you like to know?`;
}

async function llmReply(message, history, context, config) {
  const systemPrompt = buildSystemPrompt(context);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(history?.map(m => ({ role: m.role, content: m.content })) || []).slice(-10),
    { role: 'user', content: message },
  ];

  const isClaude = config.aiModel?.startsWith('claude');

  if (isClaude) {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.aiApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.aiModel,
        max_tokens: 500,
        messages: messages.map(m => ({ role: m.role === 'system' ? 'assistant' : m.role, content: m.content })),
        system: systemPrompt,
      }),
    });

    if (!response.ok) throw new Error(`Claude API error: ${response.status}`);
    const data = await response.json();
    return data.content?.[0]?.text || 'I\'m sorry, I couldn\'t process that.';
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.aiApiKey}`,
    },
    body: JSON.stringify({
      model: config.aiModel || 'gpt-3.5-turbo',
      messages,
      max_tokens: 500,
      temperature: 0.7,
    }),
  });

  if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'I\'m sorry, I couldn\'t process that.';
}

async function gatherContext(message, user) {
  const msg = message.toLowerCase();
  const context = { products: [], order: null, cartItems: [], wishlistItems: [] };

  if (msg.includes('product') || msg.includes('show') || msg.includes('find') || msg.includes('looking for') ||
      msg.includes('price') || msg.includes('buy') || msg.includes('have ') || msg.includes('available') ||
      msg.includes('recommend') || msg.includes('suggest')) {
    const searchTerms = message.replace(/show|find|looking for|have |available|product|products|price|buy|recommend|suggest/gi, '').trim();
    const query = {};
    if (searchTerms && searchTerms.length > 2) {
      query.$or = [
        { name: { $regex: searchTerms, $options: 'i' } },
        { description: { $regex: searchTerms, $options: 'i' } },
        { category: { $regex: searchTerms, $options: 'i' } },
        { tags: { $regex: searchTerms, $options: 'i' } },
      ];
    }
    try {
      const products = await Product.find(query)
        .select('name price salePrice category images inStock')
        .limit(5)
        .lean();
      context.products = products;
    } catch {}
  }

  if (user && (msg.includes('order') || msg.includes('my order') || msg.includes('purchase'))) {
    try {
      const order = await Order.findOne({ user: user._id })
        .sort('-createdAt')
        .select('orderNumber status total')
        .lean();
      context.order = order;
    } catch {}
  }

  return context;
}

export async function getChatReply(message, history = [], user = null) {
  const config = await getAIConfig();
  const context = await gatherContext(message, user);

  if (config.aiStatus && config.aiApiKey) {
    try {
      return await llmReply(message, history, context, config);
    } catch (err) {
      console.error('AI service error, falling back to rule-based:', err.message);
      return await ruleBasedReply(message, context);
    }
  }

  return await ruleBasedReply(message, context);
}
