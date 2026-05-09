import React from "react";
import { Navigate, Route, Routes } from "react-router";
import Home from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import OnboardingPage from "./pages/OnboardingPage";
import NotificationPage from "./pages/NotificationPage";
import ChatPage from "./pages/ChatPage";
import CallPage from "./pages/CallPage";
import toast, { Toaster } from "react-hot-toast";
import useAuthUser from "./hook/useAuthUser";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "./lib/axios";
import PageLoader from "./components/PageLoader";
import Layout from "./components/Layout";
import { useThemeStore } from "./store/useThemeStore";

const App = () => {
const {isLoading, authUser,isError} = useAuthUser();
const { theme } = useThemeStore();
const isAuthenticated = Boolean(authUser);
const isOnboarded = authUser?.isOnboarded;

if (isLoading) { return <div><PageLoader /></div>}
  return (
    <div className="h-screen" data-theme={theme}>
      <Routes>
        <Route path="/" element={isAuthenticated && isOnboarded ? (<Layout showSidebar={true}> <Home /> </Layout>):(<Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />)} />
        <Route path="/signup" element={!isAuthenticated ? <SignupPage /> : <Navigate to="/" />} />
        <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/onboarding" element={isAuthenticated ? (!isOnboarded ? (<OnboardingPage/>) : (<Navigate to="/"/>)):(<Navigate to="/login"/>)} />
        <Route path="/notifications" element={isAuthenticated && isOnboarded ? (<Layout><NotificationPage/></Layout>) : (<Navigate to={!isAuthenticated ? "/login":"/onboarding"}/>)} />
        <Route path="/chat/:id" element={isAuthenticated && isOnboarded ?( <Layout showSidebar={false}><ChatPage/></Layout>) : (<Navigate to={!isAuthenticated ? "/login":"/onboarding"}/>)} />
        <Route path="/call/:id" element={isAuthenticated && isOnboarded ? (<CallPage />) : (<Navigate to={!isAuthenticated ? "/login":"/onboarding"}/>)} />
      </Routes>
      <Toaster />
    </div>
  );
};

export default App;
