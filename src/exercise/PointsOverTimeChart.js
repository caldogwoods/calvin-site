import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import CardHeading from '../ui/CardHeading';

// data: [{ date, total, points }], one item for each activity, oldest first
export default function PointsOverTimeChart({ data }) {
  return (
    <Card padded>
      <CardHeading>Points Over Time</CardHeading>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="total"
              stroke="var(--accent)"
              strokeWidth={2}
              name="Total Points"
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <EmptyState>
          <p>No activity data yet</p>
        </EmptyState>
      )}
    </Card>
  );
}
