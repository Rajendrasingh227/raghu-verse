# Deployment Guide for Raghu Verse

This guide covers deploying Raghu Verse to production environments.

## Prerequisites

- Node.js 22.13.0+
- MySQL database
- S3 bucket for file storage
- Manus account with OAuth and API credentials
- Domain name (optional but recommended)

## Environment Variables

Create a `.env.production` file with the following variables:

```env
# Database
DATABASE_URL=mysql://user:password@host:3306/raghu_verse

# Authentication
JWT_SECRET=your_production_jwt_secret
VITE_APP_ID=your_production_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# Owner Information
OWNER_OPEN_ID=your_owner_open_id
OWNER_NAME=Your Name

# Manus APIs
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your_production_api_key
VITE_FRONTEND_FORGE_API_KEY=your_production_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# S3 Storage
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
S3_BUCKET=your_bucket_name

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=your_analytics_endpoint
VITE_ANALYTICS_WEBSITE_ID=your_website_id
```

## Building for Production

```bash
# Install dependencies
pnpm install

# Build the application
pnpm build

# The build output will be in the dist/ directory
```

## Deployment Options

### Option 1: Manus Platform (Recommended)

Raghu Verse is built on Manus and can be deployed directly through the Manus dashboard:

1. Navigate to your project in Manus
2. Click "Publish" button
3. Configure custom domain if needed
4. Deploy

Your site will be available at `https://raghu-shop-[id].manus.space` or your custom domain.

### Option 2: Cloud Platforms

#### Vercel

1. Push your code to GitHub
2. Connect your GitHub repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

```bash
# Or deploy via CLI
vercel --prod
```

#### Netlify

1. Connect your GitHub repository to Netlify
2. Set build command: `pnpm build`
3. Set publish directory: `dist`
4. Set environment variables
5. Deploy

#### Railway

1. Connect your GitHub repository
2. Set environment variables
3. Configure database connection
4. Deploy

#### Render

1. Create new Web Service
2. Connect GitHub repository
3. Set build command: `pnpm build`
4. Set start command: `pnpm start`
5. Set environment variables
6. Deploy

### Option 3: Self-Hosted (VPS/Dedicated Server)

#### Using Docker

Create a `Dockerfile`:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

Build and run:

```bash
docker build -t raghu-verse .
docker run -p 3000:3000 --env-file .env.production raghu-verse
```

#### Using PM2

1. SSH into your server
2. Clone the repository
3. Install dependencies: `pnpm install`
4. Build: `pnpm build`
5. Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'raghu-verse',
      script: './dist/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
```

6. Start with PM2: `pm2 start ecosystem.config.js`

## Database Setup

1. Create MySQL database:

```sql
CREATE DATABASE raghu_verse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Run migrations:

```bash
pnpm drizzle-kit migrate
```

3. Seed initial data (optional):

```bash
node insert-products.mjs
```

## SSL/TLS Certificate

For production, always use HTTPS:

- **Manus**: Automatically provides SSL
- **Vercel/Netlify**: Automatically provides SSL
- **Self-hosted**: Use Let's Encrypt with Certbot

```bash
certbot certonly --standalone -d yourdomain.com
```

## Performance Optimization

### Caching

Configure cache headers in your web server:

```nginx
# For static assets
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# For HTML
location ~* \.html$ {
    expires 1h;
    add_header Cache-Control "public, must-revalidate";
}
```

### Database Optimization

1. Add indexes to frequently queried columns:

```sql
CREATE INDEX idx_products_category ON products(categoryId);
CREATE INDEX idx_cart_user ON cartItems(userId);
CREATE INDEX idx_orders_user ON orders(userId);
```

2. Enable query caching in MySQL

3. Use connection pooling

### CDN

Use a CDN like Cloudflare to cache static assets and improve performance globally.

## Monitoring and Logging

### Application Monitoring

1. Set up error tracking (Sentry, LogRocket)
2. Monitor performance metrics
3. Track user analytics
4. Set up alerts for errors

### Log Management

Configure logging in production:

```bash
# Use structured logging
# Example: Winston, Pino, or similar
```

## Backup Strategy

1. **Database Backups**
   - Daily automated backups
   - Store backups in multiple locations
   - Test restore procedures regularly

2. **File Backups**
   - S3 versioning enabled
   - Cross-region replication

3. **Code Backups**
   - Git repository as primary backup
   - Regular commits to main branch

## Security Checklist

- [ ] All environment variables set securely
- [ ] HTTPS/SSL enabled
- [ ] Database credentials secured
- [ ] S3 bucket permissions restricted
- [ ] API keys rotated regularly
- [ ] Firewall configured
- [ ] DDoS protection enabled
- [ ] Regular security updates applied
- [ ] Backup and disaster recovery tested
- [ ] Monitoring and alerting configured

## Troubleshooting

### Build Fails

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm build
```

### Database Connection Issues

- Verify DATABASE_URL is correct
- Check firewall rules
- Ensure database is running
- Verify credentials

### Performance Issues

- Check database query performance
- Monitor server resources
- Review application logs
- Enable caching

### Memory Leaks

- Monitor Node.js memory usage
- Check for circular references
- Review event listeners
- Use heap snapshots for debugging

## Rollback Procedure

If deployment fails:

1. Identify the issue
2. Revert to previous version
3. Deploy previous build
4. Investigate root cause
5. Fix and redeploy

## Post-Deployment

1. Verify all features work
2. Test payment processing
3. Check email notifications
4. Monitor error logs
5. Gather user feedback
6. Monitor performance metrics

## Support

For deployment issues, contact the Raghu Verse team or refer to platform-specific documentation.

---

**Happy Deploying! 🚀**
