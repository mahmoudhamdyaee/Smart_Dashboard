import Credentials from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";

function cleanRoles(roles) {
  if (!roles) return [];
  const list = Array.isArray(roles) ? roles : [roles];
  return list
    .filter(Boolean)
    .map((r) => {
      if (typeof r === "string") {
        return { id: r, name: r, display_name: r };
      }
      const item = {
        id: r.id,
        name: r.name,
        display_name: r.display_name || r.name,
      };
      if (r.display_name_ar) item.display_name_ar = r.display_name_ar;
      if (r.display_name_en) item.display_name_en = r.display_name_en;
      return item;
    });
}

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    GithubProvider({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        phone: { label: "Phone", type: "phone" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.password) {
          throw new Error("Missing credentials");
        }
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/dashboard/login`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              phone: credentials.phone,
              password: credentials.password,
            }),
          }
        );

        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Login failed");
        }

        const foundUser = result.data || {};

        return {
          id: foundUser.id,
          name: foundUser.name,
          phone: credentials.phone,
          type: foundUser.type,
          email: foundUser.email,
          image: foundUser.avatar,
          token: foundUser.token,
          roles: foundUser.roles,
        };
      },
    }),
  ],
  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // Session max age of 24 hours
  },

  callbacks: {
    async jwt({ token, user, trigger }) {
      // Store ONLY minimal identity fields in JWT - NO permissions
      if (user) {
        token.name = user.name;
        token.phone = user.phone;
        token.type = user.type;
        token.accessToken = user.token;
        token.roles = cleanRoles(user.roles);
      }

      // Re-fetch profile on session update trigger (e.g. after role edit or 403)
      if (trigger === "update" && token.accessToken) {
        try {
          const profileRes = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/dashboard/profile`,
            {
              headers: {
                Authorization: `Bearer ${token.accessToken}`,
                Accept: "application/json",
              },
            }
          );
          if (profileRes.ok) {
            const data = await profileRes.json();
            const profile = data?.data || data?.user || data;
            if (profile) {
              if (profile.name) token.name = profile.name;
              if (profile.avatar || profile.image)
                token.image = profile.avatar || profile.image;
              if (profile.roles) token.roles = cleanRoles(profile.roles);
            }
          }
        } catch (err) {
          console.error("Failed to refresh token profile:", err);
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (token && session?.user) {
        session.user.name = token.name;
        session.user.phone = token.phone;
        session.user.type = token.type;
        session.accessToken = token.accessToken;
        session.roles = token.roles;
      } else {
        session = null;
      }
      return session;
    },
  },
  debug: process.env.NODE_ENV !== "production",
};
