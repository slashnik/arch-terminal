import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import bannerBg from "./assets/Banner3.png";
import nikAvatar from "./assets/Avatar.png";

const archLogo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'><path d='M12 2C11.12 4.15 10.58 5.56 9.6 7.67C10.2 8.31 10.94 9.05 12.14 9.89C10.85 9.36 9.97 8.83 9.31 8.27C8.05 10.9 6.08 14.65 2.08 21.84C5.22 20.03 7.66 18.91 9.93 18.49C9.83 18.07 9.78 17.61 9.78 17.13L9.79 17.03C9.84 15.05 10.87 13.52 12.09 13.62C13.31 13.73 14.26 15.42 14.21 17.4C14.2 17.77 14.16 18.13 14.08 18.46C16.33 18.9 18.74 20.01 21.84 21.8C21.23 20.67 20.68 19.66 20.16 18.7C19.34 18.06 18.48 17.24 16.73 16.34C17.93 16.65 18.79 17.01 19.46 17.41C14.17 7.56 13.74 6.24 12 2Z'/></svg>"
  );

const links = [
  { label: "GitHub", detail: "Code & projects", href: "https://github.com/slashnik" },
  { label: "Instagram", detail: "Photos & updates", href: "https://instagram.com" },
  { label: "YouTube", detail: "Videos", href: "https://www.youtube.com/@slashnik-ey" },
  { label: "Steam", detail: "My Steam profile", href: "https://steamcommunity.com/id/slashnik-ey/" },
  { label: "Contact", detail: "Say hello", href: "mailto:durunda735@proton.me" },
];

const taskbarApps = [
  { icon: "GH", label: "GitHub", href: "https://github.com/slashnik" },
  { icon: "ST", label: "Steam", href: "https://steamcommunity.com/id/slashnik-ey/" },
  { icon: "GV", label: "GameVox", href: "https://gamevox.com/join/DDTE-3348" },
];

const workspaces = Array.from({ length: 4 }, (_, i) => i + 1);

export default function App() {
  const screenRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [time, setTime] = useState("");
  const [activeWorkspace, setActiveWorkspace] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  // Draggable window position state
  const [windowPos, setWindowPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const updateScrollProgress = () => {
    const el = contentRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollPercent(0);
      return;
    }
    setScrollPercent(Math.round((el.scrollTop / maxScroll) * 100));
  };

  const handleScroll = (direction: "up" | "down") => {
    const amount = direction === "up" ? -160 : 160;
    const contentEl = contentRef.current;
    const screenEl = screenRef.current;
    if (contentEl && contentEl.scrollHeight - contentEl.clientHeight > 0) {
      contentEl.scrollBy({ top: amount, behavior: "smooth" });
    } else if (screenEl && screenEl.scrollHeight - screenEl.clientHeight > 0) {
      screenEl.scrollBy({ top: amount, behavior: "smooth" });
    } else {
      window.scrollBy({ top: amount, behavior: "smooth" });
    }
  };

  const handleTrackClick = (e: React.MouseEvent) => {
    const el = contentRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const maxScroll = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
  };

  // Drag handlers for ~/links window bar
  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    setIsDragging(true);
    dragOffset.current = {
      x: e.clientX - windowPos.x,
      y: e.clientY - windowPos.y,
    };
  };

  useEffect(() => {
    if (!isDragging) return;
    const onPointerMove = (e: PointerEvent) => {
      setWindowPos({
        x: e.clientX - dragOffset.current.x,
        y: e.clientY - dragOffset.current.y,
      });
    };
    const onPointerUp = () => {
      setIsDragging(false);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isDragging]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === "q" || e.key === "ArrowUp") {
        e.preventDefault();
        handleScroll("up");
      } else if (key === "e" || e.key === "ArrowDown") {
        e.preventDefault();
        handleScroll("down");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return React.createElement(
    "main",
    {
      ref: screenRef,
      className: "screen crt",
      style: {
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.45)), url("${bannerBg}")`,
      },
    },
    React.createElement(
      "header",
      { className: "arch-topbar" },
      React.createElement(
        "div",
        { className: "topbar-left" },
        React.createElement(
          "span",
          { className: "arch-logo", title: "Arch Linux" },
          React.createElement("img", { src: archLogo, alt: "Arch Linux" })
        ),
        React.createElement(
          "div",
          { className: "workspaces" },
          workspaces.map((ws) =>
            React.createElement(
              "button",
              {
                key: ws,
                type: "button",
                className: `ws-btn ${activeWorkspace === ws ? "active" : ""}`,
                onClick: () => setActiveWorkspace(ws),
              },
              ws
            )
          )
        ),
        React.createElement("span", { className: "active-window" }, "alacritty — ~/links")
      ),
      React.createElement(
        "div",
        { className: "topbar-center" },
        React.createElement("span", { className: "topbar-clock" }, time || "00:00:00")
      ),
      React.createElement(
        "div",
        { className: "topbar-right" },
        React.createElement("span", { className: "sys-pill" }, "CPU 14%"),
        React.createElement("span", { className: "sys-pill" }, "RAM 3.2G"),
        React.createElement("span", { className: "sys-pill net-pill" }, "NET UP")
      )
    ),
    React.createElement(
      "div",
      { className: "desktop-grid" },
      !isMinimized &&
        React.createElement(
          "div",
          {
            className: `crt-bezel ${isDragging ? "dragging" : ""}`,
            style: {
              transform: `translate(${windowPos.x}px, ${windowPos.y}px)`,
            },
          },
          React.createElement(
            "section",
            { className: "card" },
            React.createElement(
              "header",
              {
                className: "window-bar draggable-bar",
                onPointerDown: handleDragStart,
                onDoubleClick: () => setWindowPos({ x: 0, y: 0 }),
                title: "Drag to move window • Double-click to center",
              },
              React.createElement(
                "span",
                { className: "dots", "aria-hidden": "true" },
                React.createElement("i", null),
                React.createElement("i", null),
                React.createElement("i", null)
              ),
              React.createElement("span", null, "~/links"),
              React.createElement("span", { className: "bar-right" }, "arch btw")
            ),
            React.createElement(
              "div",
              {
                className: "content",
                ref: contentRef,
                onScroll: updateScrollProgress,
              },
              React.createElement("div", {
                className: "avatar",
                "aria-label": "Nik Avatar Profile Picture",
                style: { backgroundImage: `url("${nikAvatar}")` },
              }),
              React.createElement("p", { className: "eyebrow" }, "USER PROFILE"),
              React.createElement("h1", null, "Nikita", React.createElement("span", null, "@arch")),
              React.createElement("p", { className: "bio" }, "Designer, developer, and Linux enjoyer."),
              React.createElement(
                "nav",
                { className: "links", "aria-label": "My links" },
                links.map((link, index) => {
                  const isExternal = link.href.startsWith("https://");
                  return React.createElement(
                    "a",
                    {
                      className: "link-card",
                      href: link.href,
                      key: link.label,
                      target: isExternal ? "_blank" : undefined,
                      rel: isExternal ? "noreferrer" : undefined,
                      style: { animationDelay: `${index * 80}ms` },
                    },
                    React.createElement("span", { className: "link-icon", "aria-hidden": "true" }, "↗"),
                    React.createElement(
                      "span",
                      { className: "link-copy" },
                      React.createElement("strong", null, link.label),
                      React.createElement("small", null, link.detail)
                    ),
                    React.createElement("span", { className: "link-arrow", "aria-hidden": "true" }, "→")
                  );
                })
              ),
              React.createElement(
                "footer",
                null,
                React.createElement("span", { className: "status-dot" }),
                React.createElement("span", null, "SYSTEM ONLINE"),
                React.createElement("span", { className: "footer-right" }, "powered by Linux")
              )
            )
          )
        ),
      React.createElement(
        "aside",
        { className: "scroll-window-bezel", "aria-label": "Scroll Controller Window" },
        React.createElement(
          "div",
          { className: "scroll-window" },
          React.createElement(
            "header",
            { className: "window-bar mini-bar" },
            React.createElement(
              "span",
              { className: "dots", "aria-hidden": "true" },
              React.createElement("i", null),
              React.createElement("i", null)
            ),
            React.createElement("span", null, "~/wheel"),
            React.createElement("span", { className: "bar-right" }, `${scrollPercent}%`)
          ),
          React.createElement(
            "div",
            { className: "wheel-body" },
            React.createElement(
              "button",
              {
                type: "button",
                className: "wheel-btn",
                onClick: () => handleScroll("up"),
                title: "Scroll up (Q or Up Arrow)",
                "aria-label": "Scroll up",
              },
              "▲ ",
              React.createElement("kbd", null, "Q")
            ),
            React.createElement(
              "div",
              {
                className: "wheel-track",
                onClick: handleTrackClick,
                title: "Click anywhere on wheel track to jump",
              },
              React.createElement("div", { className: "wheel-ridges" }),
              React.createElement("div", {
                className: "wheel-thumb",
                style: { top: `${Math.min(76, scrollPercent * 0.76)}%` },
              })
            ),
            React.createElement(
              "button",
              {
                type: "button",
                className: "wheel-btn",
                onClick: () => handleScroll("down"),
                title: "Scroll down (E or Down Arrow)",
                "aria-label": "Scroll down",
              },
              "▼ ",
              React.createElement("kbd", null, "E")
            )
          )
        )
      )
    ),
    React.createElement(
      "nav",
      { className: "arch-taskbar", "aria-label": "Desktop Taskbar" },
      React.createElement(
        "button",
        {
          type: "button",
          className: `task-item ${!isMinimized ? "running" : ""}`,
          onClick: () => setIsMinimized((prev) => !prev),
          title: "Toggle Terminal Window",
        },
        React.createElement("span", { className: "task-icon" }, ">"),
        React.createElement("span", { className: "task-label" }, "Terminal")
      ),
      taskbarApps.map((app) =>
        React.createElement(
          "a",
          {
            key: app.label,
            className: "task-item",
            href: app.href,
            target: "_blank",
            rel: "noreferrer",
            title: app.label,
          },
          React.createElement("span", { className: "task-icon" }, app.icon),
          React.createElement("span", { className: "task-label" }, app.label)
        )
      )
    ),
    React.createElement("div", { className: "scanlines", "aria-hidden": "true" })
  );
}
