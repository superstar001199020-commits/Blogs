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

