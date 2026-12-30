import {
  Application,
  Chart,
  Components,
  DashBoard,
  Stacks2,
  Map,
  Grid,
  Files,
  Graph,
  ClipBoard,
  Cart,
  Envelope,
  Messages,
  Monitor,
  ListFill,
  Calendar,
  Flag,
  Book,
  Note,
  ClipBoard2,
  Note2,
  Note3,
  BarLeft,
  BarTop,
  ChartBar,
  PretentionChartLine,
  PretentionChartLine2,
  Google,
  Pointer,
  Map2,
  MenuBar,
  Icons,
  ChartArea,
  Building,
  Building2,
  Sheild,
  Error,
  Diamond,
  Heroicon,
  LucideIcon,
  CustomIcon,
  Mail,
  Device,
  User,
  UserPlus,
  UserSign,
  Authentication,
  List,
  Web,
  Bell,
} from "@/components/svg";
import { permissions } from "@/src/permissions/permissions";

export const menusConfig = {
  mainNav: [
    {
      title: "Dashboard",
      icon: DashBoard,
      href: "/",
    },
  ],
  sidebarNav: {
    modern: [
      {
        title: "Dashboard",
        icon: DashBoard,
        child: [
          {
            title: "Dashboard",
            href: "/",
            icon: DashBoard,
          },
          {
            title: "TeacherArchive",
            href: "/teacher-archive",
            icon: ChartArea,
            permission: permissions.teachersSettlement.viewProfitArchive,
          },
        ],
      },
      {
        title: "Students",
        href: "/show-all-users",
        icon: User,
        permission: permissions.students.view,
      },
      {
        title: "StudentsWhatsapp",
        href: "/students-whatsapp",
        icon: Messages,
        permission: permissions.students.whatsapp,
      },
      {
        title: "Content",
        icon: Note,
        child: [
          {
            title: "RecordedAnalytics",
            href: "/recorded-courses-analytics",
            icon: ChartArea,
            permission: permissions.analytics.recordedView,
          },
          {
            title: "StudentsCourse",
            href: "/show-all-users/recorded",
            icon: User,
            permission: permissions.students.view,
          },
          {
            title: "SuperTeachers",
            icon: BarTop,
            nested: [
              {
                title: "ShowSuperTeachers",
                href: "/show-super-teachers",
                permission: permissions.teachersRecorded.view,
              },
              {
                title: "AddSuperTeacher",
                href: "/store-super-teacher",
                permission: permissions.teachersRecorded.create,
              },
              {
                title: "ProfitArchive",
                href: "/profit-archive",
                permission: permissions.teachersSettlement.viewProfitArchive,
              },
              {
                title: "PaymentChangeRequests",
                href: "/recorded-payment-change-requests",
                permission: permissions.teachersRecorded.view,
              },
            ],
          },
          {
            title: "Students",
            icon: BarTop,
            nested: [
              {
                title: "AddStudent",
                href: "/store-student",
                permission: permissions.students.create,
              },
            ],
          },
          {
            title: "goldenPackages",
            icon: Book,
            nested: [
              {
                title: "ShowCoursesPackages",
                href: "/show-courses-packages",
                permission: permissions.packagesCourse.view,
              },
            ],
          },
          {
            title: "Packages",
            icon: Diamond,
            nested: [
              {
                title: "ShowPackages",
                href: "/show-packages",
                permission: permissions.packagesDiamond.view,
              },
            ],
          },
          {
            title: "OnlinePackages",
            icon: Diamond,
            nested: [
              {
                title: "ShowOnlinePackages",
                href: "/show-online",
                permission: permissions.packagesOnlineBundle.view,
              },
            ],
          },
          {
            title: "DahehPackages",
            icon: Diamond,
            nested: [
              {
                title: "ShowDahehPackages",
                href: "/show-daheh-packages",
                permission: permissions.packagesDaheh.view,
              },
            ],
          },
          {
            title: "VipPackages",
            icon: Diamond,
            nested: [
              {
                title: "ShowVipPackages",
                href: "/show-vip-packages",
                permission: permissions.packagesVip.view,
              },
            ],
          },
          {
            title: "PackagesReservations",
            icon: Diamond,
            nested: [
              {
                title: "ShowPackagesReservations",
                href: "/show-packages-reservations",
                permission: permissions.packagesReservation.view,
              },
            ],
          },
          {
            title: "grades",
            icon: Book,
            nested: [
              {
                title: "grades",
                href: "/show-grades",
                permission: permissions.courses.view,
              },
            ],
          },
          {
            title: "Exams",
            icon: Book,
            nested: [
              {
                title: "ShowExams",
                href: "/show-exams",
                permission: permissions.exams.view,
              },
              {
                title: "AddExam",
                href: "/store-exam",
                permission: permissions.exams.create,
              },
            ],
          },
          {
            title: "ExamBanks",
            icon: Book,
            nested: [
              {
                title: "ShowExamBanks",
                href: "/show-exambanks",
                permission: permissions.examBanks.view,
              },
              {
                title: "AddExamBank",
                href: "/store-exambanks",
                permission: permissions.examBanks.create,
              },
            ],
          },
          {
            title: "PreviousExams",
            icon: Book,
            nested: [
              {
                title: "PreviousExams",
                href: "/show-previous-exams",
                permission: permissions.previousExams.view,
              },
              {
                title: "AddPreviousExam",
                href: "/store-previous-exams",
                permission: permissions.previousExams.create,
              },
            ],
          },
          {
            title: "BookSolutions",
            icon: Book,
            nested: [
              {
                title: "BookSolutions",
                href: "/show-book-solutions",
                permission: permissions.bookSolutions.view,
              },
              {
                title: "AddBookSolution",
                href: "/store-book-solutions",
                permission: permissions.bookSolutions.create,
              },
            ],
          },
        ],
      },
      {
        title: "OnlineCourses",
        icon: Note,
        child: [
          {
            title: "OnlineAnalytics",
            href: "/online-courses-analytics",
            icon: ChartArea,
            permission: permissions.analytics.onlineView,
          },
          {
            title: "OnlineTeacherSettlement",
            href: "/online-settlement-teacher",
            icon: BarTop,
            permission: permissions.teachersSettlement.settleSystem,
          },
          {
            title: "StudentsPackage",
            href: "/show-all-users/online",
            icon: User,
            permission: permissions.students.view,
          },
          {
            title: "OnlineSubjects",
            icon: BarTop,
            nested: [
              {
                title: "ShowOnlineSubjects",
                href: "/show-online-grades",
                permission: permissions.onlineCourses.view,
              },
            ],
          },
          {
            title: "OnlineTeachers",
            icon: BarTop,
            nested: [
              {
                title: "ShowTeachers",
                href: "/show-online-teachers",
                permission: permissions.teachersOnline.view,
              },
              {
                title: "TeacherAvailabilities",
                href: "/all-online-teacher-availabilities",
                permission: permissions.teachersOnline.view,
              },
              {
                title: "AddTeacher",
                href: "/store-online-teacher",
                permission: permissions.teachersOnline.create,
              },
              {
                title: "settlements",
                href: "/online-settlements",
                permission: permissions.teachersSettlement.view,
              },
              {
                title: "archived_settlements",
                href: "/archived-settlements",
                permission: permissions.teachersSettlement.view,
              },
              {
                title: "PaymentChangeRequests",
                href: "/payment-change-requests",
                permission: permissions.teachersOnline.view,
              },
            ],
          },
          {
            title: "ShowOnlineReservations",
            href: "/show-online-reservations",
            icon: BarTop,
            permission: permissions.bookings.view,
          },
          {
            title: "OnlinePackages",
            icon: BarTop,
            nested: [
              {
                title: "ShowOnlinePackages",
                href: "/show-online-packages",
                permission: permissions.onlinePackages.view,
              },
              {
                title: "AddOnlinePackage",
                href: "/store-online-package",
                permission: permissions.onlinePackages.create,
              },
              {
                title: "ShowOnlinePackagesBookings",
                href: "/show-online-packages-bookings",
                permission: permissions.onlinePackageBookings.view,
              },
            ],
          },
          {
            title: "AdminMeetings",
            href: "/show-admin-meetings",
            icon: BarTop,
            permission: permissions.meetings.view,
          },
          {
            title: "AllRecordings",
            href: "/show-all-recordings",
            icon: BarTop,
            permission: permissions.recordings.view,
          },
          {
            title: "TeacherStatistics",
            href: "/show-teacher-statistics",
            icon: ChartBar,
            permission: permissions.teachersStat.view,
          },
        ],
      },
      {
        title: "ClassroomCourses",
        icon: BarTop,
        child: [
          {
            title: "StudentsBooking",
            href: "/show-all-users/branch",
            icon: User,
            permission: permissions.students.view,
          },
          {
            title: "ShowBranches",
            href: "/show-branches",
            icon: BarTop,
            permission: permissions.branches.view,
          },
          {
            title: "AddBranches",
            href: "/store-branche",
            icon: BarTop,
            permission: permissions.branches.create,
          },
        ],
      },
      {
        title: "PrivateClasses",
        icon: BarTop,
        child: [
          {
            title: "StudentsHome",
            icon: BarTop,
            nested: [
              {
                title: "StudentsHome",
                href: "/show-private-classes-bookings",
                permission: permissions.privateCourses.view,
              },
              {
                title: "AddStudentHome",
                href: "/store-private-class-booking",
                permission: permissions.privateCourses.create,
              },
            ],
          },
          // {
          //   title: "StudentsHome",
          //   href: "/show-all-users/home",
          //   icon: User,
          //   permission: permissions.students.view,
          // },
          {
            title: "HomeTeachers",
            icon: User,
            nested: [
              {
                title: "HomeTeachers",
                href: "/show-home-teachers",
                icon: User,
                permission: permissions.homeTeachers.view,
              },
              {
                title: "AddHomeTeacher",
                href: "/store-home-teacher",
                icon: UserPlus,
                permission: permissions.homeTeachers.create,
              },
            ],
          },
          {
            title: "ShowPrivateClasses",
            icon: BarTop,
            nested: [
              {
                title: "ShowPrivateClasses",
                href: "/show-private-classes",
                icon: BarTop,
                permission: permissions.privateSubjects.view,
              },
              {
                title: "AddPrivateClass",
                href: "/store-private-class",
                icon: BarTop,
                permission: permissions.privateSubjects.create,
              },
            ],
          },

          // {
          //   title: "ShowPrivateClassesBookings",
          //   href: "/show-private-classes-bookings",
          //   icon: BarTop,
          //   permission: permissions.privateCourses.view,
          // },
        ],
      },
      {
        title: "Agents",
        icon: UserPlus,
        child: [
          {
            title: "Cities",
            icon: BarTop,
            nested: [
              {
                title: "ShowCities",
                href: "/show-cities",
                permission: permissions.cities.view,
              },
              {
                title: "AddCity",
                href: "/store-city",
                permission: permissions.cities.create,
              },
            ],
          },
          {
            title: "Agents",
            icon: BarTop,
            nested: [
              {
                title: "ShowAgents",
                href: "/show-agents",
                permission: permissions.mandubs.view,
              },
              {
                title: "AddAgent",
                href: "/store-agent",
                permission: permissions.mandubs.create,
              },
            ],
          },
        ],
      },
      {
        title: "Books",
        icon: Cart,
        child: [
          {
            title: "Books",
            icon: Book,
            nested: [
              {
                title: "Books",
                href: "/show-grades-books",
                permission: permissions.books.view,
              },
              {
                title: "ShowBooksPackages",
                href: "/show-books-packages",
                permission: permissions.packagesBook.view,
              },
            ],
          },
          {
            title: "BookTeachers",
            icon: BarTop,
            nested: [
              {
                title: "ShowBookTeachers",
                href: "/show-book-teachers",
                permission: permissions.teachersBook.view,
              },
              {
                title: "AddBookTeacher",
                href: "/store-book-teacher",
                permission: permissions.teachersBook.create,
              },
            ],
          },
          {
            title: "NewOrders",
            href: "/show-new-orders",
            icon: BarTop,
            permission: permissions.orderBooks.view,
          },
          {
            title: "CurrnetOrders",
            href: "/show-current-orders",
            icon: BarTop,
            permission: permissions.orderBooks.view,
          },
          {
            title: "CompletedOrders",
            href: "/show-completed-orders",
            icon: BarTop,
            permission: permissions.orderBooks.view,
          },
          {
            title: "CollectedOrders",
            href: "/show-collected-orders",
            icon: BarTop,
            permission: permissions.orderBooks.view,
          },
          {
            title: "ShowTotalCopies",
            href: "/show-total-copies",
            icon: BarTop,
            permission: permissions.orderBooks.view,
          },
        ],
      },
      {
        title: "Notifications",
        icon: Bell,
        href: "/send-notifications",
        permission: permissions.notifications.view,
      },
      {
        title: "Governance",
        icon: Sheild,
        child: [
          {
            title: "Admins",
            icon: User,
            nested: [
              {
                title: "ShowAdmins",
                href: "/show-admins",
                permission: permissions.admins.view,
              },
              {
                title: "AddAdmin",
                href: "/store-admin",
                permission: permissions.admins.create,
              },
            ],
          },
          {
            title: "Roles",
            icon: Sheild,
            nested: [
              {
                title: "ShowRoles",
                href: "/show-roles",
                permission: permissions.roles.view,
              },
              {
                title: "AddRole",
                href: "/store-role",
                permission: permissions.roles.create,
              },
            ],
          },
        ],
      },
      {
        title: "PlatFormControl",
        icon: MenuBar,
        child: [
          {
            title: "PlatformSettings",
            href: "/settings",
            icon: ClipBoard2,
            permission: permissions.settings.view,
          },
        ],
      },
      {
        title: "SEOManagement",
        icon: Flag,
        hideInSidebar: true,
        child: [
          {
            title: "Home",
            href: "/seo-home",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "Material",
            href: "/seo-material",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "Banks",
            href: "/seo-banks",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "Note",
            href: "/seo-note",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "Package",
            href: "/seo-package",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "Teacher",
            href: "/seo-teacher",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "About",
            href: "/seo-about",
            icon: Pointer,
            permission: permissions.seo.view,
          },
          {
            title: "Contact",
            href: "/seo-contact",
            icon: Pointer,
            permission: permissions.seo.view,
          },
        ],
      },
    ],
    classic: [
      {
        isHeader: true,
        title: "menu",
      },
      {
        title: "Dashboard",
        icon: DashBoard,
        href: "/",
      },
    ],
  },
};
