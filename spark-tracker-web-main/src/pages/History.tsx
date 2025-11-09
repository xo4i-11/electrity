import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useElectricityHistory } from "@/hooks/useElectricityData";
import { toast } from "sonner";

const History = () => {
  const { data: historyData, isLoading, error } = useElectricityHistory();

  if (error) {
    toast.error("Failed to load electricity history");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading history data...</p>
        </div>
      </div>
    );
  }

  const records = historyData?.records || [];
  const summary = historyData?.summary || {
    totalUsage: 0,
    totalCost: 0,
    averageMonthlyCost: 0,
  };
  return (
    <div className="min-h-screen bg-gradient-bg">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Usage History</h1>
          <p className="text-muted-foreground">View your past electricity consumption and billing records</p>
        </div>

        <Card className="shadow-md border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary">
                  <TableHead className="font-bold text-foreground">Billing Period</TableHead>
                  <TableHead className="font-bold text-foreground">Energy Usage</TableHead>
                  <TableHead className="font-bold text-foreground">Total Cost</TableHead>
                  <TableHead className="font-bold text-foreground">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record, index) => (
                  <TableRow key={index} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">{record.date}</TableCell>
                    <TableCell>{record.usage}</TableCell>
                    <TableCell className="font-semibold">{record.cost}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-accent text-accent-foreground">
                        {record.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="mt-6 p-6 shadow-md border border-border">
          <h2 className="text-xl font-bold text-foreground mb-4">Billing Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Usage (6 months)</p>
              <p className="text-3xl font-bold text-foreground">{summary.totalUsage.toLocaleString()} kWh</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Cost (6 months)</p>
              <p className="text-3xl font-bold text-foreground">${summary.totalCost.toFixed(2)}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Average Monthly Cost</p>
              <p className="text-3xl font-bold text-foreground">${summary.averageMonthlyCost.toFixed(2)}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default History;
