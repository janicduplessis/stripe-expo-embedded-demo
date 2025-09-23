# Stripe Expo Embedded Payment Element Demo

This Expo 54 app demonstrates the **Embedded Payment Element** from Stripe's React Native SDK. It showcases a complete payment flow with modern UI design and uses the same demo backend as the main Stripe React Native example app.

## 🚀 Features

- **Embedded Payment Element** with multiple payment methods (Card, Klarna, CashApp Pay)
- **Modern UI Design** with light/dark mode support
- **Real-time Payment Status** with loading states and error handling
- **Pre-configured Demo Backend** - no server setup required
- **Apple Pay & Google Pay** support (configured but requires additional setup)
- **TypeScript** for type safety
- **Expo SDK 54** with React Native 0.81

## 📱 Quick Start

### Prerequisites

- Node.js 18 or later
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (for iOS) or Android Emulator (for Android)

### Installation

1. **Navigate to the demo directory:**
   ```bash
   cd stripe-expo-embedded-demo
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npx expo start
   ```

4. **Run on your platform:**
   - **iOS:** Press `i` to open in iOS Simulator
   - **Android:** Press `a` to open in Android Emulator
   - **Web:** Press `w` to open in web browser
   - **Physical Device:** Scan QR code with Expo Go app

## 🏗️ Project Structure

```
stripe-expo-embedded-demo/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab navigation layout
│   │   └── index.tsx        # Main payment screen
│   └── _layout.tsx          # Root layout with StripeProvider
├── screens/
│   └── EmbeddedPaymentScreen.tsx  # Payment element implementation
├── Config.ts                # API configuration
├── app.json                # Expo configuration with Stripe plugin
└── package.json            # Dependencies with local Stripe SDK
```

## 🔧 Configuration

### Backend Configuration
The app uses Stripe's demo backend by default:
```typescript
// Config.ts
const DEMO_BACKEND_URL = 'https://rigorous-heartbreaking-cephalopod.stripedemos.com';
```

### Stripe Configuration
```typescript
// app/_layout.tsx
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51HvTI7Lu5o3P18ZpHX0Q50T4g0HxG7XvVBjWfGNazCTCBocluSo4zqIhR5Y4MFL7mCqjhTHIASTtrOqKNVBfYhnM00iuTTbex5';
```

### Expo Plugin Configuration
```json
// app.json
"plugins": [
  ["@stripe/stripe-react-native", {
    "merchantIdentifier": "merchant.com.stripe.react.native.demo",
    "enableGooglePay": true
  }]
]
```

## 🎯 Key Components

### EmbeddedPaymentScreen
The main payment screen that demonstrates:
- Payment method selection and display
- Real-time loading states and error handling
- Modern appearance customization
- Payment confirmation flow

### StripeProvider Setup
Configured in the root layout with:
- Publishable key for demo environment
- Merchant identifier for Apple Pay
- URL scheme for payment redirects

## 🧪 Testing

### Test Payment Methods
Use Stripe's test card numbers:
- **Successful payment:** `4242424242424242`
- **Declined payment:** `4000000000000002`
- **3D Secure required:** `4000000000003220`

### Demo Flow
1. App initializes with Stripe configuration
2. Payment element loads with available payment methods
3. Select a payment method (card, Klarna, CashApp Pay)
4. Enter payment details
5. Tap "Pay $60.99" to process payment
6. View success/failure result

## 🔗 Integration Details

### Local Stripe SDK
The app uses the local Stripe React Native SDK via:
```json
"@stripe/stripe-react-native": "file:../"
```

### API Endpoints Used
- `POST /payment-sheet` - Initialize customer and payment configuration
- `POST /payment-intent-for-payment-sheet` - Create payment intent for selected method

### Supported Payment Methods
- Credit/Debit Cards (Visa, Mastercard, American Express, etc.)
- Klarna (Buy Now, Pay Later)
- CashApp Pay
- Apple Pay (requires additional merchant setup)
- Google Pay (requires additional merchant setup)

## 🛠️ Development

### Making Changes
- Edit `screens/EmbeddedPaymentScreen.tsx` for payment UI modifications
- Update `Config.ts` to switch between demo and custom backends
- Modify `app.json` for Expo configuration changes

### Building for Production
```bash
# Build for iOS
npx expo build:ios

# Build for Android
npx expo build:android
```

## 📚 Learn More

- [Stripe React Native SDK Documentation](https://stripe.com/docs/mobile/react-native)
- [Embedded Payment Element Guide](https://stripe.com/docs/mobile/embedded-payment-element)
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)

## 🤝 Related Projects

- **Main Example App:** `../example/` - Full-featured React Native app
- **Stripe React Native SDK:** `../` - Main SDK source code

---

Built with ❤️ using [Expo](https://expo.dev), [React Native](https://reactnative.dev), and [Stripe](https://stripe.com)
