"use client";
import Pagination from "@mui/material/Pagination";
import { Box } from "@mui/material";

const PaginationSection = ({ teacherStatsHook }) => {
  const { pagination, page, setPage, getData, locale } = teacherStatsHook;
  const totalPages = pagination?.last_page || 1;

  const handlePageChange = (event, value) => {
    setPage(value);
    getData(locale, value);
  };

  return (
    totalPages > 1 && (
      <Box dir="ltr" className="flex justify-center mt-6 p-3 rounded-md">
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
