import "@/styles/globals.css";
import ReduxProvider from "@/redux/provider";
import type { Metadata } from "next";
import ClientTokenHandler from "@/components/ClientTokenHandler";
import { GoogleOAuthProvider } from '@react-oauth/google';

export const metadata: Metadata = {
  title: "UNotes",
  description: "Web app for storing youtube transcript notes.",
};

const clientId = "1062821311504-a6l8dm3bmjod7kfti91ph2l9gsmk5bba.apps.googleusercontent.com";
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GoogleOAuthProvider clientId={clientId}>
          <ReduxProvider>
            {children}
            <ClientTokenHandler />
          </ReduxProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
