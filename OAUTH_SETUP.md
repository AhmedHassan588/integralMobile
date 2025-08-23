# Magic Link Setup Guide for microFeed

This guide will help you configure magic link authentication in your Supabase project for passwordless sign-in.

## Prerequisites

- A Supabase project
- Access to your Supabase dashboard
- Email service configured in Supabase

## Magic Link Configuration

### Step 1: Enable Magic Link in Supabase

1. Go to your Supabase dashboard
2. Navigate to Authentication → Providers
3. Find "Email" provider and click "Edit"
4. Enable "Enable magic links"
5. Save changes

### Step 2: Configure Email Templates

1. Go to Authentication → Email Templates
2. Click on "Magic Link" template
3. Customize the email content if desired
4. Ensure the redirect URL is set to: `microfeed://auth/callback`
5. Save changes

### Step 3: Email Settings

1. Go to Authentication → Settings
2. Configure your email provider (SMTP or use Supabase's built-in email service)
3. Test email delivery

## Environment Variables

Make sure your `.env` file has the correct Supabase configuration:

```env
EXPO_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_REF].supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=[YOUR_SERVICE_ROLE_KEY]
```

## How Magic Link Works

1. **User enters email** in the app
2. **Supabase sends email** with a secure magic link
3. **User clicks link** in their email
4. **App opens** and handles the authentication callback
5. **User is signed in** automatically

## Testing

1. Run your app: `npm start`
2. Enter an email address
3. Check your email for the magic link
4. Click the link to test authentication
5. Verify the app opens and user is signed in

## Troubleshooting

### Common Issues:

1. **Magic link not sending**

   - Check your Supabase email settings
   - Verify the email template is configured
   - Check spam/junk folders

2. **Deep linking not working**

   - Ensure your app.json has the correct scheme: `microfeed://`
   - Test with the Expo Go app first
   - Verify the callback URL in Supabase matches your app scheme

3. **Authentication callback fails**
   - Check the callback screen implementation
   - Verify Supabase session handling
   - Check browser console for errors

## Security Notes

- Magic links are time-limited and single-use
- Links expire after a configurable time period
- Each link can only be used once
- Links are cryptographically secure

## Support

If you encounter issues:

1. Check the Supabase documentation on magic links
2. Review the Expo documentation for deep linking
3. Check the error logs in your Supabase dashboard
4. Verify your email service configuration
