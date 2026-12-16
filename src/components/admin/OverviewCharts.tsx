import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

const data = [
    { name: 'JAN', research: 40, access: 24, capacity: 24 },
    { name: 'FEB', research: 30, access: 13, capacity: 22 },
    { name: 'MAR', research: 20, access: 98, capacity: 22 },
    { name: 'APR', research: 27, access: 39, capacity: 20 },
    { name: 'MAY', research: 18, access: 48, capacity: 21 },
    { name: 'JUN', research: 23, access: 38, capacity: 25 },
    { name: 'JUL', research: 34, access: 43, capacity: 21 },
];

export const ResearchActivityChart = () => (
    <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                    <linearGradient id="colorResearch" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }}
                    dy={10}
                />
                <YAxis hide />
                <Tooltip
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px -10px rgb(0 0 0 / 0.1)', fontWeight: 900, fontSize: '10px', backgroundColor: '#ffffff' }}
                />
                <Area type="monotone" dataKey="research" stroke="#2563eb" strokeWidth={5} fillOpacity={1} fill="url(#colorResearch)" />
            </AreaChart>
        </ResponsiveContainer>
    </div>
);

export const SectorPerformanceChart = () => (
    <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }}
                    dy={10}
                />
                <YAxis hide />
                <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px -10px rgb(0 0 0 / 0.1)', fontWeight: 900, fontSize: '10px', backgroundColor: '#ffffff' }}
                />
                <Bar dataKey="capacity" fill="#111111" radius={[8, 8, 8, 8]} barSize={24} />
            </BarChart>
        </ResponsiveContainer>
    </div>
);
