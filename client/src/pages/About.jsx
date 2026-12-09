import { Link } from "react-router-dom";
import Experience from "../components/Experience.jsx";
import { profile } from "../data/portfolio";

export default function About() {
  return (
    <>
      <section className="section page-top about-intro">
        <div className="about-photo">
        
          <img
            src="/profile.jpeg"
            alt={profile.name}
            onError={(e) => e.target.classList.add("broken")}
          />
        </div>
        <div className="about-text">
          <h2>About me</h2>
          <p className="lead">
            Over 6 years experience developing and shipping APIs for startups and software teams with a strong background 
            of web applications. Currently, enrolled in an advance diploma program at Centennial College studying software 
            engineering specializing in Artificial Intelligence
          </p>
          <p>
            I am a highly motivated and results-driven software engineer with a passion for developing innovative solutions that solve complex problems. I have a strong background in web development, with expertise in front-end and back-end technologies, as well as experience in cloud computing and database management. I am a quick learner and thrive in fast-paced environments, always seeking to expand my knowledge and skills.
          </p>
          <Link className="btn" to="/contact">Get in touch</Link>
        </div>
      </section>
      <Experience />
    </>
  );
}
