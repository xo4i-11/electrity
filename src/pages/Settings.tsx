import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const Settings = () => {
  return (
    <div className="min-h-screen bg-gradient-bg">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account and notification preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Account Information</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" defaultValue="John Doe" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" defaultValue="john.doe@example.com" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" defaultValue="+1 (555) 123-4567" className="mt-1" />
              </div>
              <Button className="w-full bg-gradient-primary hover:opacity-90 transition-opacity">
                Save Changes
              </Button>
            </div>
          </Card>

          <Card className="p-6 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Notification Preferences</h2>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Bill Reminders</Label>
                  <p className="text-sm text-muted-foreground">Get notified before bill due dates</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Usage Alerts</Label>
                  <p className="text-sm text-muted-foreground">Alert when usage exceeds threshold</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Energy Saving Tips</Label>
                  <p className="text-sm text-muted-foreground">Weekly energy saving recommendations</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Monthly Reports</Label>
                  <p className="text-sm text-muted-foreground">Receive monthly consumption reports</p>
                </div>
                <Switch />
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Billing Settings</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="rate">Electricity Rate (per kWh)</Label>
                <Input id="rate" defaultValue="$0.15" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="threshold">Usage Alert Threshold (kWh)</Label>
                <Input id="threshold" defaultValue="600" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="budget">Monthly Budget</Label>
                <Input id="budget" defaultValue="$100" className="mt-1" />
              </div>
              <Button className="w-full bg-gradient-accent hover:opacity-90 transition-opacity">
                Update Billing Settings
              </Button>
            </div>
          </Card>

          <Card className="p-6 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Login & Security</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" type="password" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="new-password">New Password</Label>
                <Input id="new-password" type="password" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input id="confirm-password" type="password" className="mt-1" />
              </div>
              <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/10">
                Change Password
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;
