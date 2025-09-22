import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { prisma } from "./database";
import { UserService } from "./database-services";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    // Email/Password Provider
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text", optional: true },
        action: { label: "Action", type: "text" }, // signin or signup
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const { email, password, name, action } = credentials;
        
        console.log("Auth attempt:", { email, action, hasPassword: !!password, hasName: !!name });

        try {
          if (action === "signup") {
            // Check if user already exists
            const existingUser = await UserService.findByEmail(email);
            if (existingUser) {
              throw new Error("User already exists with this email");
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 12);

            // Create new user
            const user = await prisma.user.create({
              data: {
                email,
                name: name || email.split("@")[0],
                password: hashedPassword,
              },
            });

            console.log("User created successfully:", { id: user.id, email: user.email });

            return {
              id: user.id,
              email: user.email,
              name: user.name,
              avatar: user.avatar,
            };
          } else {
            // Sign in
            const user = await prisma.user.findUnique({
              where: { email },
            });

            console.log("User lookup result:", { 
              found: !!user, 
              hasPassword: !!user?.password,
              userId: user?.id 
            });

            if (!user || !user.password) {
              throw new Error("Invalid credentials");
            }

            const isPasswordValid = await bcrypt.compare(password, user.password);
            console.log("Password validation:", { isPasswordValid });
            
            if (!isPasswordValid) {
              throw new Error("Invalid credentials");
            }

            return {
              id: user.id,
              email: user.email,
              name: user.name,
              avatar: user.avatar,
            };
          }
        } catch (error) {
          console.error("Auth error:", error);
          throw error;
        }
      },
    }),

    // Google Provider
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    // GitHub Provider
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: "/auth/signin",
    signUp: "/auth/signup",
    error: "/auth/error",
  },

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.avatar = user.image || (user as any).avatar;
      }

      // Handle social login
      if (account?.provider && account.provider !== "credentials") {
        // Check if user exists, create if not
        const existingUser = await UserService.findByEmail(token.email!);
        if (!existingUser) {
          const newUser = await UserService.create({
            email: token.email!,
            name: token.name || token.email!.split("@")[0],
            avatar: token.picture,
          });
          token.id = newUser.id;
        } else {
          token.id = existingUser.id;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.email = token.email!;
        session.user.name = token.name;
        session.user.image = token.avatar as string;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },

  events: {
    async signIn({ user, account, profile }) {
      console.log(`User ${user.email} signed in with ${account?.provider}`);
    },
    async signOut({ session }) {
      console.log(`User ${session?.user?.email} signed out`);
    },
  },

  debug: process.env.NODE_ENV === "development",
};
