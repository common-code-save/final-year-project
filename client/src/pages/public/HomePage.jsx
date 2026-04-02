import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPhone, FiMail, FiClock, FiMapPin, FiActivity, FiPackage, FiShield, FiHeart,
  FiStar, FiUsers, FiSmile, FiBookOpen, FiAward, FiUserCheck, FiZap, FiGlobe,
  FiMessageSquare, FiCalendar
} from "react-icons/fi";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import logo from "../../assets/logo.png";
import consultationImg from "../../assets/consultation-768x402.jpg";
import doctorImg from "../../assets/doctor.jpg";
import receptionImg from "../../assets/reception.jpg";
import pharmacyImg from "../../assets/pharmastit.jpeg";
import labImg from "../../assets/Lab.jpg";
import emergencyImg from "../../assets/emergency.png";
import teamImg from "../../assets/team.png";
import mapImg from "../../assets/map.png";
import OrbitHero from "../../components/common/OrbitHero";

const HomePage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Contact", href: "#contact" },
    { name: "Login", href: "/login", isLogin: true },
  ];

  const handleNavClick = (e, link) => {
    if (link.isLogin) {
      e.preventDefault();
      navigate("/login");
      return;
    }
    e.preventDefault();
    const targetId = link.href.replace("#", "");
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setMobileMenuOpen(false);
  };

  const services = [
    {
      icon: <FiHeart className="w-8 h-8" />,
      title: "Consultation",
      description: "Expert medical consultations with experienced doctors across various specialties for comprehensive healthcare.",
    },
    {
      icon: <FiActivity className="w-8 h-8" />,
      title: "Lab Services",
      description: "State-of-the-art laboratory testing with accurate results and quick turnaround times for all diagnostic needs.",
    },
    {
      icon: <FiPackage className="w-8 h-8" />,
      title: "Pharmacy",
      description: "Full-service pharmacy with a wide range of medications and professional pharmaceutical guidance.",
    },
    {
      icon: <FiShield className="w-8 h-8" />,
      title: "Emergency",
      description: "24/7 emergency medical services with rapid response teams and fully equipped emergency facilities.",
    },
  ];

  const homeImageCards = [
    {
      title: "Welcome to UOG Clinic",
      description: "Providing exceptional healthcare services with compassion, expertise, and modern technology for the university community.",
      icon: <FiHeart className="w-10 h-10" />,
      gradient: "from-blue-600 via-blue-500 to-cyan-400",
      bgImage: "linear-gradient(135deg, #1e40af 0%, #3b82f6 40%, #06b6d4 100%)",
      image: consultationImg,
    },
    {
      title: "Student Health Services",
      description: "Dedicated health programs designed specifically for students including wellness checks, immunizations, and mental health support.",
      icon: <FiSmile className="w-10 h-10" />,
      gradient: "from-indigo-600 via-purple-500 to-pink-400",
      bgImage: "linear-gradient(135deg, #4f46e5 0%, #a855f7 50%, #ec4899 100%)",
      image: doctorImg,
    },
    {
      title: "Vaccination Program",
      description: "Comprehensive vaccination services protecting students and staff against preventable diseases with scheduled immunization drives.",
      icon: <FiShield className="w-10 h-10" />,
      gradient: "from-emerald-600 via-green-500 to-teal-400",
      bgImage: "linear-gradient(135deg, #059669 0%, #22c55e 50%, #14b8a6 100%)",
      image: receptionImg,
    },
    {
      title: "Health Tips & Awareness",
      description: "Regular health awareness campaigns, preventive care education, and wellness resources for a healthier campus community.",
      icon: <FiBookOpen className="w-10 h-10" />,
      gradient: "from-amber-500 via-orange-500 to-red-400",
      bgImage: "linear-gradient(135deg, #f59e0b 0%, #f97316 50%, #f87171 100%)",
      image: emergencyImg,
    },
  ];

  const aboutImageCards = [
    {
      title: "Our Mission",
      description: "Delivering high-quality, accessible healthcare services that improve the well-being of our university community.",
      icon: <FiHeart className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #1e40af 0%, #3b82f6 50%, #60a5fa 100%)",
      image: doctorImg,
    },
    {
      title: "Our Vision",
      description: "Leading the region in student healthcare excellence, recognized for innovation and compassionate patient care.",
      icon: <FiStar className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #7c3aed 0%, #8b5cf6 50%, #a78bfa 100%)",
      image: receptionImg,
    },
    {
      title: "Our Team",
      description: "A dedicated team of 15+ expert doctors, nurses, and healthcare professionals committed to your health.",
      icon: <FiUsers className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #0d9488 0%, #14b8a6 50%, #2dd4bf 100%)",
      image: teamImg,
    },
    {
      title: "Our History",
      description: "Serving the university community since establishment, growing from a small clinic to a comprehensive healthcare facility.",
      icon: <FiAward className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #b45309 0%, #f59e0b 50%, #fbbf24 100%)",
      image: consultationImg,
    },
  ];

  const aboutItems = [
    {
      icon: <FiHeart className="w-8 h-8" />,
      title: "Our Mission",
      description: "Delivering high-quality, accessible healthcare services that improve the well-being of our university community.",
    },
    {
      icon: <FiStar className="w-8 h-8" />,
      title: "Our Vision",
      description: "Leading the region in student healthcare excellence, recognized for innovation and compassionate patient care.",
    },
    {
      icon: <FiUsers className="w-8 h-8" />,
      title: "Our Team",
      description: "A dedicated team of 15+ expert doctors, nurses, and healthcare professionals committed to your health.",
    },
    {
      icon: <FiAward className="w-8 h-8" />,
      title: "Our History",
      description: "Serving the university community since establishment, growing from a small clinic to a comprehensive healthcare facility.",
    },
  ];

  const servicesImageCards = [
    {
      title: "Consultation",
      description: "Expert medical consultations with experienced doctors across various specialties for comprehensive healthcare.",
      icon: <FiUserCheck className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)",
      image: consultationImg,
    },
    {
      title: "Laboratory",
      description: "State-of-the-art laboratory testing with accurate results and quick turnaround for all diagnostic needs.",
      icon: <FiActivity className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)",
      image: labImg,
    },
    {
      title: "Pharmacy",
      description: "Full-service pharmacy with a wide range of medications and professional pharmaceutical guidance for patients.",
      icon: <FiPackage className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #7c3aed 0%, #8b5cf6 50%, #a78bfa 100%)",
      image: pharmacyImg,
    },
    {
      title: "Emergency Care",
      description: "24/7 emergency medical services with rapid response teams and fully equipped emergency facilities on campus.",
      icon: <FiZap className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #dc2626 0%, #ef4444 50%, #f87171 100%)",
      image: emergencyImg,
    },
  ];

  const contactImageCards = [
    {
      title: "Campus Map",
      description: "Find us easily on campus. Located at the main health center building with ample parking and wheelchair access.",
      icon: <FiMapPin className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #0369a1 0%, #0ea5e9 50%, #38bdf8 100%)",
      image: mapImg,
    },
    {
      title: "Front Desk Info",
      description: "Our friendly front desk staff are available to help with appointments, inquiries, and patient registration.",
      icon: <FiMessageSquare className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #4338ca 0%, #6366f1 50%, #818cf8 100%)",
      image: teamImg,
    },
    {
      title: "Emergency Line",
      description: "24/7 emergency hotline available for urgent medical situations. Call +25146040506 for immediate assistance.",
      icon: <FiPhone className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #b91c1c 0%, #ef4444 50%, #f87171 100%)",
      image: emergencyImg,
    },
    {
      title: "Email Contacts",
      description: "Reach us via email for non-urgent inquiries, feedback, or appointment requests. We respond within 24 hours.",
      icon: <FiMail className="w-10 h-10" />,
      bgImage: "linear-gradient(135deg, #0f766e 0%, #14b8a6 50%, #2dd4bf 100%)",
      image: consultationImg,
    },
  ];

  const ImageCard = ({ title, description, icon, bgImage, image, delay = 0 }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        className="image-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ animationDelay: `${delay}ms` }}
      >
        <div
          className="image-card-bg"
          style={{ background: bgImage }}
        >
          {image && (
            <img
              src={image}
              alt={title}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.85,
              }}
            />
          )}
          <div className="image-card-icon-wrapper">
            {icon}
          </div>
        </div>
        <div className={`image-card-overlay ${isHovered ? "image-card-overlay-visible" : ""}`}>
          <div className="image-card-overlay-content">
            <div className="image-card-overlay-icon">{icon}</div>
            <h3 className="image-card-overlay-title">{title}</h3>
            <p className="image-card-overlay-text">{description}</p>
          </div>
        </div>
        <div className="image-card-label">
          <span className="image-card-label-text">{title}</span>
        </div>
      </div>
    );
  };

  const serviceReasons = [
    "Our experienced doctors provide personalized care with thorough examinations and treatment plans tailored to your needs.",
    "Advanced diagnostic equipment ensures fast and accurate test results for effective treatment decisions.",
    "Licensed pharmacists available to answer your questions and ensure safe medication management.",
    "Round-the-clock emergency response with fully equipped ambulances and trained paramedics."
  ];
  const serviceImages = [consultationImg, labImg, pharmacyImg, emergencyImg];

  const ServiceCard = ({ service, index }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        className="service-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="service-card-image-wrapper">
          <img
            src={serviceImages[index]}
            alt={service.title}
            className="service-card-bg-image"
          />
          <div className={`service-card-hover-overlay ${isHovered ? "service-card-hover-overlay-visible" : ""}`}>
            <div className="service-card-hover-content">
              <div className="service-card-hover-icon">{service.icon}</div>
              <h3 className="service-card-hover-title">{service.title}</h3>
              <p className="service-card-hover-reason">{serviceReasons[index]}</p>
            </div>
          </div>
        </div>
        <div className="service-card-info">
          <div className="service-card-icon">
            {service.icon}
          </div>
          <h3 className="service-card-title">{service.title}</h3>
          <p className="service-card-description">{service.description}</p>
        </div>
      </div>
    );
  };

  const aboutReasons = [
    "We are committed to delivering high-quality, accessible healthcare services that improve the well-being of our university community through compassionate and personalized care.",
    "We envision being the leading specialty clinic in the region, recognized for excellence in patient care, medical innovation, and community health improvement.",
    "Integrity, compassion, excellence, and innovation guide everything we do. We treat every patient with dignity and respect while maintaining the highest standards.",
    "A dedicated team of 15+ expert doctors, nurses, and healthcare professionals committed to providing comprehensive and personalized healthcare for every patient."
  ];
  const aboutImages = [doctorImg, receptionImg, consultationImg, emergencyImg];

  const AboutCard = ({ about, index }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        className="service-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="service-card-image-wrapper">
          <img
            src={aboutImages[index]}
            alt={about.title}
            className="service-card-bg-image"
          />
          <div className={`service-card-hover-overlay ${isHovered ? "service-card-hover-overlay-visible" : ""}`}>
            <div className="service-card-hover-content">
              <div className="service-card-hover-icon">{about.icon}</div>
              <h3 className="service-card-hover-title">{about.title}</h3>
              <p className="service-card-hover-reason">{aboutReasons[index]}</p>
            </div>
          </div>
        </div>
        <div className="service-card-info">
          <div className="service-card-icon">
            {about.icon}
          </div>
          <h3 className="service-card-title">{about.title}</h3>
          <p className="service-card-description">{about.description}</p>
        </div>
      </div>
    );
  };

  const contactReasons = [
    "Our phone lines are staffed with trained medical receptionists ready to assist with appointments, emergencies, and general inquiries.",
    "Send us your questions, appointment requests, or feedback anytime. Our team responds within 24 hours on business days.",
    "Our clinic is centrally located on campus with free parking, wheelchair accessibility, and clear wayfinding signage.",
    "Plan your visit during our operating hours for consultation, lab work, pharmacy services, and follow-up appointments."
  ];
  const contactImages = [mapImg, teamImg, emergencyImg, consultationImg];

  const ContactCard = ({ card, index }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        className="contact-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="contact-card-image-wrapper" onClick={() => { if (card.title === "Campus Map") setMapExpanded(true); }} style={card.title === "Campus Map" ? { cursor: "pointer" } : {}}>
          {card.title === "Campus Map" ? (
            <iframe
              title="University of Gondar Campus Map"
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d15764.5!2d37.4400266!3d12.6035!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1641f9c641277b59%3A0x70e07c8e7f3b70c8!2sUniversity%20of%20Gondar!5e0!3m2!1sen!2set!4v1700000000000!5m2!1sen!2set"
              className="contact-card-bg-image"
              style={{ border: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <img
              src={contactImages[index]}
              alt={card.title}
              className="contact-card-bg-image"
            />
          )}
          <div className={`contact-card-hover-overlay ${isHovered ? "contact-card-hover-overlay-visible" : ""}`}>
            <div className="contact-card-hover-content">
              <div className="contact-card-hover-icon">{card.icon}</div>
              <h3 className="contact-card-hover-title">{card.title}</h3>
              <p className="contact-card-hover-reason">{contactReasons[index]}</p>
            </div>
          </div>
        </div>
        <div className="contact-card-info">
          <div className="contact-card-icon">
            {card.icon}
          </div>
          <h3 className="contact-card-title">{card.title}</h3>
          <p className="contact-card-text">{card.description}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="homepage-wrapper">
      {/* ========== TOP HEADER BAR ========== */}
      <div className="top-contact-bar">
        <div className="top-contact-container">
          <div className="top-contact-left">
            <a href="tel:+25146040506" className="top-contact-item">
              <FiPhone className="top-contact-icon" />
              <span>+25146040506</span>
            </a>
            <a href="mailto:uogstudentclinic@gmail.com" className="top-contact-item">
              <FiMail className="top-contact-icon" />
              <span>uogstudentclinic@gmail.com</span>
            </a>
          </div>
          <div className="top-contact-right">
            <div className="top-contact-item">
              <FiClock className="top-contact-icon" />
              <span>Sunday-Sunday: 2AM-2PM</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========== NAVIGATION BAR ========== */}
      <nav className="main-navbar">
        <div className="navbar-container">
          <div className="navbar-brand" onClick={() => navigate("/")}>
            <img src={logo} alt="UoG student clinic Logo" className="navbar-logo" />
            <div className="navbar-title-group">
              <h1 className="navbar-title">UoG student clinic</h1>
              <span className="navbar-subtitle">Your Health, Our Priority</span>
            </div>
          </div>

          <div className="navbar-menu-desktop">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={`navbar-link ${link.isLogin ? "navbar-link-login" : ""}`}
              >
                {link.name}
              </a>
            ))}
          </div>

          <button
            className="navbar-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <HiOutlineX size={24} /> : <HiOutlineMenu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="navbar-menu-mobile">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={`navbar-link-mobile ${link.isLogin ? "navbar-link-login-mobile" : ""}`}
              >
                {link.name}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* ========== HOME SECTION ========== */}
      <section id="home" className="homepage-hero-section">
        <div className="hero-bg-pattern" />
        <div className="hero-float-orb hero-orb-1" />
        <div className="hero-float-orb hero-orb-2" />
        <div className="hero-float-orb hero-orb-3" />

        <div className="hero-content">
          <h1 className="hero-title" style={{ marginBottom: '12px' }}>
            Welcome to <span className="hero-title-highlight">UoG Student Clinic</span>
          </h1>
          <p className="hero-subtitle" style={{ marginBottom: '32px' }}>
            Providing exceptional healthcare services with compassion, expertise, and modern medical technology.
          </p>
          <OrbitHero />
        </div>
      </section>

      {/* ========== ABOUT SECTION ========== */}
      <section id="about" className="homepage-about-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">About Us</span>
            <h2 className="section-title">Caring for Your Health Since Day One</h2>
            <p className="section-description">
              UoG student clinic is dedicated to providing comprehensive healthcare services
              with a patient-centered approach.
            </p>
          </div>

          <div className="services-grid">
            {aboutItems.map((about, index) => (
              <AboutCard key={index} about={about} index={index} />
            ))}
          </div>

          <div className="about-stats">
            <div className="stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label-text">Patients Served</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">15+</span>
              <span className="stat-label-text">Expert Doctors</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">10+</span>
              <span className="stat-label-text">Departments</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">24/7</span>
              <span className="stat-label-text">Emergency Care</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========== SERVICES SECTION ========== */}
      <section id="services" className="homepage-services-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Our Services</span>
            <h2 className="section-title">Comprehensive Healthcare Solutions</h2>
            <p className="section-description">
              We offer a wide range of medical services to meet all your healthcare needs
              under one roof.
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <ServiceCard key={index} service={service} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ========== CONTACT SECTION ========== */}
      <section id="contact" className="homepage-contact-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Contact Us</span>
            <h2 className="section-title">Get in Touch With Us</h2>
            <p className="section-description">
              Have questions or need to schedule an appointment? Reach out to us through any of the channels below.
            </p>
          </div>

          <div className="contact-grid">
            {contactImageCards.map((card, index) => (
              <ContactCard key={index} card={card} index={index} />
            ))}
          </div>


        </div>
      </section>

      {/* ========== FOOTER ========== */}
      <footer className="homepage-footer">
        <div className="footer-container">
          <div className="footer-grid">
            <div className="footer-section">
              <div className="flex items-center gap-3 mb-4">
                <img src={logo} alt="UoG student clinic Logo" className="w-10 h-10 object-contain" style={{ mixBlendMode: 'multiply' }} />
                <h3 className="footer-heading">UoG student clinic</h3>
              </div>
              <p className="footer-text">
                Providing quality healthcare services with modern medical technology and experienced professionals.
              </p>
            </div>

            <div className="footer-section">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                <li><a href="#home" onClick={(e) => { e.preventDefault(); document.getElementById("home").scrollIntoView({ behavior: "smooth" }); }}>Home</a></li>
                <li><a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById("about").scrollIntoView({ behavior: "smooth" }); }}>About Us</a></li>
                <li><a href="#services" onClick={(e) => { e.preventDefault(); document.getElementById("services").scrollIntoView({ behavior: "smooth" }); }}>Services</a></li>
                <li><a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById("contact").scrollIntoView({ behavior: "smooth" }); }}>Contact Us</a></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4 className="footer-heading">Contact Us</h4>
              <div className="footer-contact">
                <div className="footer-contact-item">
                  <FiPhone className="footer-contact-icon" />
                  <span>+25146040506</span>
                </div>
                <div className="footer-contact-item">
                  <FiMail className="footer-contact-icon" />
                  <span>uogstudentclinic@gmail.com</span>
                </div>
                <div className="footer-contact-item">
                  <FiClock className="footer-contact-icon" />
                  <span>Sunday-Sunday: 2AM-2PM</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} UoG student clinic. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* ========== EXPANDED MAP MODAL ========== */}
      {mapExpanded && (
        <div className="map-modal-overlay" onClick={() => setMapExpanded(false)}>
          <div className="map-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="map-modal-close" onClick={() => setMapExpanded(false)}>
              <HiOutlineX className="w-6 h-6" />
            </button>
            <h3 className="map-modal-title">University of Gondar - Campus Map</h3>
            <iframe
              title="University of Gondar Campus Map - Expanded"
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d15764.5!2d37.4400266!3d12.6035!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1641f9c641277b59%3A0x70e07c8e7f3b70c8!2sUniversity%20of%20Gondar!5e0!3m2!1sen!2set!4v1700000000000!5m2!1sen!2set"
              className="map-modal-iframe"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href="https://www.google.com/maps/place/University+of+Gondar/@12.6035,37.4400266,14z"
              target="_blank"
              rel="noopener noreferrer"
              className="map-modal-directions"
            >
              Open in Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
