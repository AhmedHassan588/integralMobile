import { useUser } from "../hooks/useAuth";
import LoadingScreen from "./../components/LoadingScreen";
import MainTabs from "./../navigations/MainTabs";
import AuthStack from "./../navigations/AuthStack";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supbase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { handleSupabaseError } from "../lib/toast";

export default function RootNavigator() {
  const { data: user, isLoading } = useUser();
  console.log("user", user);

  useEffect(() => {
    handleAuthCallback();
  }, [user]);

  const handleAuthCallback = async () => {
    try {
      const { data, error } = await supabase.auth.getSession();

      console.log("data", data);
      console.log("error", error);

      if (error) {
        throw error;
      }

      if (data.session) {
        const user = data.session.user;
        const username = user.email?.split("@")[0] || "User";

        console.log("user", user);
        console.log("username", username);

        // Save session first
        const { error: setSessionError } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        console.log("setSessionError", setSessionError);

        if (setSessionError) {
          console.error("Error setting session:", setSessionError);
        }

        // Save user data to AsyncStorage
        const userData = {
          id: user.id,
          email: user.email,
          username: username,
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: data.session.expires_at,
        };

        console.log("userData", userData);

        await AsyncStorage.setItem("userData", JSON.stringify(userData));

        // Try to upsert profile with better error handling
        try {
          const { data: profileData, error: profileError } = await supabase
            .from("profiles")
            .upsert(
              {
                id: user.id,
                username: username,
                email: user.email,
              },
              {
                onConflict: "id",
                ignoreDuplicates: false,
              }
            )
            .select();

          console.log("profileData", profileData);
          console.log("profileError", profileError);

          if (profileError) {
            console.log("Profile upsert error:", profileError);

            // If upsert fails, try a direct insert with minimal data
            if (profileError.code === "42501") {
              // RLS error
              console.log("RLS error detected, trying alternative approach...");

              // Try with just the essential fields
              const { error: simpleError } = await supabase
                .from("profiles")
                .insert({
                  id: user.id,
                  username: username,
                  email: user.email,
                });

              if (simpleError) {
                console.log("Simple insert also failed:", simpleError);
                // Continue anyway - the user can update profile later
              }
            }
          } else {
            console.log("Profile saved successfully:", profileData);
          }
        } catch (profileError) {
          console.error("Profile save exception:", profileError);
          // Don't throw - we can continue without profile data
        }
      } else {
        // Handle no session case
      }
    } catch (error) {
      console.error("Auth callback error:", error);
      handleSupabaseError(error, "Auth callback error");
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return user ? <MainTabs /> : <AuthStack />;
}
