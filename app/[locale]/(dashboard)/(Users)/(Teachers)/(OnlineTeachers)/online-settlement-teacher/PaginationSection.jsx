"use client";
import Pagination from "@mui/material/Pagination";
import { Box } from "@mui/material";

const PaginationSection = ({
  totalPages = 1,
  currentPage = 1,
  onPageChange,
}) => {
  const handlePageChange = (event, value) => {
    onPageChange(value);
  };

  return (
    totalPages > 1 && (
      <Box dir="ltr" className="flex justify-center mt-6 p-3 rounded-md">
        <Pagination
          count={totalPages}
          page={currentPage}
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
