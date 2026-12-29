import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Chart({ data, x, y }) {
  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={data}>
        <XAxis dataKey={x} fontSize={11} />
        <Tooltip />
        <Bar isAnimationActive={false} dataKey={y} fill="#31815d" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
