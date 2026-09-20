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
      value: propValue,
      isMulti = false,
      maxDisplay = 4,
      disabled = false,
      isDisabled = false,
      ...props
    },
    ref,
  ) => {
    const isComponentDisabled = disabled || isDisabled;
    const [open, setOpen] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState(isMulti ? [] : "");
    const [search, setSearch] = React.useState("");
    const t = useTranslations();

    const currentValue = propValue !== undefined ? propValue : internalValue;

    const handleSelect = (optionId, optionLabel) => {
      const stringId = String(optionId);
      if (isMulti) {
        const currentArr = Array.isArray(currentValue)
          ? currentValue.map(String)
          : [];
        let newArr;
        if (currentArr.includes(stringId)) {
          newArr = (Array.isArray(currentValue) ? currentValue : []).filter(
            (val) => String(val) !== stringId,
          );
        } else {
          newArr = [
            ...(Array.isArray(currentValue) ? currentValue : []),
            optionId,
          ];
        }
        setInternalValue(newArr);
        onValueChange?.(newArr);
      } else {
        setInternalValue(optionId);
        onValueChange?.(optionId);
        setOpen(false);
        setSearch("");
      }
    };

    const getDisplayLabel = () => {
      if (isMulti) {
        const selectedArr = Array.isArray(currentValue)
          ? currentValue.map(String)
          : [];
        if (selectedArr.length === 0) return placeholder;

        const selectedOptions = (options || []).filter((opt) =>
          selectedArr.includes(
            String(opt.id !== undefined ? opt.id : opt.value),
          ),
        );

        if (selectedOptions.length === 0) {
          return `${selectedArr.length} selected`;
        }

        const maxDisplayed = maxDisplay && maxDisplay > 0 ? maxDisplay : 2;
        if (selectedOptions.length > maxDisplayed) {
          return (
            selectedOptions
              .slice(0, maxDisplayed)
              .map((opt) => opt.name || opt.label || "---")
              .join(", ") + "..."
          );
        }

        return selectedOptions
          .map((opt) => opt.name || opt.label || "---")
          .join(", ");
      } else {
        if (
          currentValue === undefined ||
          currentValue === null ||
          currentValue === ""
        )
          return placeholder;
        const selectedOpt = (options || []).find(
          (opt) =>
            String(opt.id !== undefined ? opt.id : opt.value) ===
            String(currentValue),
        );
        return selectedOpt
          ? selectedOpt.name || selectedOpt.label
          : placeholder;
      }
    };

    const isItemSelected = (itemValue) => {
      if (isMulti) {
        const arr = Array.isArray(currentValue) ? currentValue.map(String) : [];
        return arr.includes(String(itemValue));
      }
      return String(currentValue) === String(itemValue);
    };

    return (
      <DropdownMenu
        modal={false}
        open={isComponentDisabled ? false : open}
        onOpenChange={(v) => !isComponentDisabled && setOpen(v)}
      >
        <DropdownMenuTrigger asChild disabled={isComponentDisabled}>
          <Button
            variant="outline"
            role="combobox"
            disabled={isComponentDisabled}
            className={cn(
              "w-full min-w-[115px] justify-between font-normal text-start",
              isComponentDisabled && "opacity-50 cursor-not-allowed",
              labelClass,
              className,
            )}
          >
            <span className="truncate flex-1 min-w-0 text-start">
              {getDisplayLabel()}
            </span>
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
                    const rawId =
                      option.id !== undefined ? option.id : option.value;
                    const itemValue = String(rawId);
                    const itemLabel = option.name || option.label || "---";
                    const selected = isItemSelected(itemValue);

                    return (
                      <CommandItem
                        key={itemValue}
                        value={itemValue}
                        onSelect={() => handleSelect(rawId, itemLabel)}
                      >
                        {itemLabel}
                        <Check
                          className={cn(
                            "ml-auto h-4 w-4 ltr:ml-auto rtl:mr-auto",
                            selected ? "opacity-100" : "opacity-0",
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
