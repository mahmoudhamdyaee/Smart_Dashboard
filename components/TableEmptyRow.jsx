"use client";
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

/**
 * Shared empty-state table row that centers "no data" content across all columns in both LTR and RTL.
 */
export default function TableEmptyRow({
  colSpan,
  text,
  children,
  className,
}) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className={cn(
          "text-center last:text-center rtl:last:text-center py-12 text-muted-foreground",
          className
        )}
      >
        {children ?? text}
      </TableCell>
    </TableRow>
  );
}
