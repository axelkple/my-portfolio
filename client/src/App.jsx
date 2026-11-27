import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetail from "./pages/ProjectDetail.jsx";
import Contact from "./pages/Contact.jsx";
import Signin from "./pages/SignIn.jsx";
import SignUp from "./pages/SignUp.jsx";
import Education from "./pages/Education.jsx";
import NotFound from "./pages/NotFound.jsx";
import ContactsAdmin from "./pages/ContactsAdmin.jsx";
import EducationAdmin from "./pages/EducationAdmin.jsx";
import { ProtectedRoute } from "./components/RouteGuards.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="signin" element={<Signin />} />
        <Route path="signup" element={<SignUp />} />
        <Route path="education" element={<Education />} />

        
        <Route element={<ProtectedRoute />}>
          <Route path="contacts-admin" element={<ContactsAdmin />} />
          <Route path="education-admin" element={<EducationAdmin />} />

        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}