import { create } from "zustand";
import { siteConfig } from "@/config/site";
import { persist, createJSONStorage } from "zustand/middleware";
export const useThemeStore = create((set) => ({
  theme: siteConfig.theme,
  setTheme: (theme) => set({ theme }),
  radius: siteConfig.radius,
  setRadius: (value) => set({ radius: value }),
  layout: siteConfig.layout,
  setLayout: (value) => {
    set({ layout: value });

    // If the new layout is "semibox," also set the sidebarType to "popover"
    if (value === "semibox") {
      useSidebar.setState({ sidebarType: "popover" });
    }
    //
    if (value === "horizontal") {
      // update  setNavbarType
      useThemeStore.setState({ navbarType: "sticky" });
    }
  },
  navbarType: siteConfig.navbarType,
  setNavbarType: (value) => set({ navbarType: value }),
  footerType: siteConfig.footerType,
  setFooterType: (value) => set({ footerType: value }),
  isRtl: false,
  setRtl: (value) => set({ isRtl: value }),
}));

export const useSidebar = create((set) => ({
  collapsed: false,
  setCollapsed: (value) => set({ collapsed: value }),
  sidebarType:
    siteConfig.layout === "semibox" ? "popover" : siteConfig.sidebarType,
  setSidebarType: (value) => {
    set({ sidebarType: value });
  },
  subMenu: false,
  setSubmenu: (value) => set({ subMenu: value }),
  // background image
  sidebarBg: siteConfig.sidebarBg,
  setSidebarBg: (value) => set({ sidebarBg: value }),
  mobileMenu: false,
  setMobileMenu: (value) => set({ mobileMenu: value }),
}));

export const useNotificationsStore = create((set) => ({
  allComments: [],
  setAllComments: (comments) => set({ allComments: comments }),
  removeUnreadComment: (id) =>
    set((state) => ({
      allComments: state.allComments.filter((c) => c.id !== id),
    })),
  unreadCount: 0,
  counts: {
    all_unread: 0,
    late_reply_unread: 0,
    booking_unread: 0,
  },
  setUnreadCounts: (data) =>
    set(() => {
      const allUnread = Number(
        data?.all_unread ?? data?.unread_count ?? data?.counts?.all_unread ?? 0,
      );
      const lateReplyUnread = Number(
        data?.late_reply_unread ?? data?.counts?.late_reply_unread ?? 0,
      );
      const bookingUnread = Number(
        data?.booking_unread ?? data?.counts?.booking_unread ?? 0,
      );
      return {
        unreadCount: Math.max(0, allUnread),
        counts: {
          all_unread: Math.max(0, allUnread),
          late_reply_unread: Math.max(0, lateReplyUnread),
          booking_unread: Math.max(0, bookingUnread),
        },
      };
    }),
  decrementUnreadCount: (type) =>
    set((state) => {
      const nextAll = Math.max(0, (state.counts?.all_unread ?? state.unreadCount) - 1);
      const nextLate =
        type === "late_reply"
          ? Math.max(0, (state.counts?.late_reply_unread ?? 0) - 1)
          : Math.max(0, state.counts?.late_reply_unread ?? 0);
      const nextBooking =
        type === "booking_paid" || type === "booking"
          ? Math.max(0, (state.counts?.booking_unread ?? 0) - 1)
          : Math.max(0, state.counts?.booking_unread ?? 0);
      return {
        unreadCount: nextAll,
        counts: {
          all_unread: nextAll,
          late_reply_unread: nextLate,
          booking_unread: nextBooking,
        },
      };
    }),
}));

export const useProfileStore = create((set) => ({
  profile: null,
  isProfileLoading: true,
  setProfile: (profile) => set({ profile, isProfileLoading: false }),
  setProfileLoading: (v) => set({ isProfileLoading: v }),
}));




