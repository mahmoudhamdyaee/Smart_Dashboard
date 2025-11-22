# Smart Dashboard - Application Index

## 📋 **Project Overview**

**Smart Dashboard** is a Next.js 14-based admin dashboard application for managing an educational platform. It supports bilingual content (Arabic/English) and provides comprehensive management for students, teachers, courses, exams, orders, and more.

## 🛠️ **Technology Stack**

### **Core Framework**
- **Next.js**: 14.1.3 (App Router)
- **React**: 18.2.0
- **Node.js**: Latest LTS

### **Styling & UI**
- **Tailwind CSS**: 3.3.3
- **SCSS/SASS**: For global styles
- **Radix UI**: Component primitives
- **Framer Motion**: Animations
- **Lucide React**: Icons

### **State Management**
- **Zustand**: Global state (theme, sidebar, layout)
- **React Query (TanStack Query)**: Server state management
- **React Hook Form**: Form management

### **Internationalization**
- **next-intl**: 3.19.0
- **Locales**: English (en), Arabic (ar)
- **RTL Support**: Built-in Arabic RTL support

### **Authentication**
- **NextAuth.js**: 4.24.5
- **Providers**: Credentials, Google, GitHub
- **Session Strategy**: JWT
- **Session Duration**: 24 hours

### **Data Fetching**
- **Axios**: HTTP client
- **Fetch API**: Direct API calls
- **Backend**: Laravel API (via `NEXT_PUBLIC_BACKEND_BASE_URL`)

### **UI Components**
- **ApexCharts**: Charts and graphs
- **Chart.js**: Additional charting
- **FullCalendar**: Calendar component
- **React Quill**: Rich text editor
- **CKEditor**: Alternative rich text editor

## 📁 **Directory Structure**

```
Smart_Dashboard/
├── app/                          # Next.js App Router
│   ├── [locale]/                # Internationalized routes
│   │   ├── (dashboard)/         # Main dashboard (protected)
│   │   │   ├── (Agents)/        # Agent management
│   │   │   ├── (Content)/       # Content management
│   │   │   ├── (Exams)/         # Exam management
│   │   │   ├── (Orders)/        # Order management
│   │   │   ├── (PlatformControl)/ # Platform settings
│   │   │   ├── (Sections)/      # Section management
│   │   │   ├── (SEO)/           # SEO management
│   │   │   └── (Users)/         # User management
│   │   ├── auth/                # Authentication pages
│   │   └── layout.jsx           # Root layout
│   ├── api/                     # API routes
│   │   └── auth/                # NextAuth API
│   └── assets/                  # Global styles
│       └── scss/
├── components/                   # Reusable components
│   ├── ui/                      # Base UI components (Radix UI)
│   ├── partials/                # Layout partials
│   │   ├── header/              # Header components
│   │   ├── sidebar/             # Sidebar components
│   │   └── footer/               # Footer components
│   ├── landing-page/            # Landing page components
│   └── svg/                     # SVG icons
├── config/                       # Configuration files
│   ├── menus.js                 # Menu configuration
│   ├── site.js                  # Site configuration
│   ├── thems.js                 # Theme configuration
│   └── axios.config.js          # Axios configuration
├── hooks/                        # Global custom hooks
├── lib/                          # Utility libraries
│   ├── auth.js                  # NextAuth configuration
│   ├── authorization.js         # Permission checking
│   └── utils.js                 # Utility functions
├── messages/                     # i18n translation files
│   ├── en.json                  # English translations
│   └── ar.json                  # Arabic translations
├── provider/                     # React context providers
│   ├── auth.provider.jsx        # Auth context
│   ├── dashboard.layout.provider.jsx # Dashboard layout
│   ├── direction.provider.jsx   # RTL/LTR direction
│   ├── providers.jsx            # Theme providers
│   └── sessions.provider.jsx    # Session provider
├── store/                        # Zustand stores
│   └── index.js                 # Theme & sidebar stores
├── public/                       # Static assets
│   └── images/                  # Image assets
├── action/                       # Server actions
├── middleware.js                 # Next.js middleware (i18n)
├── i18n.js                       # i18n configuration
└── next.config.js                # Next.js configuration
```

## 🎯 **Key Features**

### **1. User Management**
- **Students**: Online and regular students
- **Teachers**: Super teachers, book teachers, online teachers
- **Admins**: Admin user management with roles
- **Agents**: Agent management with cities and branches

### **2. Content Management**
- **Courses**: Regular and online courses
- **Books**: Book management with grade associations
- **Packages**: Course/package management
- **Grades**: Grade/subject management
- **Private Classes**: Home tutoring management

### **3. Exam Management**
- **Exams**: Exam creation and management
- **Exam Banks**: Question bank management
- **Previous Exams**: Past exam management
- **Book Solutions**: Solution management

### **4. Order Management**
- **New Orders**: Pending orders
- **Current Orders**: Active orders
- **Completed Orders**: Finished orders
- **Collected Orders**: Collected orders
- **Total Copies**: Copy tracking

### **5. Platform Control**
- **Settings**: Platform-wide settings
- **SEO Management**: SEO for different pages
- **Platform Form**: Platform configuration

### **6. Agent Management**
- **Agents**: Agent CRUD operations
- **Cities**: City management
- **Branches**: Branch management
- **Storage**: Agent storage tracking

## 🔐 **Authentication & Authorization**

### **Authentication Flow**
1. User logs in via `/auth/login`
2. Credentials sent to Laravel backend
3. Backend returns JWT token
4. Token stored in NextAuth session
5. Protected routes check session validity

### **Authorization**
- **Role-based**: Users have roles with permissions
- **Menu Filtering**: Sidebar menus filtered by permissions
- **Route Protection**: Dashboard routes require authentication
- **Permission Checking**: `lib/authorization.js` handles permission checks

### **Session Management**
- **Storage**: JWT tokens in session
- **Expiration**: 24 hours
- **Refresh**: Token validation on requests
- **Logout**: Session cleared on logout

## 🌐 **Internationalization (i18n)**

### **Setup**
- **Library**: next-intl
- **Locales**: `en` (English), `ar` (Arabic)
- **Default**: English
- **Middleware**: Automatic locale detection

### **Translation Files**
- **Location**: `messages/`
- **Structure**: Nested JSON objects
- **Usage**: `useTranslations()` hook

### **RTL Support**
- **Provider**: `DirectionProvider`
- **Automatic**: RTL for Arabic, LTR for English
- **Components**: All components support RTL

## 📊 **Data Management Patterns**

### **Custom Hooks Pattern**
Each entity has a custom hook in its respective `hooks/` directory:

```javascript
// Standard hook structure
export const useEntityHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  
  // CRUD operations
  async function getData(locale, search, page) { ... }
  const storeData = async (values, locale) => { ... }
  const EditData = async (id, values, locale) => { ... }
  async function deleteData(id) { ... }
  
  return { data, loading, page, setPage, getData, storeData, EditData, deleteData };
};
```

### **API Communication**
- **Base URL**: `process.env.NEXT_PUBLIC_BACKEND_BASE_URL`
- **Authentication**: Bearer token in headers
- **Format**: JSON for requests/responses
- **File Uploads**: FormData for multipart/form-data

### **Table Components Pattern**
All tables follow a consistent structure:
1. Custom hook integration
2. Debounced search (500ms)
3. Pagination support
4. Loading states
5. Action menus (Edit/Delete)
6. Toast notifications
7. RTL support

## 🎨 **UI/UX Features**

### **Layout Options**
- **Vertical**: Default sidebar layout
- **Horizontal**: Top navigation
- **Semibox**: Hybrid layout

### **Theme System**
- **Themes**: Multiple color themes
- **Dark/Light**: Theme switching
- **Customization**: Radius, colors, sidebar styles
- **Persistence**: Zustand with localStorage

### **Sidebar**
- **Types**: Module, Classic, Popover
- **Collapsible**: Expandable/collapsible
- **Mobile**: Responsive mobile menu
- **Icons**: Custom SVG icons

### **Components**
- **Tables**: Consistent table components
- **Forms**: React Hook Form integration
- **Modals**: Dialog components
- **Toasts**: Toast notifications
- **Charts**: ApexCharts integration

## 🔧 **Configuration Files**

### **Menu Configuration** (`config/menus.js`)
- Defines sidebar navigation structure
- Includes permissions for each menu item
- Icons and routing configuration

### **Site Configuration** (`config/site.js`)
- Site name and description
- Default theme and layout
- Sidebar and navbar types

### **Axios Configuration** (`config/axios.config.js`)
- Base URL setup
- Request interceptors (if needed)

## 📝 **Environment Variables**

Required environment variables:
```env
# Backend
NEXT_PUBLIC_BACKEND_BASE_URL=    # Laravel API URL
NEXT_PUBLIC_SITE_URL=            # Frontend URL

# Authentication
AUTH_SECRET=                     # NextAuth secret
AUTH_GOOGLE_ID=                  # Google OAuth (optional)
AUTH_GOOGLE_SECRET=              # Google OAuth (optional)
AUTH_GITHUB_ID=                  # GitHub OAuth (optional)
AUTH_GITHUB_SECRET=              # GitHub OAuth (optional)
```

## 🚀 **Development**

### **Scripts**
```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Production server
npm run lint     # Lint code
```

### **Key Dependencies**
- **next**: 14.1.3
- **react**: 18.2.0
- **next-intl**: 3.19.0
- **next-auth**: 4.24.5
- **zustand**: 4.4.1
- **@tanstack/react-query**: 5.8.3
- **tailwindcss**: 3.3.3

## 📚 **Common Patterns**

### **Page Structure**
```jsx
// Standard page structure
export default function Page() {
  const hook = useEntityHook();
  return <EntityTable hook={hook} />;
}
```

### **Form Structure**
```jsx
// Standard form structure
const form = useForm({ resolver: zodResolver(schema) });
const { storeData, EditData } = useEntityHook();

const onSubmit = async (values) => {
  if (id) await EditData(id, values, locale);
  else await storeData(values, locale);
};
```

### **Translation Usage**
```jsx
const t = useTranslations();
const locale = t("locale");
const title = t("Entity.title");
```

## 🔍 **Search & Navigation**

### **File Locations**
- **Pages**: `app/[locale]/(dashboard)/`
- **Components**: `components/`
- **Hooks**: `app/[locale]/(dashboard)/**/hooks/`
- **Config**: `config/`
- **Translations**: `messages/`

### **Common File Patterns**
- **Tables**: `*Table.jsx`
- **Forms**: `*Form.jsx` or `Store*.jsx`
- **Hooks**: `use*Hook.js`
- **Pages**: `page.jsx`

## 🎯 **Quick Reference**

### **Adding a New Feature**
1. Create route in `app/[locale]/(dashboard)/`
2. Create custom hook in `hooks/` directory
3. Create table/form components
4. Add translations to `messages/en.json` and `messages/ar.json`
5. Add menu item to `config/menus.js` (if needed)

### **Modifying Translations**
- Edit `messages/en.json` for English
- Edit `messages/ar.json` for Arabic
- Use nested structure: `Entity.section.key`

### **Changing Menu**
- Edit `config/menus.js`
- Add permissions array to menu items
- Icons from `components/svg/index.js`

## 📖 **Documentation Files**
- `APPLICATION_STRUCTURE_ANALYSIS.md`: Detailed table architecture
- `APPLICATION_INDEX.md`: This file - application overview
- `README.md`: Project readme

---

**Last Updated**: Based on current codebase structure
**Version**: 1.0.0

