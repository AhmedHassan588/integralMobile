import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Toast from "./lib/toast";

// Import your screens
import RootNavigator from "./navigations";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <RootNavigator />
        <Toast topOffset={60} />
      </NavigationContainer>
    </QueryClientProvider>
  );
}
