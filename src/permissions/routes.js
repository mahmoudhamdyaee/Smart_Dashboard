import { permissions as p } from "./permissions.js";

export const ROUTE_PERMISSIONS = {
  // Students & Subscriptions
  "/show-all-users": p.students.view,
  "/show-all-users/[type]": p.students.view,
  "/students-whatsapp": p.students.whatsapp,
  "/show-students": p.students.view,
  "/show-online-students": p.students.view,
  "/store-student": p.students.create,
  "/edit-student/[id]": p.students.update,
  "/subscribe-student/[id]": p.students.subscribe,

  // Teachers - Recorded
  "/show-super-teachers": p.teachersRecorded.view,
  "/show-super-teachers/[teacherId]": p.teachersRecorded.view,
  "/store-super-teacher": p.teachersRecorded.create,
  "/edit-super-teacher/[id]": p.teachersRecorded.update,

  // Teachers - Online
  "/show-online-teachers": p.teachersOnline.view,
  "/teachers": p.teachersOnline.view,
  "/all-online-teacher-availabilities": p.teachersOnline.view,
  "/store-online-teacher": p.teachersOnline.create,
  "/edit-online-teacher/[id]": p.teachersOnline.update,

  // Teachers - Book
  "/show-book-teachers": p.teachersBook.view,
  "/store-book-teacher": p.teachersBook.create,
  "/edit-book-teacher/[id]": p.teachersBook.update,

  // Teachers - Hero
  "/show-teachers": p.teachersHero.view,
  "/store-teacher": p.teachersHero.create,
  "/edit-teacher/[id]": p.teachersHero.update,

  // Teacher Settlements & Finance
  "/online-settlements": p.teachersSettlement.view,
  "/online-settlements/[id]": p.teachersSettlement.view,
  "/archived-settlements": p.teachersSettlement.view,
  "/archived-settlements/[id]": p.teachersSettlement.view,
  "/online-settlement-teacher": p.teachersSettlement.settleSystem,
  "/profit-archive": p.teachersSettlement.viewProfitArchive,
  "/teacher-archive": [
    p.teachersSettlement.viewProfitArchive,
    p.teachersSettlement.view,
  ],
  "/show-teacher-statistics": p.teachersStat.view,

  // Platform Packages (Standard Bundles)
  "/show-courses-packages": p.packagesCourse.view,
  "/show-books-packages": p.packagesBook.view,
  "/show-packages": p.packagesDiamond.view,
  "/show-daheh-packages": p.packagesDaheh.view,
  "/edit-daheh-package/[id]": p.packagesDaheh.update,
  "/show-vip-packages": p.packagesVip.view,
  "/edit-vip-package/[id]": p.packagesVip.update,
  "/show-online": p.packagesOnlineBundle.view,
  "/edit-online/[id]": p.packagesOnlineBundle.update,
  "/store-package": [
    p.packagesCourse.create,
    p.packagesBook.create,
    p.packagesDiamond.create,
    p.packagesDaheh.create,
    p.packagesVip.create,
    p.packagesOnlineBundle.create,
  ],
  "/edit-package/[id]": [
    p.packagesCourse.update,
    p.packagesBook.update,
    p.packagesDiamond.update,
    p.packagesDaheh.update,
    p.packagesVip.update,
    p.packagesOnlineBundle.update,
  ],
  "/show-packages-reservations": p.packagesReservation.view,

  // Interactive Online Packages
  "/show-online-packages": p.onlinePackages.view,
  "/store-online-package": p.onlinePackages.create,
  "/edit-online-package/[id]": p.onlinePackages.update,
  "/show-online-packages-bookings": p.onlinePackageBookings.view,
  "/show-online-packages-bookings/[id]": p.onlinePackageBookings.view,
  "/show-online-packages-bookings/[id]/edit-schedule/[itemId]": p.onlinePackageBookings.updateItem,

  // Courses & Stages
  "/recorded-courses-analytics": p.analytics.recordedView,
  "/show-grades": p.courses.view,
  "/show-courses/[id]": p.courses.view,
  "/course-reviews/[courseId]": p.courses.view,
  "/store-course": p.courses.create,
  "/edit-course/[courseId]": p.courses.update,

  // Online Interactive Courses
  "/online-courses-analytics": p.analytics.onlineView,
  "/show-online-grades": p.onlineCourses.view,
  "/show-online-courses/[id]": p.onlineCourses.view,
  "/store-online-course": p.onlineCourses.create,
  "/edit-online-course/[courseId]": p.onlineCourses.update,

  // Home Tutoring Bookings (Private Classes)
  "/show-private-classes-bookings": p.privateCourses.view,
  "/show-approved-private-classes-bookings": p.privateCourses.view,
  "/store-private-class-booking": p.privateCourses.create,

  // Home Tutoring Teachers
  "/show-home-teachers": p.homeTeachers.view,
  "/store-home-teacher": p.homeTeachers.create,
  "/edit-home-teacher/[id]": p.homeTeachers.update,

  // Home Tutoring Subjects & Pricing
  "/show-private-classes": p.privateSubjects.view,
  "/store-private-class": p.privateSubjects.create,
  "/edit-private-class/[id]": p.privateSubjects.update,

  // Books
  "/show-grades-books": p.books.view,
  "/show-books/[id]": p.books.view,
  "/store-book": p.books.create,
  "/edit-book/[id]": p.books.update,

  // Exams & Question Banks & Solutions
  "/show-exams": p.exams.view,
  "/store-exam": p.exams.create,
  "/edit-exam/[id]": p.exams.update,
  "/show-exambanks": p.examBanks.view,
  "/store-exambanks": p.examBanks.create,
  "/edit-exambank/[id]": p.examBanks.update,
  "/show-previous-exams": p.previousExams.view,
  "/store-previous-exams": p.previousExams.create,
  "/edit-previous-exam/[id]": p.previousExams.update,
  "/show-book-solutions": p.bookSolutions.view,
  "/store-book-solutions": p.bookSolutions.create,
  "/edit-book-solution/[id]": p.bookSolutions.update,

  // Live Sessions & Meetings & Recordings
  "/live-sessions": p.liveSessions.view,
  "/show-online-reservations": p.bookings.view,
  "/show-admin-meetings": p.meetings.view,
  "/store-admin-meeting": p.meetings.create,
  "/edit-admin-meeting/[id]": p.meetings.update,
  "/show-all-recordings": p.recordings.view,
  "/show-admin-meetings/[id]/recordings": p.recordings.view,
  "/show-online-packages-bookings/[id]/recordings/[itemId]": p.recordings.view,
  "/show-online-reservations/[id]/recordings": p.recordings.view,

  // Delivery & Orders
  "/show-agents": p.mandubs.view,
  "/show-agents-storage-table": p.mandubs.view,
  "/show-storage/[id]": p.mandubs.view,
  "/store-agent": p.mandubs.create,
  "/edit-agent/[id]": p.mandubs.update,
  "/show-completed-orders": p.orderBooks.view,
  "/show-branches": p.branches.view,
  "/store-branche": p.branches.create,
  "/edit-branche/[id]": p.branches.update,
  "/show-current-orders": p.orderBooks.view,
  "/show-new-orders": p.orderBooks.view,
  "/show-collected-orders": p.orderBooks.view,
  "/show-total-copies": p.orderBooks.view,
  "/show-cities": p.cities.view,
  "/store-city": p.cities.create,
  "/edit-city/[id]": p.cities.update,

  // Communication & Moderation
  "/notifications": null,
  "/send-notifications": p.notifications.view,
  "/late-replies": null,
  "/contact-us": p.contactUs.view,
  "/show-reviews": p.reviews.view,

  // SEO & Platform Settings
  "/seo-home": p.seo.view,
  "/seo-about": p.seo.view,
  "/seo-contact": p.seo.view,
  "/seo-teacher": p.seo.view,
  "/seo-material": p.seo.view,
  "/seo-package": p.seo.view,
  "/seo-banks": p.seo.view,
  "/seo-note": p.seo.view,
  "/settings": p.settings.view,

  // Admins & Roles Governance
  "/show-admins": p.admins.view,
  "/store-admin": p.admins.create,
  "/edit-admin/[id]": p.admins.update,
  "/show-roles": p.roles.view,
  "/store-role": p.roles.create,
  "/edit-role/[id]": p.roles.update,
};

/**
 * Strips locale prefix (/ar, /en) and trailing slashes.
 */
export function normalizePathname(pathname) {
  if (!pathname) return "/";
  let clean = pathname.replace(/^\/(?:ar|en)(?=\/|$)/, "");
  if (!clean || clean === "") clean = "/";
  if (clean.length > 1 && clean.endsWith("/")) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

/**
 * Resolves a runtime pathname to its matching pattern in ROUTE_PERMISSIONS.
 * Example: "/edit-student/42" -> matches "/edit-student/[id]"
 */
export function getRequiredRoutePermission(pathname) {
  const clean = normalizePathname(pathname);

  // Exact match first
  if (ROUTE_PERMISSIONS[clean] !== undefined) {
    return ROUTE_PERMISSIONS[clean];
  }

  // Parameterized match
  const cleanParts = clean.split("/").filter(Boolean);

  for (const [pattern, permission] of Object.entries(ROUTE_PERMISSIONS)) {
    const patternParts = pattern.split("/").filter(Boolean);
    if (patternParts.length !== cleanParts.length) continue;

    let match = true;
    for (let i = 0; i < patternParts.length; i++) {
      const pPart = patternParts[i];
      const cPart = cleanParts[i];
      if (pPart.startsWith("[") && pPart.endsWith("]")) {
        continue;
      }
      if (pPart !== cPart) {
        match = false;
        break;
      }
    }

    if (match) {
      return permission;
    }
  }

  return null;
}

export default ROUTE_PERMISSIONS;
