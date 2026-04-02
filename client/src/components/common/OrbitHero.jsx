import React, { useState } from "react";
import backImg from "../../assets/back.png";
import leftImg from "../../assets/reception.jpg";
import rightImg from "../../assets/consultation-768x402.jpg";

const sideCards = [
  {
    image: leftImg,
    title: "Our Clinic",
    description: "A modern healthcare facility equipped with advanced medical technology and staffed by experienced professionals.",
    items: ["Consultation Rooms", "Diagnostic Lab", "Pharmacy", "Emergency Unit"],
    position: "left",
  },
  {
    image: rightImg,
    title: "Available Services",
    description: "Comprehensive healthcare with modern facilities and expert medical professionals.",
    items: ["Consultation", "Lab Testing", "Pharmacy", "Emergency Care"],
    position: "right",
  },
];

const centerCard = {
  image: backImg,
  title: "Healthcare Center",
  description: "Your trusted healthcare partner providing comprehensive medical services for the university community since establishment.",
};

const OrbitHero = () => {
  const [hoveredSide, setHoveredSide] = useState(null);
  const [expandedItem, setExpandedItem] = useState(null);
  const [centerHovered, setCenterHovered] = useState(false);

  return (
    <div className="orbit-hero-wrapper">
      <div className="hero-layout">
        {/* Left Side Image */}
        <div
          className={`hero-side-card hero-side-left ${hoveredSide === "left" ? "hero-side-active" : ""}`}
          onMouseEnter={() => setHoveredSide("left")}
          onMouseLeave={() => { setHoveredSide(null); setExpandedItem(null); }}
        >
          <div className="hero-side-image-wrapper">
            <img src={sideCards[0].image} alt={sideCards[0].title} className="hero-side-img" />
            <div className="hero-side-overlay">
              <h3 className="hero-side-title">{sideCards[0].title}</h3>
              <p className="hero-side-desc">{sideCards[0].description}</p>
              <ul className="hero-side-list">
                {sideCards[0].items.map((item, i) => (
                  <li
                    key={i}
                    className={`hero-side-list-item ${expandedItem === `left-${i}` ? "hero-side-list-item-active" : ""}`}
                    onMouseEnter={() => setExpandedItem(`left-${i}`)}
                    onMouseLeave={() => setExpandedItem(null)}
                  >
                    <span className="hero-side-bullet">●</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <span className="hero-side-label">{sideCards[0].title}</span>
        </div>

        {/* Center Image */}
        <div
          className={`hero-center-img-wrapper ${centerHovered ? "hero-center-active" : ""}`}
          onMouseEnter={() => setCenterHovered(true)}
          onMouseLeave={() => setCenterHovered(false)}
        >
          <div className="hero-center-card">
            <img src={centerCard.image} alt={centerCard.title} className="orbit-back-static" />
            <div className="hero-center-overlay">
              <h3 className="hero-center-title">{centerCard.title}</h3>
              <p className="hero-center-desc">{centerCard.description}</p>
            </div>
          </div>
          <span className="hero-side-label">{centerCard.title}</span>
        </div>

        {/* Right Side Image */}
        <div
          className={`hero-side-card hero-side-right ${hoveredSide === "right" ? "hero-side-active" : ""}`}
          onMouseEnter={() => setHoveredSide("right")}
          onMouseLeave={() => { setHoveredSide(null); setExpandedItem(null); }}
        >
          <div className="hero-side-image-wrapper">
            <img src={sideCards[1].image} alt={sideCards[1].title} className="hero-side-img" />
            <div className="hero-side-overlay">
              <h3 className="hero-side-title">{sideCards[1].title}</h3>
              <p className="hero-side-desc">{sideCards[1].description}</p>
              <ul className="hero-side-list">
                {sideCards[1].items.map((item, i) => (
                  <li
                    key={i}
                    className={`hero-side-list-item ${expandedItem === `right-${i}` ? "hero-side-list-item-active" : ""}`}
                    onMouseEnter={() => setExpandedItem(`right-${i}`)}
                    onMouseLeave={() => setExpandedItem(null)}
                  >
                    <span className="hero-side-bullet">●</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <span className="hero-side-label">{sideCards[1].title}</span>
        </div>
      </div>
    </div>
  );
};

export default OrbitHero;
