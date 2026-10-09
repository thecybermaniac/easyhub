import SplashLoader from "@/components/Loader";
import { useAuth } from "@/context/AuthContext";
import { useDataVariationsStore } from "@/store/dataVariations-store";
import { useNotificationsStore } from "@/store/notifications-store";
import { useQuickActionsStore } from "@/store/quickAction-store";
import { Redirect } from "expo-router";
import React, { useEffect } from "react";

const Home = () => {
  const { isAuthenticated, isLoading, token } = useAuth();
  const { setDataVariations } = useDataVariationsStore();
  const { fetchNotifications } = useNotificationsStore();
  const { fetchTasks } = useQuickActionsStore();

  // ── Preload notifications + quick actions once, right after auth resolves ──
  // This runs ONCE per cold boot (when isAuthenticated flips true and token
  // is available). HomeScreen then just READS from the stores below instead
  // of fetching on every mount/focus.
  useEffect(() => {
    if (!isAuthenticated || !token) return;

    fetchNotifications(token);
    fetchTasks(token);

    //   const fetchDataVariations = async () => {
    //     try {
    //       const response = await fetchAPI("/api/db/fetch-data-variants", {
    //         method: "GET",
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //       });
    //
    //       if (response.success) {
    //         setDataVariations(response.dataVariations);
    //       }
    //     } catch (error) {
    //       console.error("Failed to fetch data variations:", error);
    //     }
    //   };
    //
    //   fetchDataVariations();
  }, [isAuthenticated, token, fetchNotifications, fetchTasks]);

  // useEffect(() => {
  //   const clearStorage = async () => {
  //     await AuthStorage.clearAll();
  //   };
  //
  //   clearStorage();
  // }, []);

  if (isLoading) return <SplashLoader />;
  if (isAuthenticated) return <Redirect href="/(root)/(tabs)" />;
  return <Redirect href="/(auth)/welcome" />;
};

export default Home;
