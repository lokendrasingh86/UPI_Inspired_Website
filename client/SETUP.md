# Required Dependencies

To complete the setup, please run the following commands:

```bash
cd client
npm install react-router-dom axios clsx class-variance-authority @radix-ui/react-label @radix-ui/react-slot @radix-ui/react-tabs
```

## Project Structure

### Authentication Flow

- **Signup**: Two-step process (Request OTP → Verify OTP)
- **Signin**: Two-step process (Request OTP → Verify OTP)

### Mock Credentials for Testing 🧪

The backend uses mock phone numbers and OTP for testing (no Supabase required):

**Test Phone Numbers:**
- `+919876543210`
- `+919876543211`
- `+919876543212`

**OTP for all test numbers:**
- `123456`

**Usage:**
1. Use any of the test phone numbers during signup/signin
2. Enter any name during signup
3. Use OTP `123456` for verification
4. The credentials are displayed on the login pages for convenience

### Pages Created

- `/auth` - Combined auth page with tabs
- `/auth/signup` - Standalone signup page
- `/auth/signin` - Standalone signin page
- `/dashboard` - Protected dashboard

### Components (shadcn/ui)

- Button
- Input
- Card
- Label
- Tabs

### API Integration

All backend endpoints are integrated:

- POST `/auth/signUp/request-otp`
- POST `/auth/signUp/verify-otp`
- POST `/auth/signIn/request-otp`
- POST `/auth/signIn/verify-otp`

### Environment Variables

Create a `.env` file in the client directory:

```
VITE_API_URL=http://localhost:3000
```

## Running the Application

```bash
# Start the client
npm run dev
```
