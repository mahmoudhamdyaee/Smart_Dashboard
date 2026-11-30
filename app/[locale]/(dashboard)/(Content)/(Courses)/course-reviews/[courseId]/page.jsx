import React from "react";
import CourseReviewsClient from "./CourseReviewsClient";

export default function CourseReviewsPage({ params }) {
  return <CourseReviewsClient locale={params.locale} />;
}
