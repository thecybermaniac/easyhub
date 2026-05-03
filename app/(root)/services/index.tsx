import AirtimeService from "@/components/services/Airtime";
import DataService from "@/components/services/Data";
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
  }
};

export default Services;
