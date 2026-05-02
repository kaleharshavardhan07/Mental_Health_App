import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen          from '../screens/HomeScreen';
import LoginScreen         from '../screens/LoginScreen';
import SignupScreen        from '../screens/SignupScreen';
import ConsentScreen       from '../screens/ConsentScreen';
import DashboardScreen     from '../screens/DashboardScreen';
import TestSelectScreen    from '../screens/TestSelectScreen';
import MCQTestScreen       from '../screens/MCQTestScreen';
import SubjectiveTestScreen from '../screens/SubjectiveTestScreen';
import TestResultsScreen   from '../screens/TestResultsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
      >
        <Stack.Screen name="Home"            component={HomeScreen} />
        <Stack.Screen name="Login"           component={LoginScreen} />
        <Stack.Screen name="Signup"          component={SignupScreen} />
        <Stack.Screen name="Consent"         component={ConsentScreen} />
        <Stack.Screen name="Dashboard"       component={DashboardScreen} />
        <Stack.Screen name="TestSelect"      component={TestSelectScreen} />
        <Stack.Screen name="MCQTest"         component={MCQTestScreen} />
        <Stack.Screen name="SubjectiveTest"  component={SubjectiveTestScreen} />
        <Stack.Screen name="TestResults"     component={TestResultsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
