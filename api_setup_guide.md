# AI Microtech Link - API Setup Guide

## 🔑 Required API Keys & Setup

### 1. Google Gemini AI API (Required for Content Generation)

**Purpose**: Powers the AI content generation for websites

**Setup Steps**:
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

**Cost**: Free tier includes generous limits for testing
- Free: 15 requests per minute, 1,500 requests per day
- Paid: $0.00025 per 1K characters

### 2. Netlify Personal Access Token (Required for Deployment)

**Purpose**: Creates and deploys actual websites to Netlify

**Setup Steps**:
1. Visit [Netlify Account Settings](https://app.netlify.com/user/applications#personal-access-tokens)
2. Sign in to your Netlify account
3. Click "New access token"
4. Give it a descriptive name (e.g., "AI Microtech Link")
5. Copy the generated token

**Cost**: Free for personal use
- Includes 100GB bandwidth per month
- Unlimited sites for personal accounts

### 3. Supabase (Optional - for Production Database)

**Purpose**: Production-grade database for deployment tracking

**Setup Steps**:
1. Visit [Supabase](https://supabase.com/)
2. Create a free account
3. Create a new project
4. Go to Settings > API to get:
   - Project URL
   - Public API Key (anon key)

**Cost**: Free tier available
- 500MB database storage
- 1GB bandwidth per month

## 🔧 Environment Configuration

### Backend Setup (`/workspace/code/server/.env`)

```env
# Server Configuration
PORT=5000

# Google Gemini API Key
GEMINI_API_KEY=your_google_gemini_api_key_here

# Netlify Personal Access Token  
NETLIFY_ACCESS_TOKEN=your_netlify_token_here

# Supabase (Optional - for production)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Frontend Setup (`/workspace/code/client/.env`)

```env
# Supabase (Optional - for production)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Netlify Site ID (Optional - for Netlify Identity)
VITE_NETLIFY_SITE_ID=your_netlify_site_id
```

## 🚀 Quick Setup Process

### Step 1: Get API Keys
1. **Google Gemini**: https://makersuite.google.com/app/apikey
2. **Netlify Token**: https://app.netlify.com/user/applications#personal-access-tokens

### Step 2: Update Environment Files
Replace the empty values in your `.env` files with your actual API keys.

### Step 3: Restart Services
```bash
# Backend
cd /workspace/code/server
npm run build
npm start

# Frontend  
cd /workspace/code/client
npm run dev
```

## 🧪 Testing API Connections

### Test Google Gemini API
```bash
curl -X POST \
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=YOUR_API_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "contents": [{
      "parts": [{"text": "Hello"}]
    }]
  }'
```

### Test Netlify API
```bash
curl -X GET \
  'https://api.netlify.com/api/v1/sites' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

## 🎯 API Status Indicators

Once configured, your app will show these status indicators:

- **Gemini ON**: Real AI content generation
- **Netlify ON**: Real website deployment
- **Supabase**: Production database (if configured)

## 🔄 Fallback Behavior

**Without API Keys**:
- App runs in demo mode with mock responses
- Generates realistic sample websites
- Shows simulated deployment URLs
- All features work for testing

**With API Keys**:
- Real AI content generation
- Actual website deployment to Netlify
- Persistent deployment history
- Full production functionality

## 💰 Estimated Costs

**Google Gemini AI**:
- Testing: Free (15 requests/minute)
- Light usage: ~$5-10/month
- Heavy usage: ~$20-50/month

**Netlify**:
- Personal: Free (100GB bandwidth)
- Pro: $19/month (300GB bandwidth)

**Supabase**:
- Free tier: 500MB database, 1GB bandwidth
- Pro: $25/month (8GB database, 250GB bandwidth)

## 🛡️ Security Notes

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive data
3. **Set up API key restrictions** when possible
4. **Monitor API usage** to detect unusual activity
5. **Rotate keys regularly** for production use

## 🆘 Troubleshooting

### Gemini API Issues
- **Error 400**: Invalid API key or request format
- **Error 429**: Rate limit exceeded (free tier limits)
- **Solution**: Check API key validity and request limits

### Netlify API Issues  
- **Error 401**: Invalid or expired token
- **Error 403**: Insufficient permissions
- **Solution**: Regenerate token and check permissions

### Supabase Issues
- **Connection errors**: Check URL and API key
- **Permission errors**: Verify RLS policies
- **Solution**: Check project settings and API configuration

## 🎯 Next Steps

1. **Get API keys** using the links above
2. **Update environment files** with your keys
3. **Test the setup** by creating a website
4. **Monitor usage** and optimize as needed
5. **Scale up** when you hit usage limits

Your AI Microtech Link will then be fully operational with real AI content generation and live website deployment!
