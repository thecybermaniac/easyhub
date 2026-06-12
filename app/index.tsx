import SplashLoader from "@/components/Loader";
import { fetchAPI } from "@/lib/fetch";
import { useDataVariationsStore } from "@/store/dataVariations-store";
import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";

const MIN_SPLASH_MS = 4000;

const Home = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const { setDataVariations } = useDataVariationsStore();
  const [timerDone, setTimerDone] = useState(false);

  useEffect(() => {
    const startTime = Date.now();

    const fetchDataVariations = async () => {
      try {
        const response = await fetchAPI("/api/db/fetch-data-variants", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (response.success) {
          setDataVariations(response.dataVariations);
        }
      } catch (error) {
        console.error("Failed to fetch data variations:", error);
      } finally {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(MIN_SPLASH_MS - elapsed, 0);

        setTimeout(() => {
          setTimerDone(true);
        }, remaining);
      }
    };

    fetchDataVariations();
  }, []);

  if (!timerDone || !isLoaded) return <SplashLoader />;
  if (isSignedIn) return <Redirect href="/(root)/(tabs)" />;
  return <Redirect href="/(auth)/welcome" />;
};

export default Home;
