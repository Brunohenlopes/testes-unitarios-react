// ============================================
// SETUP COMPLETO PARA TESTES - REACT NATIVE
// ============================================

// @testing-library/jest-native está deprecated
// Os matchers agora vêm nativamente com @testing-library/react-native v12+

// ============================================
// 1. MOCKS DO REACT NATIVE
// ============================================

// Mock do NativeAnimatedHelper (evita erros de animação)
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => ({
  default: {
    nativeEventEmitter: {
      addListener: jest.fn(),
      removeListeners: jest.fn(),
    },
    shouldUseNativeDriver: jest.fn(() => false),
  },
}));

// Mock do useAnimatedProps
jest.mock('react-native/Libraries/Animated/useAnimatedProps', () => ({
  __esModule: true,
  default: jest.fn(() => ({})),
}));

// Mock do BatchedBridge para resolver o erro de flushQueue
global.__fbBatchedBridge = {
  callFunctionReturnFlushedQueue: jest.fn(),
  invokeCallbackAndReturnFlushedQueue: jest.fn(),
  flushedQueue: jest.fn(),
  flushQueue: jest.fn(),
};

// Mock do createAnimatedComponent
jest.mock('react-native/Libraries/Animated/createAnimatedComponent', () => {
  return function createAnimatedComponent(Component) {
    return Component;
  };
});

// Mock do Timing Animation para resolver problemas com TouchableOpacity
jest.mock('react-native/Libraries/Animated/animations/TimingAnimation', () => {
  class TimingAnimation {
    constructor() {
      this.__debouncedOnEnd = jest.fn();
    }
    start(callback) {
      this.__debouncedOnEnd({ finished: true });
      if (typeof callback === 'function') {
        callback({ finished: true });
      }
    }
    stop() {}
  }
  return { __esModule: true, default: TimingAnimation };
});

// Mock do AssetRegistry (evita erros de assets/imagens)
jest.mock('react-native/Libraries/Image/AssetRegistry', () => ({
  registerAsset: jest.fn(() => 1),
  getAssetByID: jest.fn(() => ({
    uri: 'test-uri',
    width: 100,
    height: 100,
  })),
}));

// Mock do Alert
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// ============================================
// 2. MOCK DO REACT-NATIVE-REANIMATED
// ============================================

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  
  // Corrige o warning "Reanimated 2 failed to create a worklet"
  Reanimated.default.call = () => {};
  
  return Reanimated;
});

// ============================================
// 3. MOCK DO REACT-NATIVE-GESTURE-HANDLER
// ============================================

jest.mock('react-native-gesture-handler', () => {
  const View = require('react-native/Libraries/Components/View/View');
  return {
    Swipeable: View,
    DrawerLayout: View,
    State: {},
    ScrollView: View,
    Slider: View,
    Switch: View,
    TextInput: View,
    ToolbarAndroid: View,
    ViewPagerAndroid: View,
    DrawerLayoutAndroid: View,
    WebView: View,
    NativeViewGestureHandler: View,
    TapGestureHandler: View,
    FlingGestureHandler: View,
    ForceTouchGestureHandler: View,
    LongPressGestureHandler: View,
    PanGestureHandler: View,
    PinchGestureHandler: View,
    RotationGestureHandler: View,
    RawButton: View,
    BaseButton: View,
    RectButton: View,
    BorderlessButton: View,
    FlatList: View,
    gestureHandlerRootHOC: jest.fn(component => component),
    Directions: {},
  };
});

// ============================================
// 4. MOCK DO REACT-NATIVE-SCREENS
// ============================================

jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
  screensEnabled: jest.fn(() => true),
}));

// ============================================
// 5. MOCK DO REACT-NATIVE-SAFE-AREA-CONTEXT
// ============================================

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => children,
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

// ============================================
// 6. MOCKS DO FIREBASE
// ============================================

// Mock do Firebase App
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => ({
    name: '[DEFAULT]',
    options: {},
  })),
  getApp: jest.fn(() => ({
    name: '[DEFAULT]',
    options: {},
  })),
}));

// Mock do Firebase Auth
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({
    currentUser: null,
  })),
  onAuthStateChanged: jest.fn((auth, callback) => {
    // Simula que não há usuário logado inicialmente
    setTimeout(() => callback(null), 10);
    // Retorna função de unsubscribe
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn((auth, email, password) =>
    Promise.resolve({
      user: {
        uid: 'test-uid-123',
        email: email,
        emailVerified: true,
        displayName: 'Test User',
      },
    })
  ),
  createUserWithEmailAndPassword: jest.fn((auth, email, password) =>
    Promise.resolve({
      user: {
        uid: 'test-uid-456',
        email: email,
        emailVerified: false,
        displayName: null,
      },
    })
  ),
  sendPasswordResetEmail: jest.fn(() => Promise.resolve()),
  sendEmailVerification: jest.fn(() => Promise.resolve()),
  signOut: jest.fn(() => Promise.resolve()),
}));

// Mock do Firebase Firestore
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(() => ({})),
  collection: jest.fn(() => ({})),
  doc: jest.fn(() => ({
    id: 'test-doc-id',
  })),
  setDoc: jest.fn(() => Promise.resolve()),
  getDoc: jest.fn(() =>
    Promise.resolve({
      exists: () => true,
      data: () => ({
        email: 'test@test.com',
        name: 'Test User',
        createdAt: new Date(),
      }),
    })
  ),
  getDocs: jest.fn(() =>
    Promise.resolve({
      docs: [],
      empty: true,
    })
  ),
  addDoc: jest.fn(() =>
    Promise.resolve({
      id: 'new-doc-id',
    })
  ),
  updateDoc: jest.fn(() => Promise.resolve()),
  deleteDoc: jest.fn(() => Promise.resolve()),
  query: jest.fn(() => ({})),
  where: jest.fn(() => ({})),
  orderBy: jest.fn(() => ({})),
  limit: jest.fn(() => ({})),
}));

// ============================================
// 7. MOCKS DE BIBLIOTECAS EXTERNAS
// ============================================

// Mock do react-native-calendars
jest.mock('react-native-calendars', () => ({
  Calendar: 'Calendar',
  CalendarList: 'CalendarList',
  Agenda: 'Agenda',
  LocaleConfig: {
    locales: {},
    defaultLocale: 'en',
  },
}));

// Mock do @react-native-community/datetimepicker
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

// ============================================
// 8. CONFIGURAÇÕES GLOBAIS
// ============================================

// Aumenta o timeout padrão dos testes (útil para testes assíncronos)
jest.setTimeout(10000);

// Suprime warnings específicos do console durante os testes
const originalWarn = console.warn;
const originalError = console.error;

console.warn = (...args) => {
  const message = args[0];
  if (
    typeof message === 'string' &&
    (message.includes('Reanimated 2') ||
     message.includes('Animated: `useNativeDriver`') ||
     message.includes('ViewPropTypes will be removed'))
  ) {
    return;
  }
  originalWarn.call(console, ...args);
};

console.error = (...args) => {
  const message = args[0];
  if (
    typeof message === 'string' &&
    (message.includes('Warning: ReactDOM.render') ||
     message.includes('Not implemented: HTMLFormElement.prototype.submit'))
  ) {
    return;
  }
  originalError.call(console, ...args);
};
