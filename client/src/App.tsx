import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import SchoolList from "@/pages/SchoolList";
import SchoolDetail from "@/pages/SchoolDetail";
import WriteReview from "@/pages/WriteReview";
import Gifts from "@/pages/Gifts";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminSchools from "@/pages/AdminSchools";
import AdminGifts from "@/pages/AdminGifts";
import AdminRedemptions from "@/pages/AdminRedemptions";
import AdminAnnouncements from "@/pages/AdminAnnouncements";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/schools"} component={SchoolList} />
      <Route path={"/schools/:id"} component={SchoolDetail} />
      <Route path={"/schools/:id/review"} component={WriteReview} />
      <Route path={"/gifts"} component={Gifts} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/schools"} component={AdminSchools} />
      <Route path={"/admin/gifts"} component={AdminGifts} />
      <Route path={"/admin/redemptions"} component={AdminRedemptions} />
      <Route path={"/admin/announcements"} component={AdminAnnouncements} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
