module.exports = {
  // Usa o preset do jest-expo (compatível com Expo 50)
  preset: "jest-expo",

  // Arquivo de setup que será executado antes dos testes
  setupFiles: ["<rootDir>/jest/setup.js"],

  // Extensões de arquivo que o Jest deve processar
  moduleFileExtensions: ["ts", "tsx", "js", "jsx"],

  // Padrões de transformação para diferentes tipos de arquivo
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": "babel-jest",
  },

  // Padrões de arquivos que NÃO devem ser transformados
  // Importante: permite que o Jest transforme módulos do node_modules que precisam
  transformIgnorePatterns: [
    "node_modules/(?!(" +
      "jest-)?react-native|" +
      "@react-native|" +
      "react-native-reanimated|" +
      "react-native-gesture-handler|" +
      "react-native-screens|" +
      "react-native-safe-area-context|" +
      "@react-navigation|" +
      "expo(nent)?|" +
      "@expo(nent)?/.*|" +
      "react-native-svg|" +
      "firebase|" +
      "@firebase/.*" +
      ")",
  ],

  // Ambiente de teste (node é recomendado para React Native)
  testEnvironment: "node",

  // Padrões de arquivos de teste
  testMatch: [
    "**/__tests__/**/*.(test|spec).(ts|tsx|js|jsx)",
    "**/*.(test|spec).(ts|tsx|js|jsx)",
  ],

  // Diretórios que devem ser ignorados durante a busca por testes
  testPathIgnorePatterns: [
    "/node_modules/",
    "/android/",
    "/ios/",
    "/.expo/",
  ],

  // Mapeamento de módulos para facilitar imports
  moduleNameMapper: {
    // Mock de arquivos estáticos (imagens, fontes, etc)
    "\\.(jpg|jpeg|png|gif|svg|ttf|woff|woff2)$": "<rootDir>/__mocks__/fileMock.js",
  },

  // Coleta de cobertura de código
  collectCoverageFrom: [
    "src/**/*.{ts,tsx,js,jsx}",
    "!src/**/*.d.ts",
    "!src/**/index.{ts,tsx,js,jsx}",
    "!src/**/*.test.{ts,tsx,js,jsx}",
    "!src/**/*.spec.{ts,tsx,js,jsx}",
  ],

  // Diretório onde os relatórios de cobertura serão salvos
  coverageDirectory: "coverage",

  // Limites de cobertura (opcional, pode ser ajustado)
  coverageThreshold: {
    global: {
      statements: 0,
      branches: 0,
      functions: 0,
      lines: 0,
    },
  },

  // Configurações adicionais
  verbose: true,
  clearMocks: true,
  resetMocks: false,
  restoreMocks: false,
};
