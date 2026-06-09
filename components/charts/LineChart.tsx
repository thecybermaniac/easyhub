import { Dimensions, View } from "react-native";
import Svg, {
    Circle,
    Defs,
    LinearGradient,
    Path,
    Stop,
    Text,
} from "react-native-svg";

const LineChart = ({
  data: SPENDING_LINE_DATA,
}: {
  data: { label: string; value: number }[];
}) => {
  const screenWidth = Dimensions.get("window").width - 40;
  const chartWidth = screenWidth - 24;
  const chartHeight = 100;
  const paddingX = 6;

  const max = Math.max(...SPENDING_LINE_DATA.map((d) => d.value));
  const min = Math.min(...SPENDING_LINE_DATA.map((d) => d.value));
  const range = max - min || 1;

  const points = SPENDING_LINE_DATA.map((d, i) => ({
    x:
      paddingX +
      (i / (SPENDING_LINE_DATA.length - 1)) * (chartWidth - paddingX * 2),
    y: chartHeight - ((d.value - min) / range) * chartHeight,
    ...d,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const areaD =
    pathD +
    ` L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;

  const strokeColor = "#065f46";
  const textColor = "#9ca3af";

  return (
    <View className="mt-4">
      <Svg
        width={chartWidth}
        height={chartHeight + 24}
        viewBox={`0 0 ${chartWidth} ${chartHeight + 24}`}
      >
        <Defs>
          <LinearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <Stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Area fill */}
        <Path d={areaD} fill="url(#lineGrad)" />

        {/* Line */}
        <Path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Dots */}
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3"
            fill={strokeColor}
            stroke="#1a1a2e"
            strokeWidth="1.5"
          />
        ))}

        {/* X-axis labels */}
        {points.map((p, i) => (
          <Text
            key={i}
            x={p.x}
            y={chartHeight + 18}
            fontSize="9"
            fill={textColor}
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            {p.label}
          </Text>
        ))}
      </Svg>
    </View>
  );
};

export default LineChart;
