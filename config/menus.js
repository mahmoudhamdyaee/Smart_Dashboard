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
} from '@/components/svg';

export const menusConfig = {
  mainNav: [
    {
      title: 'Dashboard',
      icon: DashBoard,
      href: '/',
    },
  ],
  sidebarNav: {
    modern: [
      // {
      //   title: "AccountsManagment",
      //   icon: User,
      //   child: [
      //     {
      //       title: "Roles",
      //       href: "/roles",
      //       // permissions: [
      //       //   {
      //       //     id: 5,
      //       //     name: "role",
      //       //     display_name_ar: "القواعد",
      //       //     display_name_en: "Role",
      //       //   },
      //       // ],
      //       icon: UserSign,
      //       nested: [
      //         {
      //           title: "ShowRoles",
      //           href: "/show-roles",
      //         },
      //         {
      //           title: "CreateRole",
      //           href: "/store-role",
      //         },
      //       ],
      //     },
      //     {
      //       title: "Admins",
      //       href: "/admins",
      //       // permissions: [
      //       //   {
      //       //     id: 2,
      //       //     name: "admin",
      //       //     display_name_ar: "الإدارة",
      //       //     display_name_en: "Admin",
      //       //   },
      //       // ],
      //       icon: UserPlus,
      //       nested: [
      //         {
      //           title: "ShowAdmins",
      //           href: "/show-admins",
      //         },
      //         {
      //           title: "AddAdmin",
      //           href: "/store-admin",
      //         },
      //       ],
      //     },
      //   ],
      // },
      // {
      //   title: "Sections",
      //   icon: Grid,
      //   child: [
      //     {
      //       title: "HomeSections",
      //       icon: BarTop,
      //       // permissions: [
      //       //   {
      //       //     id: 10,
      //       //     name: "home",
      //       //     display_name_ar: "الرئيسية",
      //       //     display_name_en: "Home",
      //       //   },
      //       // ],
      //       nested: [
      //         {
      //           title: "Sliders",
      //           // permissions: [
      //           //   {
      //           //     id: 10,
      //           //     name: "hero",
      //           //     display_name_ar: "هيرو",
      //           //     display_name_en: "Hero",
      //           //   },
      //           // ],
      //           child: [
      //             { title: "ShowSliders", href: "/show-sliders" },
      //             { title: "AddSlider", href: "/store-slider" },
      //           ],
      //         },
      //       ],
      //     },

      //     {
      //       title: "Banner",
      //       href: "/banner",
      //       icon: BarTop,
      //       // permissions: [
      //       //   {
      //       //     id: 8,
      //       //     name: "pages_banner",
      //       //     display_name_ar: "بانر الصفحات",
      //       //     display_name_en: "Pages banner",
      //       //   },
      //       // ],
      //     },

      //     {
      //       title: "Reviews",
      //       href: "/reviews",
      //       icon: BarTop,
      //       // permissions: [
      //       //   {
      //       //     id: 14,
      //       //     name: "review",
      //       //     display_name_ar: "التقييمات",
      //       //     display_name_en: "Review",
      //       //   },
      //       // ],
      //       nested: [
      //         {
      //           title: "ShowReviews",
      //           href: "/show-reviews",
      //         },
      //       ],
      //     },
      //   ],
      // },

      {
        title: 'Content',
        icon: Note,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
          {
            id: 9,
            name: 'assistant',
          },
        ],
        child: [
          {
            title: 'Packages',
            icon: Diamond,
            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
            ],
            nested: [
              { title: 'ShowPackages', href: '/show-packages' },
              // { title: "AddPackage", href: "/store-package" },
            ],
          },

          {
            title: 'grades',
            icon: Book,
            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
            ],
            nested: [
              { title: 'grades', href: '/show-grades' },
              { title: 'ShowCoursesPackages', href: '/show-courses-packages' },
              // { title: "AddCoursesPackage", href: "/store-package" },
            ],
          },
          {
            title: 'Books',
            icon: Book,

            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
            ],
            nested: [
              { title: 'Books', href: 'show-grades-books' },
              { title: 'ShowBooksPackages', href: '/show-books-packages' },
            ],
          },

          {
            title: 'Exams',
            icon: Book,
            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
              {
                id: 9,
                name: 'assistant',
              },
            ],
            nested: [
              { title: 'ShowExams', href: '/show-exams' },
              { title: 'AddExam', href: '/store-exam' },
            ],
          },

          {
            title: 'ExamBanks',
            icon: Book,
            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
              {
                id: 9,
                name: 'assistant',
              },
            ],
            nested: [
              { title: 'ShowExamBanks', href: '/show-exambanks' },
              { title: 'AddExamBank', href: '/store-exambanks' },
            ],
          },

          {
            title: 'PreviousExams',
            icon: Book,
            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
              {
                id: 9,
                name: 'assistant',
              },
            ],
            nested: [
              { title: 'PreviousExams', href: '/show-previous-exams' },
              { title: 'AddPreviousExam', href: '/store-previous-exams' },
            ],
          },

          {
            title: 'BookSolutions',
            icon: Book,
            permissions: [
              {
                id: 8,
                name: 'super_admin',
              },
              {
                id: 9,
                name: 'assistant',
              },
            ],
            nested: [
              { title: 'BookSolutions', href: '/show-book-solutions' },
              { title: 'AddBookSolution', href: '/store-book-solutions' },
            ],
          },
        ],
      },

      {
        title: 'Teachers',
        icon: User,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
        ],
        child: [
          {
            title: 'SuperTeachers',
            icon: BarTop,
            // permissions: [
            //   {
            //     id: 10,
            //     name: "home",
            //     display_name_ar: "الرئيسية",
            //     display_name_en: "Home",
            //   },
            // ],
            nested: [
              { title: 'ShowSuperTeachers', href: '/show-super-teachers' },
              { title: 'AddSuperTeacher', href: '/store-super-teacher' },
            ],
          },
          {
            title: 'BookTeachers',
            icon: BarTop,
            // permissions: [
            //   {
            //     id: 10,
            //     name: "home",
            //     display_name_ar: "الرئيسية",
            //     display_name_en: "Home",
            //   },
            // ],
            nested: [
              { title: 'ShowBookTeachers', href: '/show-book-teachers' },
              { title: 'AddBookTeacher', href: '/store-book-teacher' },
            ],
          },
          {
            title: 'OnlineTeachers',
            icon: BarTop,
            // permissions: [
            //   {
            //     id: 10,
            //     name: "home",
            //     display_name_ar: "الرئيسية",
            //     display_name_en: "Home",
            //   },
            // ],
            nested: [
              { title: 'ShowTeachers', href: '/show-online-teachers' },
              { title: 'AddTeacher', href: '/store-online-teacher' },
            ],
          },
          // PRIVATE TEACHERS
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
        title: 'Students',
        icon: UserSign,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
        ],
        child: [
          {
            title: 'Students',
            icon: BarTop,
            // permissions: [
            //   {
            //     id: 10,
            //     name: "home",
            //     display_name_ar: "الرئيسية",
            //     display_name_en: "Home",
            //   },
            // ],
            nested: [
              { title: 'ShowStudents', href: '/show-students' },
              { title: 'AddStudent', href: '/store-student' },
            ],
          },
        ],
      },
      {
        title: 'Agents',
        icon: UserPlus,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
        ],
        child: [
          {
            title: 'Cities',
            icon: BarTop,
            // permissions: [
            //   {
            //     id: 10,
            //     name: "home",
            //     display_name_ar: "الرئيسية",
            //     display_name_en: "Home",
            //   },
            // ],
            nested: [
              { title: 'ShowCities', href: '/show-cities' },
              { title: 'AddCity', href: '/store-city' },
            ],
          },
          {
            title: 'Agents',
            icon: BarTop,
            // permissions: [
            //   {
            //     id: 10,
            //     name: "home",
            //     display_name_ar: "الرئيسية",
            //     display_name_en: "Home",
            //   },
            // ],
            nested: [
              { title: 'ShowAgents', href: '/show-agents' },
              { title: 'AddAgent', href: '/store-agent' },
              // {
              //   title: "ShowAgentsStorage",
              //   href: "/show-agents-storage-table",
              // },
            ],
          },
        ],
      },
      {
        title: 'Orders',
        icon: Cart,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
        ],
        child: [
          {
            title: 'NewOrders',
            href: '/show-new-orders',
            icon: BarTop,
          },
          {
            title: 'CurrnetOrders',
            href: '/show-current-orders',
            icon: BarTop,
          },
          {
            title: 'CompletedOrders',
            href: '/show-completed-orders',
            icon: BarTop,
          },
          {
            title: 'CollectedOrders',
            href: '/show-collected-orders',
            icon: BarTop,
          },
          {
            title: 'ShowTotalCopies',
            href: '/show-total-copies',
            icon: BarTop,
          },
        ],
      },

      // {
      //   title: "Contact",
      //   icon: Mail,
      //   // permissions: [
      //   //   {
      //   //     id: 3,
      //   //     name: "contact_us",
      //   //     display_name_ar: "إتصل بنا",
      //   //     display_name_en: "Contact us",
      //   //   },
      //   // ],
      //   child: [
      //     {
      //       title: "Contact",
      //       href: "/contact-us-msgs",
      //       icon: Pointer,
      //     },
      //   ],
      // },

      // {
      //   title: "Statistics",
      //   icon: Graph,
      //   // permissions: [
      //   //   {
      //   //     id: 3,
      //   //     name: "contact_us",
      //   //     display_name_ar: "إتصل بنا",
      //   //     display_name_en: "Contact us",
      //   //   },
      //   // ],
      //   child: [
      //     {
      //       title: "Statistics",
      //       href: "/statistics",
      //       icon: ClipBoard2,
      //     },
      //   ],
      // },

      {
        title: 'PlatFormControl',
        icon: MenuBar,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
        ],
        child: [
          {
            title: 'PlatformForm',
            href: '/platform-form',
            icon: ClipBoard2,
          },
        ],
      },
      {
        title: 'SEOManagement',
        icon: Flag,
        permissions: [
          {
            id: 8,
            name: 'super_admin',
          },
        ],
        hideInSidebar: true,
        child: [
          {
            title: 'Home',
            href: '/seo-home',
            icon: Pointer,
          },
          {
            title: 'Material',
            href: '/seo-material',
            icon: Pointer,
          },
          {
            title: 'Banks',
            href: '/seo-banks',
            icon: Pointer,
          },

          {
            title: 'Note',
            href: '/seo-note',
            icon: Pointer,
          },
          {
            title: 'Package',
            href: '/seo-package',
            icon: Pointer,
          },
          {
            title: 'Teacher',
            href: '/seo-teacher',
            icon: Pointer,
          },
          {
            title: 'About',
            href: '/seo-about',
            icon: Pointer,
          },
          {
            title: 'Contact',
            href: '/seo-contact',
            icon: Pointer,
          },
        ],
      },
      // {
      //   title: "SEOManagement",
      //   icon: Flag,
      //   hideInSidebar: true,
      //   child: [
      //     {
      //       title: "Home",
      //       href: "/seo-home",
      //       icon: Pointer,
      //     },
      //     { title: "Material", href: "/seo-material", icon: Pointer },
      //     { title: "Banks", href: "/seo-banks", icon: Pointer },
      //     { title: "Note", href: "/seo-note", icon: Pointer },
      //     { title: "Package", href: "/seo-package", icon: Pointer },
      //     { title: "Teacher", href: "/seo-teacher", icon: Pointer },
      //     { title: "About", href: "/seo-about", icon: Pointer },
      //     { title: "Contact", href: "/seo-contact", icon: Pointer },
      //   ],
      // },
    ],
    classic: [
      {
        isHeader: true,
        title: 'menu',
      },
      {
        title: 'Dashboard',
        icon: DashBoard,
        href: '/',
      },
    ],
  },
};
