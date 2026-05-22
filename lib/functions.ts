import { getCarrierSlug } from "./utils";

export const handlePowerPurchase = async (summary: any) => {
  const response = await fetch("/api/services/electricity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_id: summary.customerId,
      service_id: summary.product,
      variation_id: summary.variation,
      amount: summary.amount,
    }),
  });

  const result = await response.json();
  if (!result.success)
    throw new Error(result.message ?? "Electricity purchase failed.");

  return {
    successMessage: `Electricity purchase successful. Token: ${result.data?.token ?? "See SMS for token"}.`,
    statusParams: {
      service: "power",
      token: result.data?.token,
      units: result.data?.units,
      customerName: result.data?.customer_name,
    },
  };
};

export const handleAirtimePurchase = async (summary: any) => {
  const response = await fetch("/api/topup/airtime", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      phone: summary.customerId,
      amount: summary.amount,
      network_id: getCarrierSlug(summary?.platform ?? ""),
    }),
  });

  const result = await response.json();
  if (!result.success)
    throw new Error(result.message ?? "Airtime purchase failed.");

  return {
    successMessage: `₦${summary.amount} airtime sent to ${summary.customerId}.`,
    statusParams: {
      service: "airtime",
    },
  };
};

export const handleDataPurchase = async (summary: any) => {
  const response = await fetch("/api/topup/data", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      phone: summary.customerId,
      variation_id: summary.variation,
      plan_name: summary.bundle_name,
      network_id: getCarrierSlug(summary.platform),
    }),
  });

  const result = await response.json();
  if (!result.success)
    throw new Error(result.message ?? "Data purchase failed.");

  return {
    successMessage: `Data bundle activated on ${summary.phone}.`,
    statusParams: {
      service: "data",
    },
  };
};

export const handleTvPurchase = async (summary: any) => {
  const response = await fetch("/api/services/tv", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_id: summary.customerId,
      service_id: summary.platform.toLowerCase(),
      variation_id: summary.variation,
      subscription_type: "change",
      amount: summary.amount,
    }),
  });

  const result = await response.json();
  if (!result.success)
    throw new Error(result.message ?? "TV subscription failed.");

  return {
    successMessage: `${summary.platform} subscription renewed for ${summary.customerId}.`,
    statusParams: {
      service: "tv",
      customerName: result.data?.customer_name,
    },
  };
};
