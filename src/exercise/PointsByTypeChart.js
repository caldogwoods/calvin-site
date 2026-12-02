import React from 'react';
import {
  BarChart,
  Bar,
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

// data: [{ name, points }], one item for each activity type
export default function PointsByTypeChart({ data }) {
  return (
    <Card padded>
      <CardHeading>Points by Activity Type</CardHeading>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="points" fill="var(--accent)" name="Points" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyState>
          <p>No activity data yet</p>
        </EmptyState>
      )}
    </Card>
  );
}
