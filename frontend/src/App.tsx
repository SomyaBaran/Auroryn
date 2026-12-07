import { Route, Routes } from "react-router-dom";
import './App.css'
import { Landing } from "./pages/Landing";
import NewStory from "./pages/NewStory";
import { Dashboard } from "./pages/Dashboard";
import { Home } from "./pages/Home";
import { BlogPage } from "./pages/BlogPage";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PageMessage } from "./components/PageMessage";

function App() {
  return (
      <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Landing openAuth />} />
        <Route path="/new-story" element={<NewStory />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/home" element={<Home />} />
        <Route path="/blog/:id" element={<BlogPage />} />
        <Route path="*" element={<PageMessage text="This page doesn't exist." showHome />} />
      </Routes>
      </ErrorBoundary>
  )
}

export default App