"use client";

import React, { useState, useMemo } from "react";
import permissionsData from "@/src/permissions/permissions.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import { useCan } from "@/components/auth/Can";
import { useTranslations } from "next-intl";

export default function PermissionsSectionPicker({
  selectedPermissions = [],
  onChange,
  disabled = false,
}) {
  const { can } = useCan();
  const t = useTranslations("Permissions");
  const tLocale = useTranslations();
  const isAr = tLocale("locale") === "ar";

  // Map of groups from permissions.json
  const groupsList = useMemo(() => {
    return Object.entries(permissionsData).map(([groupName, items]) => ({
      groupName,
      items,
    }));
  }, []);

  // Total permissions count
  const allPermissions = useMemo(() => {
    return groupsList.flatMap((g) => g.items);
  }, [groupsList]);

  const totalPermissionsCount = allPermissions.length;
  const selectedSet = useMemo(
    () => new Set(selectedPermissions),
    [selectedPermissions],
  );
  const currentSelectedCount = selectedPermissions.length;

  const [expandedGroups, setExpandedGroups] = useState(() => {
    const init = {};
    groupsList.slice(0, 3).forEach((g) => {
      init[g.groupName] = true;
    });
    return init;
  });

  const canGrantPermission = (permId) => {
    return can(permId);
  };

  const handleToggle = (permId) => {
    if (disabled || !canGrantPermission(permId)) return;
    const next = new Set(selectedSet);
    if (next.has(permId)) {
      next.delete(permId);
    } else {
      next.add(permId);
    }
    onChange(Array.from(next));
  };

  const handleToggleGroup = (groupItems) => {
    if (disabled) return;
    const grantable = groupItems.filter((p) => canGrantPermission(p.id));
    const allSelected = grantable.every((p) => selectedSet.has(p.id));

    const next = new Set(selectedSet);
    if (allSelected) {
      grantable.forEach((p) => next.delete(p.id));
    } else {
      grantable.forEach((p) => next.add(p.id));
    }
    onChange(Array.from(next));
  };

  const handleMasterToggle = () => {
    if (disabled) return;
    const grantable = allPermissions.filter((p) => canGrantPermission(p.id));
    const allSelected = grantable.every((p) => selectedSet.has(p.id));

    if (allSelected) {
      onChange([]);
    } else {
      onChange(grantable.map((p) => p.id));
    }
  };

  const toggleGroupExpand = (groupName) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  const setAllGroups = (expand) => {
    const next = {};
    groupsList.forEach((g) => {
      next[g.groupName] = expand;
    });
    setExpandedGroups(next);
  };

  return (
    <div className="w-full space-y-4">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-muted/40 p-3.5 rounded-xl border border-border">
        {/* Global Controls & Counters */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleMasterToggle}
            className="text-xs h-9"
            disabled={disabled}
          >
            {currentSelectedCount === totalPermissionsCount
              ? t("deselect_all")
              : t("select_all")}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              setAllGroups(!Object.values(expandedGroups).some(Boolean))
            }
            className="text-xs h-9 text-muted-foreground"
          >
            {Object.values(expandedGroups).some(Boolean)
              ? t("collapse_groups")
              : t("expand_groups")}
          </Button>
        </div>
        <Badge
          variant="outline"
          className="px-3 py-1 text-xs font-mono bg-background w-fit"
        >
          {t("selected_count")}{" "}
          <strong className="text-primary font-bold mx-1">
            {currentSelectedCount}
          </strong>{" "}
          / {totalPermissionsCount}
        </Badge>
      </div>

      {/* Groups Accordion List */}
      <div className="space-y-3">
        {groupsList.map((group) => {
          const isExpanded = Boolean(
            expandedGroups[group.groupName],
          );
          const selectedInGroup = group.items.filter((p) =>
            selectedSet.has(p.id),
          ).length;
          const allGroupSelected =
            group.items.length > 0 && selectedInGroup === group.items.length;
          let groupTitle = group.groupName;
          try {
            groupTitle = t(`groups.${group.groupName}`) || group.groupName;
          } catch {
            groupTitle = group.groupName;
          }

          return (
            <Card
              key={group.groupName}
              className={`border transition-all duration-200 shadow-sm ${
                allGroupSelected
                  ? "border-primary/50 bg-primary/[0.015]"
                  : selectedInGroup > 0
                    ? "border-primary/20"
                    : "border-border"
              }`}
            >
              {/* Group Accordion Header */}
              <div className="flex items-center justify-between p-3.5 sm:px-4 bg-muted/20 hover:bg-muted/40 transition-colors rounded-t-xl gap-2 select-none">
                <button
                  type="button"
                  onClick={() => toggleGroupExpand(group.groupName)}
                  className="flex items-center gap-2.5 flex-1 text-start"
                >
                  <Icon
                    icon="heroicons:chevron-down"
                    className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                      isExpanded ? "rotate-0" : "-rotate-90 rtl:rotate-90"
                    }`}
                  />
                  <span className="font-semibold text-sm sm:text-base text-foreground">
                    {groupTitle}
                  </span>
                </button>

                {/* Group Actions & Badge */}
                <div className="flex items-center gap-2">
                  <Badge
                    variant={selectedInGroup > 0 ? "default" : "outline"}
                    className={`text-[11px] font-mono px-2 py-0.5 ${
                      selectedInGroup === group.items.length
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }`}
                  >
                    {selectedInGroup} / {group.items.length}
                  </Badge>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleGroup(group.items);
                    }}
                    disabled={disabled}
                    className="text-xs h-7 px-2.5"
                  >
                    {allGroupSelected ? t("deselect_group") : t("select_group")}
                  </Button>
                </div>
              </div>

              {/* Group Body: Grid of Permissions */}
              {isExpanded && (
                <div className="p-3.5 sm:p-4 border-t border-border/60">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                    {group.items.map((perm) => {
                      const isSelected = selectedSet.has(perm.id);
                      const isGrantable = canGrantPermission(perm.id);
                      const isDisabled = disabled || !isGrantable;
                      const primaryLabel = isAr ? perm.name_ar : perm.name_en;

                      return (
                        <label
                          key={perm.id}
                          className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-start transition-all cursor-pointer select-none ${
                            isSelected
                              ? "bg-primary/10 border-primary text-foreground shadow-xs"
                              : "bg-card border-border hover:border-muted-foreground/30 hover:bg-muted/30 text-card-foreground"
                          } ${
                            isDisabled
                              ? "opacity-40 cursor-not-allowed pointer-events-none"
                              : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={isDisabled}
                            onChange={() => handleToggle(perm.id)}
                            className="mt-0.5 w-4 h-4 rounded text-primary border-border focus:ring-primary shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                              <span className="font-medium text-xs sm:text-sm leading-tight truncate">
                                {primaryLabel}
                              </span>  
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
