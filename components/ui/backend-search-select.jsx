"use client";
import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "next-intl";


const BackendSearchSelect = React.forwardRef(
  (
    {
      label,
      placeholder = "Select item...",
      searchPlaceholder = "Search...",
      className,
      options = [],
      loading = false,
      onSearchChange,
      onValueChange,
      labelClass,
      inputClass,
      ...props
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const [value, setValue] = React.useState("");
    const [selectedLabel, setSelectedLabel] = React.useState(placeholder);
    const t = useTranslations();

    const [search, setSearch] = React.useState("");

    const handleSelect = (newValue, newLabel) => {
      setValue(newValue);
      setSelectedLabel(newLabel);
      if (onValueChange) onValueChange(newValue);
      setOpen(false);
      setSearch("");
    };

    return (
      <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn(
              "w-full min-w-[115px] justify-between font-normal",
              labelClass,
            )}
          >
            <span className="truncate">{selectedLabel}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50 ltr:ml-2 rtl:mr-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[300px] p-0 z-[9999]"
          align="start"
        >
          <Command shouldFilter={false}>
            <div
              className="flex items-center border-b px-3"
              cmdk-input-wrapper=""
            >
              <Check className="hidden" />{" "}
              {/* Dummy to keep icons consistent if needed */}
              <Loader2
                className={cn(
                  "ltr:mr-2 rtl:ml-2 h-4 w-4 shrink-0 opacity-50",
                  !loading && "hidden",
                )}
              />
              <input
                className={cn(
                  "flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
                  inputClass,
                )}
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  onSearchChange?.(val);
                }}
                autoFocus
              />
            </div>
            <CommandList>
              {loading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (options || []).length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  {t("NoItemFound")}
                </div>
              ) : (
                <CommandGroup>
                  {(options || []).map((option) => {
                    const itemValue = String(option.id || option.value);
                    const itemLabel = option.name || option.label || "---";

                    return (
                      <CommandItem
                        key={itemValue}
                        value={itemValue}
                        onSelect={() =>
                          handleSelect(option.id || option.value, itemLabel)
                        }
                      >
                        {itemLabel}
                        <Check
                          className={cn(
                            "ml-auto h-4 w-4 ltr:ml-auto rtl:mr-auto",
                            String(value) === itemValue
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
);
BackendSearchSelect.displayName = "BackendSearchSelect";

export default BackendSearchSelect;
