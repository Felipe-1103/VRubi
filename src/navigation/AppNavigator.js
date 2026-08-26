import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ChatScreen from '../modules/chat/screens/ChatScreen';
import ModelScreen from '../modules/models/screens/ModelScreen';
import SettingsScreen from '../modules/settings/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Chat"
      screenOptions={{headerShown: false, animation: 'fade'}}>
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Model" component={ModelScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}
