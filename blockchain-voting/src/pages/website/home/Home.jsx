// src/pages/website/Home.jsx
// eslint-disable-next-line no-unused-vars
import React from "react";
import Hero from "../hero/Hero";
import About from "../about/About";
import Solution from "../solutions/Solution";
import "./Home.css";

const Home = () => {
  return (
    <div className="home-page">
     
      <section id="hero">
        <Hero />
      </section>
      <section id="solutions">
        <Solution />
      </section>
      <section id="about">
        <About />
      </section>
      
    </div>
  );
};

export default Home;
