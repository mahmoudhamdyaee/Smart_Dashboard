"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Pagination from "@mui/material/Pagination";
import { Box } from "@mui/material";

const PaginationSection = ({ superTeacherHook }) => {
  const { pagination, page, setPage } = superTeacherHook;
  const router = useRouter();
  const totalPages = pagination?.last_page || 1;

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  return (
    totalPages > 1 && (
      <Box dir="ltr" className="flex justify-center mt-6 p-3  rounded-md">
        <Pagination
          count={totalPages}
          page={page}
          onChange={handlePageChange}
          variant="outlined"
          shape="rounded"
          sx={{
            "& .MuiPaginationItem-page.Mui-selected": {
              backgroundColor: "#2563eb",
              color: "#fff",
            },
            "& .MuiPaginationItem-page": {
              backgroundColor: "#e0e7ff",
              color: "#2563eb",
            },
          }}
        />
      </Box>
    )
  );
};

export default PaginationSection;
