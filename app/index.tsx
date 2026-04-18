import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import React from "react";

const Home = () => {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  if (isSignedIn) {
    return <Redirect href="/(root)/(tabs)" />;
  }

  return <Redirect href="/(auth)/welcome" />;
};

export default Home;
