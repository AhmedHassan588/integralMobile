# IntegralMobile

A mobile microblogging platform built with React Native, Expo, TypeScript, and Supabase.

## Features

- **Authentication**: User registration and login with Supabase Auth
- **Post Creation**: Create text posts up to 280 characters
- **Feed**: Paginated list of posts (newest first) with pull-to-refresh
- **Search**: Server-side search by keyword (minimum 5 characters)
- **Likes**: Like/unlike posts with optimistic UI updates
- **Post Management**: Edit and delete your own posts
- **Filtering**: View all posts or just your own posts
- **Real-time**: Auth state changes are handled automatically
- **Mobile Optimized**: Native mobile experience with smooth animations

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- Expo CLI installed globally: `npm install -g @expo/cli`
- A Supabase account and project
- iOS Simulator (macOS) or Android Emulator

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd integralMobile
npm install
```

### 2. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Paste and execute the SQL schema from `supabase-schema.sql` file, or copy the following:

```sql
-- auth.users is given
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) <= 280),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists likes (
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (post_id, user_id)
);

-- row level security
alter table profiles enable row level security;
alter table posts enable row level security;
alter table likes enable row level security;

-- profiles: read all, write self
create policy "read profiles" on profiles for select using (true);
CREATE POLICY "insert self profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "update self profile" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- posts: read all; insert/update/delete only own
create policy "read posts" on posts for select using (true);
create policy "insert own posts" on posts for insert with check (auth.uid() = author_id);
create policy "update own posts" on posts for update using (auth.uid() = author_id);
create policy "delete own posts" on posts for delete using (auth.uid() = author_id);

-- likes: read all; like/unlike as self
create policy "read likes" on likes for select using (true);
create policy "like" on likes for insert with check (auth.uid() = user_id);
create policy "unlike" on likes for delete using (auth.uid() = user_id);
```

### 3. Environment Variables

1. Create a `.env` file in the root directory
2. Fill in your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

You can find these values in your Supabase project settings under "API".

3. **Configure Auth Settings**: In your Supabase project dashboard:
   - Go to Authentication > URL Configuration
   - Set the **Site URL** to your app's URL
   - Add your app's redirect URLs to **Redirect URLs**

### 4. Run the Development Server

```bash
# Start the Expo development server
npm start

# Or run directly on a specific platform
npm run ios     # iOS Simulator
npm run android # Android Emulator
```

The app will open in your simulator/emulator or you can scan the QR code with the Expo Go app on your physical device.

### 5. Testing the Application

1. **Sign up for a new account** - You'll receive an email verification link
2. **Check your email** and click the verification link
3. **Sign in** with your verified account
4. **Create posts** and test all features
5. **Test like functionality** on other users' posts
6. **Switch between "All Posts" and "My Posts"** tabs

## Design Notes

### Architecture Decisions

**Client-Side Supabase Integration**: I chose to use direct Supabase client calls instead of custom API routes for the following reasons:

- **Simplicity**: Fewer files and less complexity, direct database operations
- **Real-time capabilities**: Easy to add Supabase subscriptions for real-time updates
- **Automatic security**: Supabase Row Level Security (RLS) policies handle all authorization
- **Performance**: Direct connections reduce latency and server overhead
- **Development speed**: Faster iteration with built-in Supabase features

### Mobile-Specific Features

- **Pull-to-refresh**: Native mobile gesture for refreshing the feed
- **Optimistic UI updates**: Immediate feedback for likes/unlikes with rollback on failure
- **Touch-friendly interface**: Proper hit areas and touch feedback
- **Mobile navigation**: Bottom tab navigation following mobile design patterns
- **Responsive design**: Adapts to different screen sizes and orientations

### Error Handling Strategy

- **Client-side validation**: Zod schemas validate input on both client and server
- **Optimistic updates**: UI updates immediately for likes/unlikes, with rollback on failure
- **User feedback**: Error messages are displayed to users for failed operations
- **Graceful degradation**: Loading states and fallback UI for network issues
- **Toast notifications**: Mobile-friendly error and success messages

### Optimistic Updates Implementation

The app uses optimistic UI updates for:

- **Liking/unliking posts**: UI updates immediately, reverts on API failure
- **Creating posts**: New posts appear immediately in the feed
- **Benefits**: Improved perceived performance and user experience on mobile

### Row Level Security (RLS) Assumptions

The Supabase RLS policies implement the following security model:

- **Profiles**: Anyone can read, users can only update their own profile
- **Posts**: Anyone can read, users can only create/edit/delete their own posts
- **Likes**: Anyone can read, users can only like/unlike as themselves
- **Authentication**: All operations require valid authentication

### Performance Optimizations

- **Cursor-based pagination**: Efficient pagination using timestamps
- **Optimistic updates**: Reduces perceived latency for user interactions
- **Debounced search**: Search queries are debounced to prevent excessive API calls
- **FlatList optimization**: Efficient list rendering with proper item recycling
- **Image optimization**: Optimized splash screen and app icons

## Tradeoffs and Timeboxing

### What was prioritized:

- **Core functionality**: All required features implemented
- **Type safety**: Full TypeScript coverage
- **User experience**: Optimistic updates, loading states, error handling
- **Security**: Proper RLS policies and authentication
- **Mobile UX**: Native mobile patterns and touch interactions

### What was simplified or skipped:

- **Advanced styling**: Basic styling focused on functionality over aesthetics
- **Real-time updates**: Posts don't update in real-time (could be added with Supabase subscriptions)
- **Image uploads**: Only text posts supported
- **Advanced search**: Basic text search only, no filters by date/user
- **Notifications**: No push notification system
- **Testing**: No unit tests (would be important for production)
- **Error boundaries**: Basic error handling but no React error boundaries
- **Accessibility**: Basic semantic structure but no detailed accessibility testing
- **Offline support**: No offline functionality or data caching

### Future Enhancements:

- Real-time post updates using Supabase subscriptions
- Image/media upload support
- User profiles with bio and avatar
- Follow/unfollow functionality
- Hashtag support
- Push notifications
- Advanced search and filtering
- Comprehensive test suite
- Offline support with data synchronization
- Dark mode support
- Localization for multiple languages

## Available Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS Simulator
- `npm run android` - Run on Android Emulator
- `npm run web` - Run in web browser
- `npm run build:ios` - Build iOS app
- `npm run build:android` - Build Android app

## Troubleshooting

### "new row violates row-level security policy for table 'profiles'"

If you encounter this error during user signup:

1. **Check RLS Policies**: Make sure you've executed the complete SQL schema
2. **Verify Policies**: In your Supabase dashboard, go to Authentication > Policies and ensure the following policies exist:
   - `insert self profile` on profiles table
   - `read profiles` on profiles table
3. **Policy Fix**: If the policies are missing, run this SQL:
   ```sql
   create policy "insert self profile" on profiles for insert with check (auth.uid() = id);
   create policy "read profiles" on profiles for select using (true);
   ```

### Expo Development Issues

If you encounter issues with Expo:

- Clear Expo cache: `expo r -c`
- Reset Metro bundler: `expo start --clear`
- Check Expo SDK version compatibility
- Ensure all dependencies are properly installed

### Mobile-Specific Issues

- **iOS Simulator**: Make sure Xcode is properly installed and updated
- **Android Emulator**: Ensure Android Studio and SDK are properly configured
- **Physical Device**: Install Expo Go app and ensure device is on the same network

## Project Structure

```
app/
  (auth)/
    login.tsx              # Login screen
  index.tsx               # Main feed page
  compose.tsx             # Create post screen
  profile.tsx             # User profile screen
components/
  EmptyState.tsx          # Empty state component
  LoadingScreen.tsx       # Loading screen
  PostItem.tsx            # Individual post display
hooks/
  useAuth.ts              # Authentication utilities
  useDebounce.ts          # Debounce hook for search
  useLike.ts              # Like/unlike with optimistic updates
  useMutatePost.ts        # Create/edit/delete posts
  usePosts.ts             # Fetch posts with pagination/search
lib/
  supbase.ts              # Supabase client setup
  toast.ts                # Toast notification utilities
  types.ts                # TypeScript type definitions
  validations.ts          # Zod schemas
navigations/
  AuthStack.tsx           # Authentication navigation
  MainTabs.tsx            # Main app navigation
  index.tsx               # Root navigator
```

## Mobile App Features

### Navigation
- **Bottom Tab Navigation**: Home, Compose, and Profile tabs
- **Stack Navigation**: Authentication flow and post creation
- **Safe Area Handling**: Proper handling of device notches and status bars

### User Interface
- **Search Bar**: Fixed at top with minimum character requirement
- **Tab Filtering**: Switch between "All Posts" and "My Posts"
- **Pull-to-Refresh**: Native mobile gesture for refreshing content
- **Optimistic Updates**: Immediate UI feedback for better UX
- **Toast Messages**: Mobile-friendly notifications

### Post Management
- **Create Posts**: Simple text input with character limit
- **Edit Posts**: In-place editing with modal interface
- **Delete Posts**: Confirmation modal for post deletion
- **Like System**: Heart icon with count display
- **Own Posts**: Like button hidden for user's own posts

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on both iOS and Android
5. Submit a pull request

## License

This project is licensed under the 0BSD License.