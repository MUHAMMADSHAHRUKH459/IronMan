import { CalendarCheck, TrendingUp, UserCheck, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, StatCard } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";

// Temporary design preview. The real dashboard will be added in the next step.
export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Design preview: these figures are sample data for now."
        actions={<Button>New Member</Button>}
      />

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatCard
          label="Today's collection"
          value="Rs 24,500"
          hint="9 payments"
          icon={<Wallet className="size-5" />}
        />
        <StatCard
          label="Active members"
          value="1,248"
          hint="Fee collected"
          icon={<UserCheck className="size-5" />}
        />
        <StatCard
          label="Today's attendance"
          value="212"
          hint="Since morning"
          icon={<CalendarCheck className="size-5" />}
        />
        <StatCard
          label="This month's profit"
          value="Rs 1.2M"
          hint="After expenses"
          icon={<TrendingUp className="size-5" />}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-semibold">Member status</h2>
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">Active</Badge>
            <Badge tone="warning">Due</Badge>
            <Badge tone="danger">Expired</Badge>
            <Badge tone="primary">PT</Badge>
            <Badge>Frozen</Badge>
          </div>
          <div className="divide-y">
            {[
              ["Ahmed Raza", "IM-0001", "success", "Active"],
              ["Hamza Sheikh", "IM-0002", "warning", "Due"],
              ["Zain Malik", "IM-0003", "danger", "Expired"],
            ].map(([name, code, tone, label]) => (
              <div key={code} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{name}</p>
                  <p className="text-xs text-muted-foreground">{code}</p>
                </div>
                <Badge tone={tone as "success" | "warning" | "danger"}>
                  {label}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold">Buttons and form</h2>
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
          </div>
          <Input label="Member name" placeholder="Enter name" />
          <Input label="Phone" placeholder="03XX XXXXXXX" />
        </Card>
      </div>
    </>
  );
}