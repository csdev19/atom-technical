# Firebase Functions Deployment Guide

This guide explains how to deploy the Express API as Firebase Cloud Functions for production use.

## Prerequisites

1. **Firebase CLI installed and authenticated**:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

2. **Firebase project selected**:
   ```bash
   cd apps/server
   firebase use atom-technical-assessment
   ```

3. **Environment variables configured**:
   - For local development: Create `.env` file in `apps/server/`
   - For production: Use Firebase Functions config or Secret Manager

## Deployment Steps

### Option 1: Using the Deployment Script (Recommended)

From the root of the monorepo:
```bash
pnpm deploy:functions
```

Or from `apps/server`:
```bash
./scripts/deploy.sh
```

### Option 2: Manual Deployment

1. **Build the server functions**:
   ```bash
   cd apps/server
   pnpm build:functions
   ```

3. **Deploy to Firebase**:
   ```bash
   firebase deploy --only functions
   ```

## Environment Variables

### Local Development

Create `apps/server/.env`:
```env
GCLOUD_PROJECT=atom-technical-assessment
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
NODE_ENV=development
```

### Production (Firebase Functions)

Firebase Functions automatically provides:
- `GCLOUD_PROJECT` - Set automatically
- Application Default Credentials - Automatically available

For custom environment variables, use:
```bash
# Set config variables
firebase functions:config:set custom.key="value"

# Set secrets (for sensitive data)
firebase functions:secrets:set SECRET_NAME
```

## Function Configuration

The function is configured with:
- **Memory**: 512MiB
- **Timeout**: 60 seconds
- **Max Instances**: 10
- **CORS**: Enabled

To modify, edit `apps/server/src/index.ts`:
```typescript
export const api = onRequest({
  memory: '512MiB',      // Adjust as needed
  timeoutSeconds: 60,    // Adjust as needed
  maxInstances: 10,      // Adjust as needed
  cors: true,
}, app);
```

## Post-Deployment

After successful deployment, you'll receive a URL like:
```
https://<region>-atom-technical-assessment.cloudfunctions.net/api
```

### Update Frontend

Update `apps/web/src/environments/environment.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://<region>-atom-technical-assessment.cloudfunctions.net/api',
  // ... rest of config
};
```

### Test the Deployment

```bash
# Health check
curl https://<region>-atom-technical-assessment.cloudfunctions.net/api/health

# Should return:
# {"status":"ok","timestamp":"2025-12-08T..."}
```

## Local Testing with Emulator

Test functions locally before deploying:
```bash
cd apps/server
pnpm serve:functions
```

The emulator will start on `http://localhost:5001`

## Monitoring and Logs

### View Logs
```bash
firebase functions:log
firebase functions:log --only api
```

### Firebase Console
Visit: https://console.firebase.google.com/project/atom-technical-assessment/functions

## Troubleshooting

### Build Errors

**Issue**: TypeScript compilation errors
- **Solution**: Check `tsconfig.functions.json` matches your code structure

### Deployment Errors

**Issue**: "Function failed to load"
- **Solution**: Check that `lib/index.js` exists and exports `api` function

**Issue**: Environment variables not working
- **Solution**: Use `firebase functions:config:get` to verify config

### Runtime Errors

**Issue**: CORS errors
- **Solution**: Ensure `cors: true` is set in `onRequest` options

**Issue**: Timeout errors
- **Solution**: Increase `timeoutSeconds` in function configuration

## File Structure

After build, the structure should be:
```
apps/server/
├── lib/              # Compiled JavaScript (deployed)
│   └── index.js      # Main entry point
├── src/              # TypeScript source
├── firebase.json     # Firebase configuration
└── package.json      # Dependencies
```

## CI/CD Integration

For automated deployments, add to your CI/CD pipeline:

```yaml
# Example GitHub Actions
- name: Deploy Functions
  run: |
    pnpm install
    cd apps/server
    pnpm build:functions
    firebase deploy --only functions --token ${{ secrets.FIREBASE_TOKEN }}
```

## Cost Considerations

Firebase Functions pricing:
- **Invocations**: $0.40 per million
- **Compute Time**: $0.0000025 per GB-second
- **Free Tier**: 2 million invocations/month, 400,000 GB-seconds/month

Monitor usage in Firebase Console.

## Security Best Practices

1. **Never commit** `.env` files or service account keys
2. **Use Secret Manager** for sensitive data in production
3. **Enable CORS** only for trusted origins
4. **Set appropriate** `maxInstances` to control costs
5. **Monitor** function logs for suspicious activity

## Next Steps

- [ ] Set up monitoring alerts
- [ ] Configure custom domain (optional)
- [ ] Set up CI/CD pipeline
- [ ] Configure rate limiting if needed
- [ ] Set up error tracking (e.g., Sentry)

