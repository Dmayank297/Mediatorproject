// Central config with hardcoded fallbacks. Environment variables override when present.

export const CONFIG = {
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://mahi13singh2004:Mahisingh13@cluster0.8ja9gqo.mongodb.net/mediator_dev?retryWrites=true&w=majority&appName=Cluster0',
  JWT_SECRET: process.env.JWT_SECRET || 'fjdpor8u49fhi4pfu8493fjierhfp948yfh489pjfi48hf943puf8hf39f8349fh3498fh',
  ENCRYPTION_KEY_BASE64: process.env.ENCRYPTION_KEY_BASE64 || 'QakgrhbUnuWc88ejnH8fjRnTF0v6Y0fhKs+Qwj5uhYo=',
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID || 'Ov23liOvIwnt08O3yx1S',
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || 'c32b483f54250e6334980b76ac68326f9998aa68',
  SERVER_URL: process.env.SERVER_URL || 'https://unvexatious-hypolimnial-marylee.ngrok-free.dev',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '8373838662:AAFxh092CJToPEFgECTm_Ock0o0jcxFO41M',
  PORT: process.env.PORT || 3001,
};


