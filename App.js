import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AddNoteScreen from './screens/AddNoteScreen';
import DailyViewScreen from './screens/DailyViewScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>

        {/* MAIN SCREEN */}
        <Stack.Screen
          name="DailyView"
          component={DailyViewScreen}
          options={{ title: 'Daily View' }}
        />

        {/* ADD NOTE */}
        <Stack.Screen
          name="AddNoteScreen"
          component={AddNoteScreen}
          options={{ title: 'Add Note' }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
