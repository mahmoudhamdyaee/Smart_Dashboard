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
        title: "Students",
        href: "/show-all-users",
        icon: User,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
      },
      {
        title: "Content",
        icon: Note,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
          {
            id: 9,
            name: "assistant",
          },
        ],
        child: [
          {
            title: "StudentsCourse",
            href: "/show-all-users/recorded",
            icon: User,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
          },
          {
            title: "SuperTeachers",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowSuperTeachers", href: "/show-super-teachers" },
              { title: "AddSuperTeacher", href: "/store-super-teacher" },
              { title: "ProfitArchive", href: "/profit-archive" },
            ],
          },
          {
            title: "Students",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              // { title: "ShowStudents", href: "/show-students" },
              { title: "AddStudent", href: "/store-student" },
            ],
          },
          {
            title: "goldenPackages",
            icon: Book,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowCoursesPackages", href: "/show-courses-packages" },
              // { title: "AddCoursesPackage", href: "/store-package" },
            ],
          },
          {
            title: "Packages",
            icon: Diamond,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowPackages", href: "/show-packages" },
              // { title: "AddPackage", href: "/store-package" },
            ],
          },
          {
            title: "OnlinePackages",
            icon: Diamond,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowOnlinePackages", href: "/show-online" },
              // { title: "AddDahehPackage", href: "/store-daheh-package" },
            ],
          },
          {
            title: "DahehPackages",
            icon: Diamond,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowDahehPackages", href: "/show-daheh-packages" },
              // { title: "AddDahehPackage", href: "/store-daheh-package" },
            ],
          },
          {
            title: "VipPackages",
            icon: Diamond,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowVipPackages", href: "/show-vip-packages" },
              // { title: "AddVipPackage", href: "/store-vip-package" },
            ],
          },
          {
            title: "PackagesReservations",
            icon: Diamond,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              {
                title: "ShowPackagesReservations",
                href: "/show-packages-reservations",
              },
            ],
          },
          {
            title: "grades",
            icon: Book,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [{ title: "grades", href: "/show-grades" }],
          },
          {
            title: "Exams",
            icon: Book,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 9,
                name: "assistant",
              },
            ],
            nested: [
              { title: "ShowExams", href: "/show-exams" },
              { title: "AddExam", href: "/store-exam" },
            ],
          },

          {
            title: "ExamBanks",
            icon: Book,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 9,
                name: "assistant",
              },
            ],
            nested: [
              { title: "ShowExamBanks", href: "/show-exambanks" },
              { title: "AddExamBank", href: "/store-exambanks" },
            ],
          },

          {
            title: "PreviousExams",
            icon: Book,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 9,
                name: "assistant",
              },
            ],
            nested: [
              { title: "PreviousExams", href: "/show-previous-exams" },
              { title: "AddPreviousExam", href: "/store-previous-exams" },
            ],
          },

          {
            title: "BookSolutions",
            icon: Book,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 9,
                name: "assistant",
              },
            ],
            nested: [
              { title: "BookSolutions", href: "/show-book-solutions" },
              { title: "AddBookSolution", href: "/store-book-solutions" },
            ],
          },
        ],
      },

      {
        title: "OnlineCourses",
        icon: Note,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
          {
            id: 10,
            name: "online_teacher",
          },
        ],
        child: [
          {
            title: "StudentsPackage",
            href: "/show-all-users/online",
            icon: User,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
          },
          {
            title: "OnlineSubjects",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowOnlineSubjects", href: "/show-online-grades" },
            ],
          },
          {
            title: "OnlineTeachers",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
            nested: [
              { title: "ShowTeachers", href: "/show-online-teachers" },
              { title: "AddTeacher", href: "/store-online-teacher" },
              { title: "settlements", href: "/online-settlements" },
              { title: "archived_settlements", href: "/archived-settlements" },
            ],
          },
          {
            title: "OnlineTeacherSettlement",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
            nested: [
              {
                title: "OnlineTeacherSettlement",
                href: "/online-settlement-teacher",
              },
            ],
          },
          // PRIVATE TEACHERS
          {
            title: "ShowOnlineReservations",
            href: "/show-online-reservations",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
          },
          {
            title: "OnlinePackages",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
            nested: [
              { title: "ShowOnlinePackages", href: "/show-online-packages" },
              { title: "AddOnlinePackage", href: "/store-online-package" },
              {
                title: "ShowOnlinePackagesBookings",
                href: "/show-online-packages-bookings",
              },
             
            ],
          },
           {
            title: "AdminMeetings",
            href: "/show-admin-meetings",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
          },
          {
            title: "AllRecordings",
            href: "/show-all-recordings",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
          },
          {
            title: "TeacherStatistics",
            href: "/show-teacher-statistics",
            icon: ChartBar,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
              {
                id: 10,
                name: "online_teacher",
              },
            ],
          },

          // {
          //   title: 'PrivateTeachers',
          //   icon: BarTop,
          //   // permissions: [
          //   //   {
          //   //     id: 10,
          //   //     name: "home",
          //   //     display_name_ar: "الرئيسية",
          //   //     display_name_en: "Home",
          //   //   },
          //   // ],
          //   nested: [
          //     { title: 'ShowPrivateTeachers', href: '/show-private-teachers' },
          //     { title: 'AddPrivateTeacher', href: '/store-private-teacher' },
          //   ],
          // },
        ],
      },

      {
        title: "ClassroomCourses",
        icon: BarTop,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
        child: [
          {
            title: "StudentsBooking",
            href: "/show-all-users/branch",
            icon: User,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
          },
          {
            title: "ShowBranches",
            href: "/show-branches",
            icon: BarTop,
          },
          {
            title: "AddBranches",
            href: "/store-branche",
            icon: BarTop,
          },
        ],
      },

      {
        title: "PrivateClasses",
        icon: BarTop,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
        child: [
          {
            title: "StudentsHome",
            href: "/show-all-users/home",
            icon: User,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
          },
          {
            title: "ShowPrivateClasses",
            href: "/show-private-classes",
            icon: BarTop,
          },
          {
            title: "ShowPrivateClassesBookings",
            href: "/show-private-classes-bookings",
            icon: BarTop,
          },
          {
            title: "ShowApprovedPrivateClassesBookings",
            href: "/show-approved-private-classes-bookings",
            icon: BarTop,
          },
          {
            title: "AddPrivateClass",
            href: "/store-private-class",
            icon: BarTop,
          },
        ],
      },

      {
        title: "Agents",
        icon: UserPlus,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
        child: [
          {
            title: "Cities",
            icon: BarTop,
            nested: [
              { title: "ShowCities", href: "/show-cities" },
              { title: "AddCity", href: "/store-city" },
            ],
          },
          {
            title: "Agents",
            icon: BarTop,
            nested: [
              { title: "ShowAgents", href: "/show-agents" },
              { title: "AddAgent", href: "/store-agent" },
            ],
          },
        ],
      },

      {
        //This is orders for agents
        title: "Books",
        icon: Cart,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
        child: [
          {
            title: "Books",
            icon: Book,

            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "Books", href: "show-grades-books" },
              { title: "ShowBooksPackages", href: "/show-books-packages" },
            ],
          },
          {
            title: "BookTeachers",
            icon: BarTop,
            permissions: [
              {
                id: 8,
                name: "super_admin",
              },
            ],
            nested: [
              { title: "ShowBookTeachers", href: "/show-book-teachers" },
              { title: "AddBookTeacher", href: "/store-book-teacher" },
            ],
          },
          {
            title: "NewOrders",
            href: "/show-new-orders",
            icon: BarTop,
          },
          {
            title: "CurrnetOrders",
            href: "/show-current-orders",
            icon: BarTop,
          },
          {
            title: "CompletedOrders",
            href: "/show-completed-orders",
            icon: BarTop,
          },
          {
            title: "CollectedOrders",
            href: "/show-collected-orders",
            icon: BarTop,
          },
          {
            title: "ShowTotalCopies",
            href: "/show-total-copies",
            icon: BarTop,
          },
        ],
      },
      {
        title: "Notifications",
        icon: Bell,
        href: "/send-notifications",
      },

      {
        title: "PlatFormControl",
        icon: MenuBar,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
        child: [
          {
            title: "PlatformForm",
            href: "/platform-form",
            icon: ClipBoard2,
          },
        ],
      },
      {
        title: "SEOManagement",
        icon: Flag,
        permissions: [
          {
            id: 8,
            name: "super_admin",
          },
        ],
        hideInSidebar: true,
        child: [
          {
            title: "Home",
            href: "/seo-home",
            icon: Pointer,
          },
          {
            title: "Material",
            href: "/seo-material",
            icon: Pointer,
          },
          {
            title: "Banks",
            href: "/seo-banks",
            icon: Pointer,
          },

          {
            title: "Note",
            href: "/seo-note",
            icon: Pointer,
          },
          {
            title: "Package",
            href: "/seo-package",
            icon: Pointer,
          },
          {
            title: "Teacher",
            href: "/seo-teacher",
            icon: Pointer,
          },
          {
            title: "About",
            href: "/seo-about",
            icon: Pointer,
          },
          {
            title: "Contact",
            href: "/seo-contact",
            icon: Pointer,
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
