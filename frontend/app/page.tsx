"use client";
// import { isTokenValid } from "@/utils/middleware";
import { useEffect } from "react";
import { redirect, useRouter } from "next/navigation";
import Button from "@/components/Button";
import { useAppDispatch } from "@/redux/hooks";
import { logout } from "@/redux/slices/authSlice";
import { logoutUser } from "@/redux/actions/authActions";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Home() {
  // useEffect(() => {
  //   if (!isTokenValid()) redirect("/login");
  // }, []);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const logoutHandler = () => {
    dispatch(logoutUser(router));
  };
  
  return (
    <div>
      <Navbar />
      <h1>UNotes</h1>
      <Button onClick={logoutHandler}>Logout</Button>
      <Footer />
    </div>
  );
}
