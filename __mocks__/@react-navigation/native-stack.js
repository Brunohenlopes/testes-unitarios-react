// Mock completo do @react-navigation/native-stack

import React from 'react';

export const createNativeStackNavigator = () => ({
  Navigator: ({ children }) => React.createElement('div', null, children),
  Screen: ({ children, component: Component, ...props }) => {
    if (Component) {
      return React.createElement(Component, props);
    }
    return children || null;
  },
  Group: ({ children }) => React.createElement('div', null, children),
});
