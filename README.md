# Bible Focus App - React Native Expo MVP

A spiritual focus timer app designed to help users maintain consistent Bible study and prayer habits through focused time management.

## 🎯 Features

- **Focus Timer**: Customizable timer sessions with scripture focus options
- **Progress Tracking**: Monitor your spiritual growth with detailed statistics
- **User Authentication**: Secure Firebase-based authentication system
- **Beautiful UI**: Christian-inspired design with warm, calming colors
- **Cross-Platform**: Works on iOS, Android, and Web

## 🏗️ Project Structure

```
bible-focus-app/
├── components/          # Reusable UI components
├── context/            # React Context for global state
├── screens/            # App screens and navigation
├── services/           # Firebase and API services
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── App.tsx             # Main app component
└── package.json        # Dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Firebase project setup

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd bible-focus-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Firebase Setup**

   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Get your Firebase config

4. **Configure Firebase**

   - Update `services/firebase.ts` with your Firebase configuration
   - Replace the placeholder values with your actual Firebase project details

5. **Start the development server**
   ```bash
   npm start
   ```

## 🔧 Configuration

### Firebase Configuration

Update the Firebase configuration in `services/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id",
};
```

### Environment Variables

Create a `.env` file in the root directory for sensitive configuration:

```env
FIREBASE_API_KEY=your-api-key
FIREBASE_PROJECT_ID=your-project-id
```

## 📱 Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS simulator (macOS only)
- `npm run web` - Run in web browser
- `npm run build` - Build the app for production

## 🎨 Design System

### Color Palette

- **Primary**: Deep forest green (#2C5F2D) - Growth and life
- **Secondary**: Saddle brown (#8B4513) - Earth and grounding
- **Accent**: Goldenrod (#DAA520) - Divine light and wisdom
- **Background**: Cream (#FDF6E3) - Purity and clarity
- **Surface**: White (#FFFFFF) - Holiness

### Typography

- **H1**: 32px, Bold - Main headings
- **H2**: 24px, Bold - Section headings
- **H3**: 20px, Semi-bold - Subsection headings
- **Body**: 16px, Normal - Main text
- **Caption**: 14px, Normal - Secondary text

## 🔐 Authentication

The app uses Firebase Authentication with the following features:

- Email/password sign up and sign in
- Password reset functionality
- User profile management
- Secure session handling

## 📊 Data Management

### Firestore Collections

- **users**: User profile information
- **timerSessions**: Timer session records with metadata

### Data Models

```typescript
interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: Date;
  lastLoginAt: Date;
}

interface TimerSession {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
  isCompleted: boolean;
  notes?: string;
  scripture?: string;
  createdAt: Date;
}
```

## 🧭 Navigation Structure

- **Bottom Tabs**:

  - Home: Dashboard and quick actions
  - Timer: Focus timer functionality
  - Stats: Progress and statistics
  - Settings: User preferences and account

- **Stack Navigation**:
  - Authentication flow (Login/SignUp)
  - Main app tabs

## 🚧 MVP Limitations

This MVP version includes:

✅ **Implemented Features**:

- User authentication (sign up, sign in, sign out)
- Focus timer with customizable duration
- Session tracking and statistics
- Beautiful, responsive UI
- Firebase integration
- TypeScript support

❌ **Not Implemented** (Future Versions):

- Social authentication (Google, Apple)
- Push notifications
- Sound effects
- Profile photo upload
- Password change functionality
- Account deletion
- Dark mode toggle
- Offline support

## 🛠️ Development

### Adding New Features

1. **Create new screen**: Add to `screens/` directory
2. **Add navigation**: Update `App.tsx` navigation structure
3. **Create components**: Add reusable components to `components/` directory
4. **Update types**: Add new interfaces to `types/index.ts`
5. **Add services**: Implement new Firebase services in `services/` directory

### Code Style

- Use TypeScript for all new code
- Follow React Native best practices
- Use the established theme system
- Implement proper error handling
- Add loading states for async operations

## 📱 Platform Support

- **iOS**: 13.0+
- **Android**: 6.0+ (API level 23)
- **Web**: Modern browsers (Chrome, Firefox, Safari, Edge)

## 🔒 Security Considerations

- Firebase Security Rules should be configured for production
- Implement proper input validation
- Use HTTPS for all API calls
- Store sensitive data securely
- Implement rate limiting for authentication attempts

## 📈 Performance

- Use React.memo for expensive components
- Implement proper list virtualization for large datasets
- Optimize images and assets
- Use lazy loading for non-critical components

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📦 Building for Production

### Android

```bash
expo build:android
```

### iOS

```bash
expo build:ios
```

### Web

```bash
expo build:web
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with React Native and Expo
- Firebase for backend services
- Christian community for inspiration
- Open source contributors

## 📞 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review Firebase setup guides

---

**Made with ❤️ for spiritual growth and community building**
