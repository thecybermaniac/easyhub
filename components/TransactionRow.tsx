import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

type RECENT_TRANSACTIONS = {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  date: string;
  type: string;
  icon: string;
  iconColor: string;
};

const TransactionRow = ({ txn }: { txn: RECENT_TRANSACTIONS }) => {
  const isCredit = txn.type === "credit";

  return (
    <View className="flex-row items-center gap-3 py-2">
      {/* Icon bubble */}
      <View
        className="w-9 h-9 rounded-full items-center justify-center"
        style={{ backgroundColor: txn.iconColor + "18" }}
      >
        <Ionicons name={txn.icon as any} size={16} color={txn.iconColor} />
      </View>

      {/* Details */}
      <View className="flex-1">
        <Text className="text-sm font-PoppinsMedium text-foreground-dark">
          {txn.title}
        </Text>
        <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
          {txn.subtitle}
        </Text>
      </View>

      {/* Amount + date */}
      <View className="items-end">
        <Text
          className="text-sm font-PoppinsMedium"
          style={{ color: isCredit ? "#4ade80" : "#f87171" }}
        >
          {isCredit ? "+" : "-"}₦{Math.abs(txn.amount).toLocaleString()}
        </Text>
        <Text className="text-[10px] font-PoppinsRegular text-foreground-muted-dark">
          {txn.date}
        </Text>
      </View>
    </View>
  );
};

export default TransactionRow;
