"use client";
import "./stylesheets/page.css";
import { useEffect, useRef, useState } from "react";
import Screen from "./comps/Screen";
import Directory from "./comps/Directory";
import PageContent from "./comps/PageContent";
import ProjectCarousel from "./comps/ProjectCarousel";
import ResumeViewer from "./comps/ResumeViewer";
import { SECTIONS, type Section } from "./sections";

export default function Home() {
  const mousePos = useRef({ x: 50, y: 50 });
  const [section, setSection] = useState<Section>(SECTIONS[0]);

  const ripple = useRef({
    active: false,
    size: 0,
    opacity: 0,
  });

  const defaultColor = "rgba(128,94,115,0.2)";
  const edgeColor = "rgb(253,251,212,.2)";

  const getRGB = (color: string) => {
    const match = color.match(/\d+/g);
    if (!match) return "128,94,115";
    return `${match[0]}, ${match[1]}, ${match[2]}`;
  };

  useEffect(() => {
    const container = document.getElementById("under-mouse") as HTMLDivElement;
    if (!container) return;

    const render = () => {
      const bgLayer = container.querySelector<HTMLDivElement>(".mouse-bg");
      if (!bgLayer) return;

      const gradients: string[] = [];

      let activeColor: string;
      if (mousePos.current.x <= 50) {
        activeColor = edgeColor;
      } else {
        activeColor = defaultColor;
      }

      const rippleRGB = getRGB(activeColor);
      const normalRadius = 15;
      const gradientRadius = ripple.current.active ? ripple.current.size : normalRadius;

      if (ripple.current.active) {
        gradients.push(`
          radial-gradient(
            circle at ${mousePos.current.x}% ${mousePos.current.y}%,
            rgba(${rippleRGB}, ${ripple.current.opacity}),
            transparent ${gradientRadius}%
          )
        `);
      }

      gradients.push(`
        radial-gradient(
          circle at ${mousePos.current.x}% ${mousePos.current.y}%,
          ${activeColor} 0%,
          transparent ${gradientRadius}%
        )
      `);

      bgLayer.style.background = gradients.join(",");
    };

    const mouseHandler = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mousePos.current = {
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      };
      render();
    };

    let frame = 0;

    const clickHandler = () => {
      cancelAnimationFrame(frame); // a new click replaces the ripple still running
      ripple.current = {
        active: true,
        size: 1,
        opacity: 0.8,
      };

      const animate = () => {
        ripple.current.size += 0.6;
        ripple.current.opacity -= 0.03;
        if (ripple.current.opacity > 0) {
          frame = requestAnimationFrame(animate);
        } else {
          ripple.current.active = false;
        }
        render(); // last, so the final frame puts the glow back to its normal size
      };

      animate();
    };

    render();

    document.addEventListener("pointermove", mouseHandler);
    document.addEventListener("pointerdown", clickHandler);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", mouseHandler);
      document.removeEventListener("pointerdown", clickHandler);
    };
  }, []);

  return (
    <div className="page-container">
      <div id="under-mouse" className="main-body">
        <div className="mouse-bg" />
        <Screen>
          <Directory current={section} updateSelection={setSection} />
        </Screen>
        <Screen>
          {section.kind === "projects" ? (
            <ProjectCarousel />
          ) : section.kind === "resume" ? (
            <ResumeViewer />
          ) : (
            <PageContent title={section.title} desc={section.desc ?? ""} />
          )}
        </Screen>
      </div>
    </div>
  );
}