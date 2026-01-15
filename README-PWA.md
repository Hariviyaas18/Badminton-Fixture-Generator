# Installing Badminton Fixture Generator as a Mobile App

This app is now a Progressive Web App (PWA) and can be installed on your phone!

## 📱 How to Install on Your Phone

### For Android (Chrome/Edge):

1. **Open the app** in Chrome or Edge browser on your Android phone
2. **Look for the install prompt** - You might see a banner at the bottom saying "Add to Home screen" or "Install app"
3. **If you don't see the prompt:**
   - Tap the **menu** (three dots) in the top-right corner
   - Select **"Add to Home screen"** or **"Install app"**
   - Tap **"Add"** or **"Install"** to confirm
4. The app icon will appear on your home screen!

### For iPhone (Safari):

1. **Open the app** in Safari browser on your iPhone
2. **Tap the Share button** (square with arrow pointing up) at the bottom
3. **Scroll down** and tap **"Add to Home Screen"**
4. **Edit the name** if you want (or keep "Badminton Fixtures")
5. **Tap "Add"** in the top-right corner
6. The app icon will appear on your home screen!

## 🚀 Deploying Your App

### Option 1: Deploy to Vercel (Recommended - Free & Easy)

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Add PWA support"
   git push
   ```

2. **Go to [vercel.com](https://vercel.com)** and sign in with GitHub

3. **Click "New Project"** and import your repository

4. **Deploy** - Vercel will automatically build and deploy your app

5. **Your app will be live** at a URL like `your-app.vercel.app`

6. **Open that URL on your phone** and install it!

### Option 2: Deploy to Netlify

1. Push to GitHub (same as above)
2. Go to [netlify.com](https://netlify.com) and sign in
3. Click "New site from Git" and connect your repository
4. Build command: `npm run build`
5. Publish directory: `.next`
6. Deploy!

### Option 3: Use Your Own Domain

After deploying to Vercel/Netlify, you can:
- Add a custom domain in the platform settings
- Or use a subdomain like `badminton.yourdomain.com`

## 🔧 Testing Locally

To test the PWA features locally:

1. **Build the app:**
   ```bash
   npm run build
   npm start
   ```

2. **Access via your local network:**
   - Find your computer's IP address (e.g., `192.168.1.100`)
   - On your phone, go to `http://192.168.1.100:3000`
   - You should be able to install it!

## 📝 Notes

- **HTTPS Required**: PWAs require HTTPS (or localhost) to work. Vercel/Netlify provide HTTPS automatically.
- **Offline Support**: The current setup provides basic caching. For full offline support, consider using `next-pwa` package.
- **Icons**: Make sure you have proper app icons. The app uses the existing icons in `/public`.

## 🎯 Next Steps

1. Deploy your app to Vercel or Netlify
2. Open the deployed URL on your phone
3. Install it using the instructions above
4. Enjoy your mobile app! 🎉
