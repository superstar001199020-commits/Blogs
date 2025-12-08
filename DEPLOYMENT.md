# Fly.io Deployment Guide

This guide will walk you through deploying the Blog API to Fly.io.

## Prerequisites

1. **Fly.io Account**: Sign up at [fly.io](https://fly.io) if you don't have an account
2. **Fly CLI**: Install the Fly.io CLI tool
   - **Windows (PowerShell)**:
     ```powershell
     iwr https://fly.io/install.ps1 -useb | iex
     ```
   - **macOS/Linux**:
     ```bash
     curl -L https://fly.io/install.sh | sh
     ```
3. **MongoDB Database**: You'll need a MongoDB connection string. Options:
   - MongoDB Atlas (recommended for production)
   - Self-hosted MongoDB instance
   - Fly.io Postgres (if you want to switch databases)

## Step-by-Step Deployment

### Step 1: Install Fly CLI

If you haven't already, install the Fly CLI using the commands above based on your operating system.

### Step 2: Login to Fly.io

```bash
fly auth login
```

This will open a browser window for you to authenticate.

### Step 3: Initialize Your App (First Time Only)

If this is your first deployment, initialize the app:

```bash
fly launch
```

This command will:
- Detect your Dockerfile
- Ask you to name your app (or use the default from `fly.toml`)
- Ask if you want to set up a Postgres database (say **No** if you're using MongoDB)
- Ask if you want to set up a Redis database (optional, say **No** unless needed)
- Deploy your app

**Note**: If you already have a `fly.toml` file, you can skip this step.

### Step 4: Set Environment Variables

Set your MongoDB connection string and other environment variables:

```bash
# Set MongoDB URI (replace with your actual MongoDB connection string)
fly secrets set MONGO_URI="mongodb+srv://username:password@cluster.mongodb.net/blog-api?retryWrites=true&w=majority"

# Set Node environment (optional, already set in fly.toml)
fly secrets set NODE_ENV="production"
```

**For MongoDB Atlas:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist IP addresses (or use `0.0.0.0/0` for all IPs - less secure)
5. Get your connection string from "Connect" → "Connect your application"

**Important**: Never commit your MongoDB URI or secrets to version control!

### Step 5: Deploy Your Application

Deploy your app to Fly.io:

```bash
fly deploy --dockerfile Dockerfile
```

Or simply:

```bash
fly deploy
```

**Note**: If you encounter a "manifest.json" error, it means Fly.io is trying to auto-detect your app type. Make sure your `Dockerfile` is in the root directory and try deploying with the explicit `--dockerfile` flag.

This will:
- Build your Docker image
- Push it to Fly.io
- Deploy it to the cloud

### Step 6: Verify Deployment

Check your app status:

```bash
fly status
```

View your app logs:

```bash
fly logs
```

Open your app in a browser:

```bash
fly open
```

Or visit: `https://your-app-name.fly.dev`

### Step 7: Test Your API

Test the root endpoint:
```bash
curl https://your-app-name.fly.dev
```

Expected response: `API is running...`

## Common Commands

### View Logs
```bash
fly logs
```

### SSH into Your App
```bash
fly ssh console
```

### Scale Your App
```bash
# Scale to 2 instances
fly scale count 2

# Scale memory
fly scale memory 512
```

### Update Environment Variables
```bash
fly secrets set MONGO_URI="new-connection-string"
```

### Restart Your App
```bash
fly apps restart your-app-name
```

### View App Info
```bash
fly info
```

## Troubleshooting

### Region Network Issues

If you experience timeouts or "Proxy not finding machines" errors, it might be due to Fly.io infrastructure issues in your region:

1. **Check Fly.io Status**: Visit [status.fly.io](https://status.fly.io) for current issues
2. **Change Region**: Move to a more stable region:
   ```bash
   fly regions set ams
   fly deploy
   ```
3. **Recommended Stable Regions**:
   - `ams` (Amsterdam) - Very stable, good for EU
   - `lhr` (London) - Good for UK/EU
   - `ord` (Chicago) - Good for US Central
   - `mia` (Miami) - Good for US East Coast
   - `fra` (Frankfurt) - Good for Central Europe

### Build Fails with "manifest.json" Error

If you see an error like "No such file or directory @ rb_sysopen - /tmp/manifest.json":

1. **Ensure Dockerfile exists** in the root directory
2. **Deploy with explicit Dockerfile flag**:
   ```bash
   fly deploy --dockerfile Dockerfile
   ```
3. **Check if build section in fly.toml is empty** (it should be empty or removed to auto-detect Dockerfile)
4. **Verify Dockerfile is valid**:
   ```bash
   docker build -t test-build .
   ```

### App Times Out / "Proxy not finding machines"

If you see "timeout trying to get your app" or "Proxy not finding machines to route requests":

1. **Check logs for errors**:
   ```bash
   fly logs
   ```
   Look for MongoDB connection errors or application crashes.

2. **Verify MongoDB connection**:
   - Ensure `MONGO_URI` secret is set:
     ```bash
     fly secrets list
     ```
   - If missing, set it:
     ```bash
     fly secrets set MONGO_URI="your-mongodb-connection-string"
     ```
   - Check if your IP is whitelisted (for MongoDB Atlas - use `0.0.0.0/0` for Fly.io)
   - Verify database credentials are correct

3. **Check machine status**:
   ```bash
   fly status
   ```
   Ensure machines are running.

4. **Restart the app**:
   ```bash
   fly apps restart blog-api
   ```

5. **Test health endpoint**:
   ```bash
   curl https://your-app-name.fly.dev/health
   ```

### App Won't Start

1. **Check logs**:
   ```bash
   fly logs
   ```

2. **Verify MongoDB connection**:
   - Ensure your MongoDB URI is correct
   - Check if your IP is whitelisted (for MongoDB Atlas)
   - Verify database credentials

3. **Check environment variables**:
   ```bash
   fly secrets list
   ```

### Port Issues

The app is configured to use port 3000 (Fly.io's default). If you need to change it:
1. Update `fly.toml` → `[env]` → `PORT`
2. Update `fly.toml` → `[http_service]` → `internal_port`
3. Redeploy: `fly deploy`

### Database Connection Errors

- Verify `MONGO_URI` is set correctly: `fly secrets list`
- Check MongoDB Atlas network access (IP whitelist)
- Ensure MongoDB user has proper permissions
- Check connection string format

## Configuration Files

- **fly.toml**: Fly.io app configuration
- **Dockerfile**: Container build instructions
- **.env**: Local environment variables (not deployed)

## Updating Your App

After making code changes:

1. Commit your changes:
   ```bash
   git add .
   git commit -m "Your commit message"
   ```

2. Deploy:
   ```bash
   fly deploy
   ```

## Cost Considerations

Fly.io offers a free tier with:
- 3 shared-cpu-1x VMs with 256MB RAM
- 160GB outbound data transfer per month

For production, consider upgrading based on your needs.

## Additional Resources

- [Fly.io Documentation](https://fly.io/docs/)
- [Fly.io Node.js Guide](https://fly.io/docs/languages-and-frameworks/node/)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)

## Support

If you encounter issues:
1. Check `fly logs` for error messages
2. Visit [Fly.io Community](https://community.fly.io/)
3. Review [Fly.io Status](https://status.fly.io/)

---

# Vercel Deployment Guide

This guide will walk you through deploying the Blog API to Vercel as a serverless function.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com) if you don't have an account
2. **Vercel CLI** (optional but recommended):
   ```bash
   npm i -g vercel
   ```
3. **MongoDB Database**: You'll need a MongoDB connection string (MongoDB Atlas recommended)

## Step-by-Step Deployment

### Step 1: Install Vercel CLI (Optional)

```bash
npm i -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

### Step 3: Set Environment Variables

Before deploying, you need to set your MongoDB connection string. You can do this via:

**Option A: Vercel Dashboard (Recommended)**
1. Go to your project on [vercel.com](https://vercel.com)
2. Navigate to Settings → Environment Variables
3. Add `MONGO_URI` with your MongoDB connection string
4. Add `NODE_ENV` with value `production` (optional)

**Option B: Vercel CLI**
```bash
vercel env add MONGO_URI
# Paste your MongoDB connection string when prompted

vercel env add NODE_ENV
# Enter: production
```

**For MongoDB Atlas:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist IP addresses (use `0.0.0.0/0` for all IPs - Vercel uses dynamic IPs)
5. Get your connection string from "Connect" → "Connect your application"

### Step 4: Deploy to Vercel

**Option A: Using Vercel CLI**
```bash
vercel
```

Follow the prompts:
- Set up and deploy? **Yes**
- Which scope? (Select your account)
- Link to existing project? **No** (for first deployment)
- What's your project's name? (Enter a name or press Enter for default)
- In which directory is your code located? **./** (press Enter)

**Option B: Using GitHub Integration (Recommended)**
1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repository
4. Vercel will auto-detect the settings
5. Add environment variables in the dashboard
6. Click "Deploy"

### Step 5: Verify Deployment

After deployment, Vercel will provide you with a URL like:
```
https://your-app-name.vercel.app
```

Test your API:
```bash
curl https://your-app-name.vercel.app
```

Expected response: `API is running...`

Test your API endpoints:
```bash
curl https://your-app-name.vercel.app/api/blogs
```

## Important Notes for Vercel

### Serverless Function Limitations

- **Function Timeout**: Vercel has execution time limits:
  - Hobby plan: 10 seconds
  - Pro plan: 60 seconds
  - Enterprise: Custom limits

- **Cold Starts**: First request after inactivity may be slower (connection initialization)

- **Connection Reuse**: The MongoDB connection is cached and reused across function invocations for better performance

### Configuration Files

- **vercel.json**: Vercel configuration (already created)
- **api/index.js**: Serverless function entry point (already configured)
- **src/config/db.js**: Optimized for serverless with connection caching

### Environment Variables

Make sure to set these in Vercel Dashboard → Settings → Environment Variables:
- `MONGO_URI`: Your MongoDB connection string
- `NODE_ENV`: `production` (optional)

### Updating Your App

After making code changes:

**Using Vercel CLI:**
```bash
vercel --prod
```

**Using GitHub Integration:**
Just push to your main branch - Vercel will auto-deploy!

## Common Commands

### Deploy to Production
```bash
vercel --prod
```

### Deploy to Preview
```bash
vercel
```

### View Logs
```bash
vercel logs
```

### View Deployments
```bash
vercel ls
```

### Remove Deployment
```bash
vercel remove
```

## Troubleshooting

### Function Timeout Errors

If you see timeout errors:
1. Check your MongoDB connection string
2. Ensure MongoDB Atlas allows connections from all IPs (`0.0.0.0/0`)
3. Optimize your database queries
4. Consider upgrading to Vercel Pro for longer timeouts

### MongoDB Connection Issues

1. **Check Environment Variables**: Ensure `MONGO_URI` is set in Vercel dashboard
2. **IP Whitelist**: For MongoDB Atlas, whitelist `0.0.0.0/0` (all IPs) since Vercel uses dynamic IPs
3. **Connection String Format**: Ensure your connection string is correct
4. **Check Logs**: Use `vercel logs` to see connection errors

### Cold Start Performance

Cold starts are normal in serverless environments. The connection caching in `db.js` helps minimize this. For better performance:
- Keep your functions warm with regular requests
- Consider Vercel Pro plan for better performance
- Optimize your database queries

## Vercel vs Fly.io

**Vercel Advantages:**
- ✅ Easy deployment via GitHub
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Free tier for hobby projects
- ✅ Great for serverless/API routes

**Fly.io Advantages:**
- ✅ Full control over server environment
- ✅ No function timeout limits
- ✅ Better for long-running processes
- ✅ More predictable performance

**Choose Vercel if:**
- You want easy GitHub integration
- Your API endpoints complete quickly (< 10-60 seconds)
- You prefer serverless architecture

**Choose Fly.io if:**
- You need longer execution times
- You want more control over the environment
- You prefer traditional server deployment

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Serverless Functions](https://vercel.com/docs/functions)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables)

