"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Select from "react-select";
import { cn } from "@/lib/utils";

/**
 * DebouncedSelect
 * Shared component providing debounced backend search with the exact same
 * look, feel, and theme classes as the dashboard's standard react-select.
 *
 * @param {Object} props
 * @param {Array} [props.options=[]] - List of { value, label } options
 * @param {any} [props.value] - Current selected value (primitive or object)
 * @param {Function} [props.onChange] - Standard react-select change handler
 * @param {Function} [props.onValueChange] - Simplified handler (value, option)
 * @param {Function} [props.onSearch] - Debounced search callback (query: string) => void
 * @param {Function} [props.loadOptions] - Optional async loader (query: string) => Promise<options>
 * @param {number} [props.debounceTimeout=400] - Debounce delay in milliseconds
 * @param {boolean} [props.loading] - External loading state
 * @param {boolean} [props.isLoading] - Alias for loading state
 * @param {boolean} [props.isClearable=true] - Allow clearing the select
 * @param {boolean} [props.isSearchable=true] - Allow typing to search
 * @param {string} [props.className] - Additional class names
 * @param {string} [props.classNamePrefix="select"] - react-select class prefix
 * @param {string} [props.placeholder] - Placeholder text
 * @param {Function} [props.filterOption] - Custom client-side filter
 */
const DebouncedSelect = React.forwardRef(
  (
    {
      options: propOptions = [],
      value,
      onChange,
      onValueChange,
      onSearch,
      loadOptions,
      debounceTimeout = 400,
      loading = false,
      isLoading: propIsLoading,
      isClearable = true,
      isSearchable = true,
      className,
      classNamePrefix = "select",
      placeholder = "Select...",
      filterOption,
      noOptionsMessage,
      loadingMessage,
      ...restProps
    },
    ref
  ) => {
    const [inputValue, setInputValue] = useState("");
    const [asyncOptions, setAsyncOptions] = useState([]);
    const [asyncLoading, setAsyncLoading] = useState(false);
    const isFirstRun = useRef(true);

    const hasBackendSearch = Boolean(onSearch || loadOptions);

    // Debounce the input value changes
    useEffect(() => {
      // Don't trigger on initial mount
      if (isFirstRun.current) {
        isFirstRun.current = false;
        return;
      }

      const timer = setTimeout(async () => {
        if (onSearch) {
          onSearch(inputValue);
        }

        if (loadOptions) {
          try {
            setAsyncLoading(true);
            const results = await loadOptions(inputValue);
            setAsyncOptions(Array.isArray(results) ? results : []);
          } catch (err) {
            console.error("DebouncedSelect loadOptions error:", err);
          } finally {
            setAsyncLoading(false);
          }
        }
      }, debounceTimeout);

      return () => clearTimeout(timer);
    }, [inputValue, debounceTimeout, loadOptions]);

    const handleInputChange = useCallback((newInputValue, { action }) => {
      // Only update and trigger debounced search when user actually types
      if (action === "input-change") {
        setInputValue(newInputValue);
      }
    }, []);

    // Combine options: if loadOptions is used, use asyncOptions; otherwise use propOptions
    const activeOptions = useMemo(() => {
      if (loadOptions) {
        return asyncOptions;
      }
      return propOptions || [];
    }, [loadOptions, asyncOptions, propOptions]);

    // Resolve current selected option object
    const selectedOption = useMemo(() => {
      if (value === null || value === undefined || value === "") {
        return null;
      }

      // If value is already an option object with a 'value' property
      if (typeof value === "object" && value !== null && "value" in value) {
        return value;
      }

      // If value is a primitive (ID or string), match against activeOptions
      const found = activeOptions.find(
        (opt) => String(opt.value) === String(value)
      );

      if (found) return found;

      // If value is not found in activeOptions, render a temporary placeholder option
      return { value, label: String(value) };
    }, [value, activeOptions]);

    const handleChange = useCallback(
      (selected, actionMeta) => {
        if (onChange) {
          onChange(selected, actionMeta);
        }
        if (onValueChange) {
          onValueChange(selected ? selected.value : null, selected);
        }
      },
      [onChange, onValueChange]
    );

    const isCurrentlyLoading =
      loading || propIsLoading || asyncLoading;

    // When searching via backend, don't let client-side react-select filter out the backend results
    const resolvedFilterOption = useMemo(() => {
      if (filterOption !== undefined) {
        return filterOption;
      }
      if (hasBackendSearch) {
        return () => true;
      }
      return undefined;
    }, [filterOption, hasBackendSearch]);

    return (
      <Select
        ref={ref}
        className={cn("react-select", className)}
        classNamePrefix={classNamePrefix}
        options={activeOptions}
        value={selectedOption}
        onChange={handleChange}
        onInputChange={handleInputChange}
        isLoading={isCurrentlyLoading}
        isClearable={isClearable}
        isSearchable={isSearchable}
        placeholder={placeholder}
        filterOption={resolvedFilterOption}
        noOptionsMessage={
          noOptionsMessage || (() => "لا توجد نتائج / No options")
        }
        loadingMessage={loadingMessage || (() => "جاري التحميل... / Loading...")}
        {...restProps}
      />
    );
  }
);

DebouncedSelect.displayName = "DebouncedSelect";

export default DebouncedSelect;
export { DebouncedSelect };
