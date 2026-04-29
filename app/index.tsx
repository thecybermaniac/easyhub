import SplashLoader from "@/components/Loader";
import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";

const MIN_SPLASH_MS = 4000;

const Home = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const [timerDone, setTimerDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimerDone(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!timerDone || !isLoaded) return <SplashLoader />;
  if (isSignedIn) return <Redirect href="/(root)/(tabs)" />;
  return <Redirect href="/(auth)/welcome" />;
};

export default Home;
