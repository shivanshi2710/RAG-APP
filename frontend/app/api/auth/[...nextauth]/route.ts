import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  trustHost: true,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // 👉 YOUR STATIC LOGIN
        if (
          credentials?.username === "Shivanshi" &&
          credentials?.password === "123"
        ) {
          return {
            id: "1",
            username: "Shivanshi shrivastava",
            email: "shivanshishrivasatva05@gmail.com",
          };
        }

        return null; // Fail login
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});

export { handler as GET, handler as POST };