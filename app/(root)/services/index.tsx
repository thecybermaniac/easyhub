import AirtimeService from "@/components/services/Airtime";
import BettingService from "@/components/services/Betting";
import DataService from "@/components/services/Data";
import PowerService from "@/components/services/Power";
import TVService from "@/components/services/TV";
import { ServicesTypes } from "@/types/type";
import { useLocalSearchParams } from "expo-router";
import React from "react";

const Services = () => {
  const { serviceId } = useLocalSearchParams<ServicesTypes>();

  switch (serviceId) {
    case "airtime":
      return <AirtimeService />;
    case "data":
      return <DataService />;
    case "betting":
      return <BettingService />;
    case "cable tv":
      return <TVService />;
    case "electricity":
      return <PowerService />;
  }
};

export default Services;
