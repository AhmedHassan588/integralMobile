import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

// Import your screens
import Login from "./../app/(auth)/login";

const Stack = createStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={Login} />
    </Stack.Navigator>
  );
}
