"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { subDays, startOfDay, startOfMonth, endOfMonth, isAfter, isBefore } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  dateRange: { from: Date; to: Date };
  onDateRangeChange: (range: { from: Date; to: Date }) => void;
}

export function DateRangePicker({ dateRange, onDateRangeChange }: DateRangePickerProps) {
  const [fromInput, setFromInput] = useState(format(dateRange.from, "dd/MM/yyyy"));
  const [toInput, setToInput] = useState(format(dateRange.to, "dd/MM/yyyy"));
  const [isOpen, setIsOpen] = useState(false);

  // Sincronizar inputs quando dateRange mudar externamente
  useEffect(() => {
    setFromInput(format(dateRange.from, "dd/MM/yyyy"));
    setToInput(format(dateRange.to, "dd/MM/yyyy"));
  }, [dateRange]);

  const handleFromInputChange = (value: string) => {
    setFromInput(value);
    const parts = value.split("/");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        const newDate = startOfDay(new Date(year, month, day));
        if (!isAfter(newDate, dateRange.to)) {
          onDateRangeChange({ from: newDate, to: dateRange.to });
        }
      }
    }
  };

  const handleToInputChange = (value: string) => {
    setToInput(value);
    const parts = value.split("/");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        const newDate = startOfDay(new Date(year, month, day));
        if (!isBefore(newDate, dateRange.from)) {
          onDateRangeChange({ from: dateRange.from, to: newDate });
        }
      }
    }
  };

  const updateInputs = (range: { from: Date; to: Date }) => {
    setFromInput(format(range.from, "dd/MM/yyyy"));
    setToInput(format(range.to, "dd/MM/yyyy"));
  };

  const handleQuickSelect = (range: { from: Date; to: Date }) => {
    onDateRangeChange(range);
    updateInputs(range);
  };

  const handleCalendarSelect = (range: any) => {
    if (range?.from && range?.to) {
      const newRange = { from: startOfDay(range.from), to: startOfDay(range.to) };
      onDateRangeChange(newRange);
      updateInputs(newRange);
    }
  };

  const rangeLabel = `${format(dateRange.from, "dd/MM/yyyy")} — ${format(dateRange.to, "dd/MM/yyyy")}`;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="font-normal">
          <CalendarIcon className="mr-2 h-4 w-4" />
          {rangeLabel}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <div className="flex flex-col gap-4">
          {/* Campos de input para datas específicas */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="from-date" className="text-xs font-medium">
                Data Inicial
              </Label>
              <Input
                id="from-date"
                type="text"
                placeholder="dd/mm/aaaa"
                value={fromInput}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  if (value.length <= 8) {
                    let formatted = value;
                    if (value.length > 2) {
                      formatted = value.slice(0, 2) + "/" + value.slice(2);
                    }
                    if (value.length > 4) {
                      formatted = value.slice(0, 2) + "/" + value.slice(2, 4) + "/" + value.slice(4);
                    }
                    setFromInput(formatted);
                    if (formatted.length === 10) {
                      handleFromInputChange(formatted);
                    }
                  }
                }}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="to-date" className="text-xs font-medium">
                Data Final
              </Label>
              <Input
                id="to-date"
                type="text"
                placeholder="dd/mm/aaaa"
                value={toInput}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  if (value.length <= 8) {
                    let formatted = value;
                    if (value.length > 2) {
                      formatted = value.slice(0, 2) + "/" + value.slice(2);
                    }
                    if (value.length > 4) {
                      formatted = value.slice(0, 2) + "/" + value.slice(2, 4) + "/" + value.slice(4);
                    }
                    setToInput(formatted);
                    if (formatted.length === 10) {
                      handleToInputChange(formatted);
                    }
                  }
                }}
                className="h-9 text-sm"
              />
            </div>
          </div>

          {/* Botões de seleção rápida */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = startOfDay(new Date());
                handleQuickSelect({ from: today, to: today });
              }}
              className="h-8 text-xs"
            >
              Hoje
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = startOfDay(new Date());
                handleQuickSelect({ from: startOfDay(subDays(today, 6)), to: today });
              }}
              className="h-8 text-xs"
            >
              Última semana
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = startOfDay(new Date());
                handleQuickSelect({ from: startOfDay(subDays(today, 29)), to: today });
              }}
              className="h-8 text-xs"
            >
              30 dias
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = startOfDay(new Date());
                handleQuickSelect({ from: startOfDay(subDays(today, 59)), to: today });
              }}
              className="h-8 text-xs"
            >
              60 dias
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const now = new Date();
                handleQuickSelect({ from: startOfMonth(now), to: endOfMonth(now) });
              }}
              className="h-8 text-xs"
            >
              Mês atual
            </Button>
          </div>

          {/* Calendário */}
          <div className="border-t pt-3">
            <Calendar
              mode="range"
              numberOfMonths={2}
              selected={{ from: dateRange.from, to: dateRange.to }}
              onSelect={handleCalendarSelect}
              initialFocus
              locale={ptBR}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

