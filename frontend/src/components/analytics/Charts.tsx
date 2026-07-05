'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';

const COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6'];

interface ActivityChartProps {
  data: Array<{ _id: string; count: number }>;
}

interface TrendChartProps {
  data: Array<{ _id: string; count: number }>;
  privacyScore: number;
  complianceScore: number;
  sensitiveCount: number;
}

export function TrendChart({ data, privacyScore, complianceScore, sensitiveCount }: TrendChartProps) {
  const chartData = data.map((d, i) => ({
    date: d._id.slice(5),
    aiRequests: d.count,
    privacyScore: Math.max(0, privacyScore - (data.length - i - 1) * 2),
    sensitiveFields: Math.max(0, sensitiveCount - (data.length - i - 1)),
    compliance: Math.max(0, complianceScore - (data.length - i - 1) * 1.5),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Activity Trend (30 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#666" />
            <YAxis tick={{ fontSize: 10 }} stroke="#666" />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8, fontSize: 11 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="aiRequests" stroke="#8b5cf6" dot={false} name="AI Requests" />
            <Line type="monotone" dataKey="privacyScore" stroke="#22c55e" dot={false} name="Privacy Score" />
            <Line type="monotone" dataKey="sensitiveFields" stroke="#f97316" dot={false} name="Sensitive Fields" />
            <Line type="monotone" dataKey="compliance" stroke="#3b82f6" dot={false} name="Compliance" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ActivityChart({ data }: ActivityChartProps) {
  const chartData = data.map((d) => ({ date: d._id, activity: d.count }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Activity Trend (30 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#666" />
            <YAxis tick={{ fontSize: 11 }} stroke="#666" />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8 }} />
            <Area type="monotone" dataKey="activity" stroke="#8b5cf6" fill="url(#colorActivity)" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface RiskChartProps {
  data: Array<{ _id: string; count: number }>;
}

export function RiskChart({ data }: RiskChartProps) {
  const chartData = data.map((d) => ({ name: d._id, value: d.count }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Risk Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={5}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8 }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface ComplianceBarChartProps {
  data: Array<{ _id: string; avgScore: number; count: number }>;
}

export function ComplianceBarChart({ data }: ComplianceBarChartProps) {
  const chartData = data.map((d) => ({
    framework: d._id?.toUpperCase(),
    score: Math.round(d.avgScore),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Compliance Scores</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="framework" tick={{ fontSize: 11 }} stroke="#666" />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#666" />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8 }} />
            <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
