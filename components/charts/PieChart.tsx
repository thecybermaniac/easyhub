import { Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

const PieChart = ({
  data: PIE_DATA,
}: {
  data: { label: string; value: number; color: string }[];
}) => {
  const size = 90;
  const cx = size / 2;
  const cy = size / 2;
  const r = 44;
  const innerR = 22;

  const total = PIE_DATA.reduce((s, d) => s + d.value, 0);
  let cumulative = 0;

  const slices = PIE_DATA.map((d) => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += d.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const ix1 = cx + innerR * Math.cos(endAngle);
    const iy1 = cy + innerR * Math.sin(endAngle);
    const ix2 = cx + innerR * Math.cos(startAngle);
    const iy2 = cy + innerR * Math.sin(startAngle);
    const largeArc = d.value / total > 0.5 ? 1 : 0;

    const pathD = [
      `M ${x1} ${y1}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2}`,
      "Z",
    ].join(" ");

    return { ...d, pathD };
  });

  return (
    <View className="flex-row items-center gap-4">
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((s, i) => (
          <Path key={i} d={s.pathD} fill={s.color} />
        ))}
      </Svg>
      <View className="gap-1.5 flex-1">
        {PIE_DATA.map((d, i) => (
          <View key={i} className="flex-row items-center gap-2">
            <View
              style={{ backgroundColor: d.color }}
              className="w-2 h-2 rounded-full"
            />
            <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark flex-1">
              {d.label}
            </Text>
            <Text className="text-xs font-PoppinsMedium text-foreground-dark">
              {d.value}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default PieChart;
