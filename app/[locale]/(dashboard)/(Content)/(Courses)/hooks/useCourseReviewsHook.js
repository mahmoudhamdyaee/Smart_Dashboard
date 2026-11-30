"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useCourseReviewsHook = () => {
  const [reviews, setReviews] = useState([]);
  const [teachersOptions, setTeachersOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

  const getHeaders = (extra = {}) => ({
    "Accept-Language": locale,
    Accept: "application/json",
    authorization: `Bearer ${token}`,
    ...extra,
  });

  // Fetch course teachers for filter & modal select
  async function getCourseTeachers(courseId) {
    if (!courseId) return;
    try {
      const res = await fetch(`${baseUrl}/api/admin/courses/${courseId}`, {
        next: { revalidate: 0 },
        headers: getHeaders(),
      });
      if (!res.ok) return;
      const response = await res.json();
      const teachers = response?.data?.teachers || [];
      setTeachersOptions(
        teachers.map((teacher) => ({
          value: teacher.id,
          label: teacher.name || `#${teacher.id}`,
        }))
      );
    } catch (error) {
      console.error("Error fetching course teachers:", error);
    }
  }

  // Fetch course HTML reviews (optionally filtered by teacher_id)
  async function getReviews(courseId, teacherId = "") {
    if (!courseId) return;
    setLoading(true);
    try {
      const query = teacherId ? `?teacher_id=${encodeURIComponent(teacherId)}` : "";
      const res = await fetch(
        `${baseUrl}/api/admin/courses/${courseId}/reviews${query}`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch course reviews");
      }

      const response = await res.json();
      setReviews(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching course reviews:", error);
      toast.error(error.message || "Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  }

  // Create new HTML review
  async function storeReview(courseId, values) {
    const formData = new FormData();
    formData.append("title", values.title ?? "");
    if (values.teacher_id) {
      formData.append("teacher_id", String(values.teacher_id));
    }
    formData.append("is_free", values.is_free ? "1" : "0");
    if (values.file) {
      formData.append("file", values.file);
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/courses/${courseId}/reviews`, {
        method: "POST",
        headers: getHeaders(),
        body: formData,
      });

      const response = await res.json();
      if (!res.ok) {
        const firstError = response?.errors
          ? Object.values(response.errors).flat()[0]
          : null;
        const errorMsg =
          firstError || response?.message || "Failed to create review";
        toast.error(errorMsg);
        return false;
      }

      if (response?.data) {
        setReviews((prev) => [response.data, ...prev]);
      }
      toast.success(t("Courses.reviews.toast.store"));
      return true;
    } catch (error) {
      console.error("Error creating review:", error);
      toast.error(error.message || "Failed to create review");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  // Update existing HTML review (using POST + _method=PUT for multipart support)
  async function updateReview(courseId, reviewId, values) {
    const formData = new FormData();
    formData.append("_method", "PUT");

    if (values.title !== undefined) {
      formData.append("title", values.title);
    }
    if (values.teacher_id !== undefined) {
      formData.append("teacher_id", values.teacher_id ? String(values.teacher_id) : "");
    }
    if (values.is_free !== undefined) {
      formData.append("is_free", values.is_free ? "1" : "0");
    }
    if (values.file) {
      formData.append("file", values.file);
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `${baseUrl}/api/admin/courses/${courseId}/reviews/${reviewId}?_method=PUT`,
        {
          method: "POST",
          headers: getHeaders(),
          body: formData,
        }
      );

      const response = await res.json();
      if (!res.ok) {
        const firstError = response?.errors
          ? Object.values(response.errors).flat()[0]
          : null;
        const errorMsg =
          firstError || response?.message || "Failed to update review";
        toast.error(errorMsg);
        return false;
      }

      if (response?.data) {
        setReviews((prev) =>
          prev.map((item) => (item.id === reviewId ? response.data : item))
        );
      }
      toast.success(t("Courses.reviews.toast.update"));
      return true;
    } catch (error) {
      console.error("Error updating review:", error);
      toast.error(error.message || "Failed to update review");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  // Delete HTML review
  async function deleteReview(courseId, reviewId) {
    setDeletingId(reviewId);
    try {
      const res = await fetch(
        `${baseUrl}/api/admin/courses/${courseId}/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const response = await res.json();
      if (!res.ok) {
        const errorMsg = response?.message || "Failed to delete review";
        toast.error(errorMsg);
        return false;
      }

      setReviews((prev) => prev.filter((item) => item.id !== reviewId));
      toast.success(t("Courses.reviews.toast.delete"));
      return true;
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error(error.message || "Failed to delete review");
      return false;
    } finally {
      setDeletingId(null);
    }
  }

  return {
    reviews,
    teachersOptions,
    loading,
    submitting,
    deletingId,
    getCourseTeachers,
    getReviews,
    storeReview,
    updateReview,
    deleteReview,
  };
};
