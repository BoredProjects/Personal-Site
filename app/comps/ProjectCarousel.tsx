"use client";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import '../stylesheets/ProjectCarousel.css';
import { PROJECTS } from '../projects';

const VISIBLE = 3; // cards visible at once

export default function ProjectCarousel() {
  const [center, setCenter] = useState(0);
  const total = PROJECTS.length;

  const prev = () => setCenter((c) => (c - 1 + total) % total);
  const next = () => setCenter((c) => (c + 1) % total);

  // Determine which indices are visible and their positions
  const getSlots = () => {
    const slots: { index: number; pos: number }[] = [];
    const half = Math.floor(VISIBLE / 2);
    for (let offset = -half; offset <= half; offset++) {
      slots.push({
        index: (center + offset + total) % total,
        pos: offset,           // -1 = left, 0 = center, 1 = right
      });
    }
    return slots;
  };

  return (
    <div className="carousel-wrapper">
      <h2 className="carousel-heading">Stuff I&apos;ve Been Working On</h2>

      <div className="carousel-stage">
        {/* Left arrow */}
        <button className="carousel-arrow carousel-arrow--left" onClick={prev} aria-label="Previous project">
          &#8592;
        </button>

        {/* Cards */}
        <div className="carousel-track">
          <AnimatePresence mode="popLayout">
            {getSlots().map(({ index, pos }) => {
              const project = PROJECTS[index];
              const isCenter = pos === 0;

              return (
                <motion.a
                  key={index}
                  // Goes through /go/<slug> so the server can count the visit, then redirects
                  href={project.link ? `/go/${project.slug}` : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`project-card ${isCenter ? "project-card--active" : "project-card--side"}`}
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{
                    opacity: isCenter ? 1 : 0.45,
                    scale: isCenter ? 1 : 0.82,
                    filter: isCenter ? "none" : "blur(1.5px)",
                  }}
                  exit={{ opacity: 0, scale: 0.75 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  onClick={(e) => {
                    if (!isCenter) {
                      e.preventDefault();
                      if (pos < 0) prev(); else next();
                    } else if (!project.link) {
                      // Projects without a link yet (e.g. Prospect Miner) stay put
                      e.preventDefault();
                    }
                  }}
                >
                  {/* Top half — image */}
                  <div className="card-image-wrapper">
                    {project.image ? (
                      <img src={project.image} alt={project.title} className="card-image" />
                    ) : (
                      <div className="card-image-placeholder">
                        <span className="placeholder-icon">&#128247;</span>
                        <span className="placeholder-text">Add image URL</span>
                      </div>
                    )}
                    <div className="card-image-overlay" />
                  </div>

                  {/* Bottom half — text */}
                  <div className="card-body">
                    <h3 className="card-title">{project.title}</h3>
                    <p className="card-desc">{project.desc}</p>
                    <span className="card-cta">View Project →</span>
                  </div>
                </motion.a>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Right arrow */}
        <button className="carousel-arrow carousel-arrow--right" onClick={next} aria-label="Next project">
          &#8594;
        </button>
      </div>

      {/* Code link for the project in the middle, when it has one */}
      {PROJECTS[center].code && (
        <a
          className="carousel-code-link"
          href={PROJECTS[center].code}
          target="_blank"
          rel="noopener noreferrer"
          data-umami-event="Code viewed"
          data-umami-event-project={PROJECTS[center].title}
        >
          View code on GitHub →
        </a>
      )}

      {/* Dot indicators */}
      <div className="carousel-dots">
        {PROJECTS.map((_, i) => (
          <button
            key={i}
            className={`carousel-dot ${i === center ? "carousel-dot--active" : ""}`}
            onClick={() => setCenter(i)}
            aria-label={`Go to project ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
