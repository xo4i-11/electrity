import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus } from "lucide-react";
import { useAddElectricityUsage } from "@/hooks/useElectricityUsage";

const AddUsageDialog = () => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [hour, setHour] = useState(new Date().getHours());
  const [kwh, setKwh] = useState("");
  const [peakHour, setPeakHour] = useState(false);

  const addUsage = useAddElectricityUsage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    addUsage.mutate(
      {
        date,
        hour,
        kwh: parseFloat(kwh),
        peak_hour: peakHour,
      },
      {
        onSuccess: () => {
          setOpen(false);
          setKwh("");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Usage
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Electricity Usage</DialogTitle>
          <DialogDescription>
            Record your electricity consumption for a specific hour
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hour">Hour (0-23)</Label>
            <Input
              id="hour"
              type="number"
              min="0"
              max="23"
              value={hour}
              onChange={(e) => setHour(parseInt(e.target.value))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="kwh">Energy Usage (kWh)</Label>
            <Input
              id="kwh"
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g., 1.5"
              value={kwh}
              onChange={(e) => setKwh(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="peak">Peak Hour</Label>
            <Switch
              id="peak"
              checked={peakHour}
              onCheckedChange={setPeakHour}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addUsage.isPending}>
              {addUsage.isPending ? "Adding..." : "Add Usage"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddUsageDialog;
