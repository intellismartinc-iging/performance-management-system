"use client";

import { useId, type ReactNode } from "react";
import { ListingToolbar } from "@/components/molecules/listing-toolbar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Sentinel option value that means "no filter" for a filter. */
export const FILTER_ALL = "__all__";

export interface FilterConfig {
  id: string;
  label: string;
  /** `FILTER_ALL` when no option is chosen. */
  value: string;
  options: readonly { value: string; label: string }[];
  /** Label of the "no filter" option. Defaults to "All". */
  allLabel?: string;
  /** What stands before the chosen item, a calendar for a choice of dates. */
  icon?: ReactNode;
  onChange: (value: string) => void;
}

interface FilterBarProps {
  searchLabel: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: readonly FilterConfig[];
  /** A filter that is not a select, a date range for example. It stands after the selects and clears with them. */
  extra?: { control: ReactNode; isActive: boolean; onClear: () => void };
  /** What stands last in the row, after the filters: an export, for example. */
  trailing?: ReactNode;
}

/** Search plus select filters. Shows "Clear Filters" only while one is active. */
export function FilterBar({
  searchLabel,
  searchValue,
  onSearchChange,
  filters,
  extra,
  trailing,
}: FilterBarProps) {
  const id = useId();
  const hasActiveFilter =
    searchValue.trim() !== "" ||
    extra?.isActive === true ||
    filters.some((filter) => filter.value !== FILTER_ALL);

  return (
    <ListingToolbar
      searchLabel={searchLabel}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      trailing={trailing}
      filters={[...filters.map((filter) => {
        const allLabel = filter.allLabel ?? "All";
        const chosen = filter.options.find((option) => option.value === filter.value);
        const controlId = `${id}-${filter.id}`;
        return (
          <div key={filter.id} className="w-full min-w-0 sm:w-auto sm:min-w-48">
            <Label htmlFor={controlId} className="sr-only">
              {filter.label}
            </Label>
            <Select
              value={filter.value}
              onValueChange={(value) => {
                if (value !== null) filter.onChange(value);
              }}
            >
              <SelectTrigger id={controlId} className="min-h-pms-touch w-full min-w-0 rounded-pms-control bg-card">
                {filter.icon}
                {/* The chosen item alone (user, 2026-12-04): the filter name is for assistive technology. */}
                <SelectValue>{chosen?.label ?? allLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {[{ value: FILTER_ALL, label: allLabel }, ...filter.options].map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      }),
        extra && (
          <div key="extra" className="w-full min-w-0 sm:w-64">
            {extra.control}
          </div>
        ),
      ]}
      onClear={
        hasActiveFilter
          ? () => {
              onSearchChange("");
              for (const filter of filters) filter.onChange(FILTER_ALL);
              extra?.onClear();
            }
          : undefined
      }
    />
  );
}
