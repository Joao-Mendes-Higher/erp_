import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  icon: LucideIcon;
  changeType?: 'positive' | 'negative';
  backgroundColor?: string;
  iconColor?: string;
}

export default function MetricCard({ title, value, change, icon: Icon, changeType, backgroundColor, iconColor }: MetricCardProps) {
  const cardBgClass = backgroundColor || "bg-gradient-to-br from-background to-muted/30";
  
  // Determinar classes do ícone baseado na cor fornecida
  const getIconClasses = () => {
    if (!iconColor) {
      return {
        bg: "bg-primary/10",
        text: "text-primary"
      };
    }
    
    if (iconColor.includes("green")) {
      return {
        bg: "bg-green-600/20",
        text: iconColor
      };
    }
    
    if (iconColor.includes("red")) {
      return {
        bg: "bg-red-600/20",
        text: iconColor
      };
    }
    
    return {
      bg: "bg-primary/10",
      text: iconColor
    };
  };
  
  const iconClasses = getIconClasses();
  
  return (
    <Card className={cn("relative overflow-hidden border border-border/60", cardBgClass)}>
      <div className="absolute inset-0 pointer-events-none select-none opacity-[0.04] bg-[radial-gradient(circle_at_30%_20%,_hsl(var(--primary))_0,_transparent_25%),_radial-gradient(circle_at_70%_80%,_hsl(var(--primary))_0,_transparent_25%)]" />
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <CardTitle className="text-[13px] font-medium text-muted-foreground tracking-wide">
          {title}
        </CardTitle>
        <div className={cn("h-8 w-8 rounded-md flex items-center justify-center", iconClasses.bg)}>
          <Icon className={cn("h-4 w-4", iconClasses.text)} />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-24 flex flex-col items-center justify-center">
          <div className="text-3xl font-extrabold tracking-tight text-center">{value}</div>
          {change && (
            <p
              className={cn(
                "mt-1 text-[11px] text-center",
                changeType === 'positive' && "text-emerald-600",
                changeType === 'negative' && "text-red-600",
                !changeType && "text-muted-foreground"
              )}
            >
              {change}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
