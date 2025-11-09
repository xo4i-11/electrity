import { Zap, TrendingDown, DollarSign, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import StatsCard from "@/components/StatsCard";
import { useMonthlyElectricityData } from "@/hooks/useElectricityData";
import { toast } from "sonner";
import AddUsageDialog from "@/components/AddUsageDialog";

const Dashboard = () => {
  const { data: electricityData, isLoading, error } = useMonthlyElectricityData();

  if (error) {
    toast.error("Failed to load electricity data");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading electricity data...</p>
        </div>
      </div>
    );
  }

  const data = electricityData?.chartData || [];
  const stats = electricityData?.stats || {
    currentUsage: 0,
    monthlyCost: 0,
    averageDaily: 0,
    billingDays: 0,
  };
  return (
    <div className="min-h-screen bg-gradient-bg">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Energy Dashboard</h1>
            <p className="text-muted-foreground">Monitor and analyze your electricity consumption</p>
          </div>
          <AddUsageDialog />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Current Usage"
            value={`${stats.currentUsage} kWh`}
            change="+12% from last month"
            changeType="negative"
            icon={Zap}
          />
          <StatsCard
            title="Monthly Cost"
            value={`$${stats.monthlyCost}`}
            change="+$15 from last month"
            changeType="negative"
            icon={DollarSign}
          />
          <StatsCard
            title="Average Daily"
            value={`${stats.averageDaily} kWh`}
            change="-5% from last month"
            changeType="positive"
            icon={TrendingDown}
          />
          <StatsCard
            title="Billing Period"
            value={`${stats.billingDays} Days`}
            change={`Ends in ${stats.billingDays} days`}
            changeType="neutral"
            icon={Calendar}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Energy Consumption</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(186 65% 35%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(186 65% 35%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="usage" 
                  stroke="hsl(186 65% 35%)" 
                  strokeWidth={3}
                  fill="url(#colorUsage)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Monthly Cost Analysis</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cost" 
                  stroke="hsl(142 76% 45%)" 
                  strokeWidth={3}
                  dot={{ fill: 'hsl(142 76% 45%)', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card className="p-6 shadow-md border border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Energy Saving Tips</h2>
            <div className="bg-gradient-accent rounded-full px-4 py-1">
              <span className="text-sm font-medium text-accent-foreground">Save More</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-secondary rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-2">🌡️ Adjust Thermostat</h3>
              <p className="text-sm text-muted-foreground">Lower heating by 1°C to save up to 10% on energy bills</p>
            </div>
            <div className="bg-secondary rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-2">💡 LED Lighting</h3>
              <p className="text-sm text-muted-foreground">Switch to LED bulbs and save up to 75% on lighting costs</p>
            </div>
            <div className="bg-secondary rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-2">🔌 Unplug Devices</h3>
              <p className="text-sm text-muted-foreground">Reduce standby power consumption by unplugging unused devices</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
