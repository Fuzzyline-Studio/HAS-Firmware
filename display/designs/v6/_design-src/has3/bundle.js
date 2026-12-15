(() => {
  const FRAME_COLORS = {
    amber: {
      main: "#FFC300",
      dim: "rgba(255,195,0,.28)",
      ink: "rgba(255,195,0,.55)"
    },
    crimson: {
      main: "#A80606",
      dim: "rgba(168,6,6,.32)",
      ink: "rgba(255,60,60,.55)"
    },
    violet: {
      main: "#A53BFF",
      dim: "rgba(165,59,255,.30)",
      ink: "rgba(165,59,255,.55)"
    },
    green: {
      main: "#3BFF72",
      dim: "rgba(59,255,114,.28)",
      ink: "rgba(59,255,114,.55)"
    },
    white: {
      main: "#FFFFFF",
      dim: "rgba(255,255,255,.30)",
      ink: "rgba(255,255,255,.55)"
    },
    red: {
      main: "#FF0044",
      dim: "rgba(255,0,68,.32)",
      ink: "rgba(255,0,68,.55)"
    },
    cyan: {
      main: "#3BD8FF",
      dim: "rgba(59,216,255,.30)",
      ink: "rgba(59,216,255,.55)"
    }
  };
  function CyberFrame({
    w = 800,
    h = 480,
    variant = "white",
    intensity = "full"
  }) {
    const c = FRAME_COLORS[variant] || FRAME_COLORS.white;
    const full = intensity !== "light";
    const S = 1;
    const CB = 56;
    const NS = 120;
    const NH = 18;
    const CW = 34;
    const CS = 12;
    const cx = w / 2;
    const topNotch = `M ${cx - NS} 0 L ${cx - NS / 2} 0 L ${cx - NS / 3} ${NH} L ${cx + NS / 3} ${NH} L ${cx + NS / 2} 0 L ${cx + NS} 0`;
    const botNotch = `M ${cx - NS} ${h} L ${cx - NS / 2} ${h} L ${cx - NS / 3} ${h - NH} L ${cx + NS / 3} ${h - NH} L ${cx + NS / 2} ${h} L ${cx + NS} ${h}`;
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: `0 0 ${w} ${h}`,
        width: w,
        height: h,
        style: {
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 30
        },
        xmlns: "http://www.w3.org/2000/svg"
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(
        "filter",
        {
          id: `glow-${variant}`,
          x: "-10%",
          y: "-10%",
          width: "120%",
          height: "120%"
        },
        /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "1.6", result: "b" }),
        /* @__PURE__ */ React.createElement("feMerge", null, /* @__PURE__ */ React.createElement("feMergeNode", { in: "b" }), /* @__PURE__ */ React.createElement("feMergeNode", { in: "SourceGraphic" }))
      )),
      /* @__PURE__ */ React.createElement(
        "g",
        {
          stroke: c.main,
          fill: "none",
          strokeLinecap: "square",
          strokeLinejoin: "miter",
          filter: `url(#glow-${variant})`
        },
        /* @__PURE__ */ React.createElement(
          "rect",
          {
            x: S,
            y: S,
            width: w - 2 * S,
            height: h - 2 * S,
            strokeWidth: 2
          }
        ),
        /* @__PURE__ */ React.createElement("path", { d: `M 0 ${CB} L 0 14 L 14 0 L ${CB} 0`, strokeWidth: 3 }),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M 8 ${CB - 8} L 8 18 L 18 8 L ${CB - 8} 8`,
            strokeWidth: 1,
            opacity: ".7"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w - CB} 0 L ${w - 14} 0 L ${w} 14 L ${w} ${CB}`,
            strokeWidth: 3
          }
        ),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w - CB + 8} 8 L ${w - 18} 8 L ${w - 8} 18 L ${w - 8} ${CB - 8}`,
            strokeWidth: 1,
            opacity: ".7"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M 0 ${h - CB} L 0 ${h - 14} L 14 ${h} L ${CB} ${h}`,
            strokeWidth: 3
          }
        ),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M 8 ${h - CB + 8} L 8 ${h - 18} L 18 ${h - 8} L ${CB - 8} ${h - 8}`,
            strokeWidth: 1,
            opacity: ".7"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w - CB} ${h} L ${w - 14} ${h} L ${w} ${h - 14} L ${w} ${h - CB}`,
            strokeWidth: 3
          }
        ),
        /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w - CB + 8} ${h - 8} L ${w - 18} ${h - 8} L ${w - 8} ${h - 18} L ${w - 8} ${h - CB + 8}`,
            strokeWidth: 1,
            opacity: ".7"
          }
        ),
        /* @__PURE__ */ React.createElement("path", { d: topNotch, strokeWidth: 2 }),
        /* @__PURE__ */ React.createElement("path", { d: botNotch, strokeWidth: 2 }),
        full && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("g", { opacity: ".9" }, [0, 1, 2].map((i) => /* @__PURE__ */ React.createElement(
          "path",
          {
            key: `ct${i}`,
            d: `M ${cx - CW} ${NH + 14 + i * CS} L ${cx} ${NH + 14 + i * CS + 10} L ${cx + CW} ${NH + 14 + i * CS}`,
            strokeWidth: 2,
            opacity: 1 - i * 0.28
          }
        ))), /* @__PURE__ */ React.createElement("g", { opacity: ".85" }, [0, 1, 2].map((i) => /* @__PURE__ */ React.createElement(
          "path",
          {
            key: `cb${i}`,
            d: `M ${cx - CW} ${h - NH - 14 - i * CS} L ${cx} ${h - NH - 14 - i * CS - 10} L ${cx + CW} ${h - NH - 14 - i * CS}`,
            strokeWidth: 2,
            opacity: 1 - i * 0.28
          }
        ))), /* @__PURE__ */ React.createElement(
          "g",
          {
            opacity: ".55",
            transform: `translate(${w * 0.16}, ${h / 2 - 16})`
          },
          [0, 1, 2].map((i) => /* @__PURE__ */ React.createElement(
            "path",
            {
              key: `lc${i}`,
              d: `M ${-10 - i * 8} -14 L ${0 - i * 8} 0 L ${-10 - i * 8} 14`,
              strokeWidth: 2,
              opacity: 1 - i * 0.3
            }
          ))
        ), /* @__PURE__ */ React.createElement(
          "g",
          {
            opacity: ".55",
            transform: `translate(${w * 0.84}, ${h / 2 - 16})`
          },
          [0, 1, 2].map((i) => /* @__PURE__ */ React.createElement(
            "path",
            {
              key: `rc${i}`,
              d: `M ${10 + i * 8} -14 L ${0 + i * 8} 0 L ${10 + i * 8} 14`,
              strokeWidth: 2,
              opacity: 1 - i * 0.3
            }
          ))
        ), /* @__PURE__ */ React.createElement("g", { strokeWidth: 1.2, opacity: ".45", stroke: c.ink }, /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M 0 ${h * 0.28} L ${w * 0.12} ${h * 0.28} L ${w * 0.18} ${h * 0.22} L ${w * 0.28} ${h * 0.22}`
          }
        ), /* @__PURE__ */ React.createElement("path", { d: `M ${w * 0.06} ${h * 0.38} L ${w * 0.14} ${h * 0.38}` }), /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w * 0.04} ${h * 0.46} L ${w * 0.16} ${h * 0.46} L ${w * 0.22} ${h * 0.4}`
          }
        )), /* @__PURE__ */ React.createElement("g", { strokeWidth: 1.2, opacity: ".45", stroke: c.ink }, /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w} ${h * 0.72} L ${w * 0.88} ${h * 0.72} L ${w * 0.82} ${h * 0.78} L ${w * 0.72} ${h * 0.78}`
          }
        ), /* @__PURE__ */ React.createElement("path", { d: `M ${w * 0.94} ${h * 0.62} L ${w * 0.86} ${h * 0.62}` }), /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w * 0.96} ${h * 0.54} L ${w * 0.84} ${h * 0.54} L ${w * 0.78} ${h * 0.6}`
          }
        )), /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w * 0.62} ${NH + 4} L ${w * 0.72} ${h * 0.18} L ${w - CB - 8} ${h * 0.18}`,
            strokeWidth: 1.4,
            opacity: ".55"
          }
        ), /* @__PURE__ */ React.createElement(
          "path",
          {
            d: `M ${w * 0.38} ${h - NH - 4} L ${w * 0.28} ${h * 0.82} L ${CB + 8} ${h * 0.82}`,
            strokeWidth: 1.4,
            opacity: ".55"
          }
        ), /* @__PURE__ */ React.createElement("g", { opacity: ".65", strokeWidth: 1.2 }, [0, 1, 2, 3, 4, 5, 6].map((i) => /* @__PURE__ */ React.createElement(
          "line",
          {
            key: `tr${i}`,
            x1: w - 4,
            y1: h * 0.3 + i * 16,
            x2: w - (i % 3 === 0 ? 14 : 8),
            y2: h * 0.3 + i * 16
          }
        ))), /* @__PURE__ */ React.createElement(
          "text",
          {
            x: w - 48,
            y: h * 0.46,
            fill: c.main,
            style: {
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: 10,
              letterSpacing: ".15em"
            },
            opacity: ".85"
          },
          "148"
        ), /* @__PURE__ */ React.createElement("g", { opacity: ".6", fill: c.main, stroke: "none" }, /* @__PURE__ */ React.createElement("rect", { x: 22, y: h - 22, width: 6, height: 6 }), /* @__PURE__ */ React.createElement("rect", { x: 32, y: h - 22, width: 3, height: 6 }), /* @__PURE__ */ React.createElement("rect", { x: w - 28, y: 22, width: 6, height: 6 }), /* @__PURE__ */ React.createElement("rect", { x: w - 36, y: 22, width: 3, height: 6 })))
      )
    );
  }
  window.CyberFrame = CyberFrame;
  function CrashLayer() {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 40,
          overflow: "hidden",
          mixBlendMode: "screen"
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "crash-flicker",
          style: {
            position: "absolute",
            left: 0,
            right: 0,
            height: 2,
            background: "rgba(255,255,255,.35)",
            mixBlendMode: "overlay"
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "crash-tear",
          style: {
            position: "absolute",
            left: 0,
            right: 0,
            height: 10,
            background: "linear-gradient(90deg, rgba(255,0,68,.18), transparent 30%, transparent 70%, rgba(0,229,255,.18))"
          }
        }
      )
    );
  }
  window.CrashLayer = CrashLayer;
  function GlitchText({
    children,
    color = "#fff",
    size = 32,
    weight = 700,
    family = "'Chakra Petch',sans-serif",
    letterSpacing = ".02em",
    split = 1.5,
    style = {}
  }) {
    const base = {
      position: "relative",
      display: "inline-block",
      fontFamily: family,
      fontWeight: weight,
      fontSize: size,
      letterSpacing,
      color,
      ...style
    };
    const layer = {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      mixBlendMode: "screen"
    };
    return /* @__PURE__ */ React.createElement("span", { style: base }, /* @__PURE__ */ React.createElement(
      "span",
      {
        style: {
          ...layer,
          color: "#FF0044",
          transform: `translate(-${split}px, 0)`,
          opacity: 0.75
        }
      },
      children
    ), /* @__PURE__ */ React.createElement(
      "span",
      {
        style: {
          ...layer,
          color: "#00E5FF",
          transform: `translate(${split}px, 0)`,
          opacity: 0.75
        }
      },
      children
    ), /* @__PURE__ */ React.createElement("span", { style: { position: "relative", left: 0, top: 0 } }, children));
  }
  window.GlitchText = GlitchText;
  function DeviceLabel({
    en,
    ko,
    id,
    variant = "white",
    side = "left",
    w = 800,
    lang = "ko"
  }) {
    const EN = lang === "en";
    const c = FRAME_COLORS[variant] || FRAME_COLORS.white;
    const width = 260;
    const height = 58;
    const x = side === "left" ? 72 : w - 72 - width;
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 46,
          left: x,
          width,
          height,
          zIndex: 36,
          background: "rgba(0,0,0,.72)",
          border: `1px solid ${c.main}`,
          boxShadow: `0 0 14px ${c.dim}, inset 0 0 8px ${c.dim}`,
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          fontFamily: "'Chakra Petch',sans-serif"
        }
      },
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            top: -1,
            left: -1,
            width: 8,
            height: 8,
            borderTop: `2px solid ${c.main}`,
            borderLeft: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            top: -1,
            right: -1,
            width: 8,
            height: 8,
            borderTop: `2px solid ${c.main}`,
            borderRight: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            bottom: -1,
            left: -1,
            width: 8,
            height: 8,
            borderBottom: `2px solid ${c.main}`,
            borderLeft: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            bottom: -1,
            right: -1,
            width: 8,
            height: 8,
            borderBottom: `2px solid ${c.main}`,
            borderRight: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            width: 8,
            height: 8,
            background: c.main,
            boxShadow: `0 0 8px ${c.main}`,
            marginRight: 10,
            animation: "pulse-dot 1.4s steps(4,end) infinite"
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            lineHeight: 1.05,
            flex: 1
          }
        },
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: {
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: 9,
              color: c.main,
              letterSpacing: ".35em",
              textTransform: "uppercase"
            }
          },
          EN ? "EN \xB7 " + id : en
        ),
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: {
              fontFamily: "'Chakra Petch','Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: "#fff",
              letterSpacing: ".04em",
              marginTop: 4
            }
          },
          EN ? en : ko
        )
      )
    );
  }
  window.DeviceLabel = DeviceLabel;
  function BottomHint({
    children,
    variant = "white",
    w = 800,
    label = "INFO",
    bottom = 64,
    height = 68
  }) {
    const c = FRAME_COLORS[variant] || FRAME_COLORS.white;
    const narrow = w <= 520;
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          left: narrow ? 40 : 72,
          right: narrow ? 40 : 72,
          bottom,
          height,
          zIndex: 36,
          background: "rgba(0,0,0,.82)",
          border: `1px solid ${c.main}`,
          boxShadow: `0 0 12px ${c.dim}, inset 0 0 8px ${c.dim}`,
          display: "flex",
          alignItems: "center",
          padding: narrow ? "0 10px" : "0 16px"
        }
      },
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            top: -1,
            left: -1,
            width: 8,
            height: 8,
            borderTop: `2px solid ${c.main}`,
            borderLeft: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            top: -1,
            right: -1,
            width: 8,
            height: 8,
            borderTop: `2px solid ${c.main}`,
            borderRight: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            bottom: -1,
            left: -1,
            width: 8,
            height: 8,
            borderBottom: `2px solid ${c.main}`,
            borderLeft: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            bottom: -1,
            right: -1,
            width: 8,
            height: 8,
            borderBottom: `2px solid ${c.main}`,
            borderRight: `2px solid ${c.main}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            flex: 1,
            textAlign: "center",
            fontFamily: "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 32,
            color: "#fff",
            letterSpacing: ".02em",
            whiteSpace: "nowrap",
            overflow: "visible"
          }
        },
        children
      )
    );
  }
  window.BottomHint = BottomHint;
  function Screen({
    w = 800,
    h = 480,
    variant = "white",
    intensity = "full",
    crash = "subtle",
    bg = "#000",
    decor = "auto",
    children,
    style = {}
  }) {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "relative",
          width: w,
          height: h,
          background: bg,
          overflow: "hidden",
          fontFamily: "'Noto Sans KR', sans-serif",
          color: "#fff",
          ...style
        }
      },
      /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", inset: 0, zIndex: 10 } }, children),
      /* @__PURE__ */ React.createElement(CyberFrame, { w, h, variant, intensity }),
      decor !== "off" && /* @__PURE__ */ React.createElement(
        BrokenDecor,
        {
          w,
          h,
          variant,
          seed: `${w}-${h}-${variant}`
        }
      ),
      crash !== "off" && /* @__PURE__ */ React.createElement(CrashLayer, { intensity: crash })
    );
  }
  window.Screen = Screen;
  (function() {
    const PALETTE = {
      amber: "rgba(255,195,0,VAR)",
      crimson: "rgba(168,6,6,VAR)",
      violet: "rgba(165,59,255,VAR)",
      green: "rgba(59,255,114,VAR)",
      white: "rgba(255,255,255,VAR)",
      red: "rgba(255,0,68,VAR)"
    };
    const BANK = [
      "0xDEAD\xB7BEEF\xB7\xB7FAULT",
      "SEG#04\xB7\xB7PAGE\xB7MISS",
      "MEM://rite.core/0x7F",
      "ERR_NULL_OFFERING",
      "SYS.KR\xB7\xB7\uCF54\uC5B4\xB7\uACB0\uC190",
      "TRACE\xB7\xB7\u258D\u258C\u258D\xB7\xB7LOST",
      "CHK\u259E87A1\xB7\xB7\u259E\u2588\u2591\xB7OK",
      "NODE//\u25A0\u25A0\u25A0\u258C\xB7\xB7DRIFT",
      "LINK\xB7\xB789%\xB7\xB7\xB7\u259A\u259A",
      "HEAP\xB70xC0FFEE\xB7\xB7FREE",
      "RITE.LOG\xB7\xB7EOF",
      "GRID\xB7\xB7\u2580\u2584\xB7\xB7SYNC",
      "UID\xB7\xB77F-03-\u2588-??",
      "\uD68C\uB85C\xB7\uBBF8\uC815\uC758\xB70x1F",
      "\uBC84\uD37C\xB7\uC190\uC0C1\xB7\xB7RECOV",
      "WATCHDOG\xB7\xB7KICK\xB73",
      "STACK\xB7\xB7\u258COVERFLOW",
      "CIPHER\xB7\xB7\u2591\u2591\u2591\xB7\xB7SOLVE",
      "CELL\xB7EMPTY\xB7\xB7\u25A1\u25A1\u25A1\u25A1",
      "SOUL//0x00\xB7PASS",
      "SIGIL\xB7\u2588\xB7MATCHED",
      "PKT\xB7DROP\xB7\xB712/400",
      "FS://altar/\u25A0/read",
      "IRQ\xB77\xB7\xB7MASKED",
      "NIL\xB7REF\xB7\xB7EXPECT",
      "PHASE\xB7LOCK\xB7\xB7OK",
      "\u259E\u259E\u259E\xB7NO SIGNAL\xB7\u259E\u259E\u259E"
    ];
    function mulberry32(a) {
      return function() {
        let t = a += 1831565813;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    function seedFrom(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }
    function BrokenDecor2({ w, h, variant = "white", seed = "0" }) {
      const picks = React.useMemo(() => {
        const rand = mulberry32(seedFrom(seed));
        const out = [];
        for (let i = 0; i < 6; i++) {
          out.push(BANK[Math.floor(rand() * BANK.length)]);
        }
        return out;
      }, [seed]);
      const color = PALETTE[variant] || PALETTE.white;
      const portrait = h > w;
      const S = Math.min(w, h);
      const fs = Math.max(8, Math.round(S * 0.022));
      const fs2 = Math.max(7, fs - 2);
      const fs3 = Math.max(7, fs - 1);
      const base = {
        position: "absolute",
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: ".28em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: color.replace("VAR", "0.55"),
        textShadow: `0 0 6px ${color.replace("VAR", "0.35")}`,
        pointerEvents: "none",
        mixBlendMode: "screen"
      };
      const opA = portrait ? 0.24 : 0.22;
      const opB = portrait ? 0.18 : 0.17;
      const items = portrait ? [
        // PORTRAIT (e.g. 480×800)
        {
          cls: "brk",
          style: {
            ...base,
            top: 74,
            left: 18,
            fontSize: fs,
            "--brk-op": opA
          }
        },
        {
          cls: "brk-b",
          style: {
            ...base,
            top: 96,
            left: 18,
            fontSize: fs2,
            "--brk-op": opB,
            letterSpacing: ".22em"
          }
        },
        {
          cls: "brk-tear",
          style: {
            ...base,
            top: 118,
            right: 18,
            fontSize: fs3,
            "--brk-op": opA,
            textAlign: "right"
          }
        },
        {
          cls: "brk-b",
          style: {
            ...base,
            top: h / 2 - 8,
            left: 14,
            fontSize: fs2,
            "--brk-op": opB,
            writingMode: "vertical-rl",
            letterSpacing: ".18em"
          }
        },
        {
          cls: "brk",
          style: {
            ...base,
            top: h / 2 + 60,
            right: 14,
            fontSize: fs2,
            "--brk-op": opA,
            writingMode: "vertical-rl",
            letterSpacing: ".18em"
          }
        }
      ] : [
        // LANDSCAPE (e.g. 800×480)
        {
          cls: "brk",
          style: {
            ...base,
            top: 84,
            left: 20,
            fontSize: fs,
            "--brk-op": opA
          }
        },
        {
          cls: "brk-b",
          style: {
            ...base,
            top: 104,
            left: 20,
            fontSize: fs2,
            "--brk-op": opB,
            letterSpacing: ".22em"
          }
        },
        {
          cls: "brk-tear",
          style: {
            ...base,
            top: 92,
            right: 20,
            fontSize: fs3,
            "--brk-op": opA,
            textAlign: "right"
          }
        },
        {
          cls: "brk-b",
          style: {
            ...base,
            top: h / 2 - 8,
            left: 10,
            fontSize: fs2,
            "--brk-op": opB * 0.85,
            writingMode: "vertical-rl",
            letterSpacing: ".18em"
          }
        },
        {
          cls: "brk",
          style: {
            ...base,
            top: h / 2 - 20,
            right: 10,
            fontSize: fs2,
            "--brk-op": opA * 0.8,
            writingMode: "vertical-rl",
            letterSpacing: ".18em"
          }
        }
      ];
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            inset: 0,
            zIndex: 34,
            pointerEvents: "none"
          }
        },
        items.map((it, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: it.cls, style: it.style }, picks[i]))
      );
    }
    window.BrokenDecor = BrokenDecor2;
  })();
  function NumSlot({
    value,
    digits = 2,
    // 슬롯 개수 (최대 자리수)
    slotW = 120,
    // 슬롯 폭
    slotH = 180,
    // 슬롯 높이
    gap = 0,
    // 슬롯 사이 간격
    color = "#fff",
    glow,
    // textShadow
    align = "right",
    // 'right' | 'left' | 'center' | 'center-shrink'
    valign = "center",
    // 'center' | 'bottom'
    halign = "center",
    // 'center' | 'left' | 'right'  — 슬롯 내부 글리프 수평 정렬
    blank = "hide",
    // 'hide' | 'zero' | 'dim'
    showGuides = false,
    style = {},
    digitStyle = {},
    slotBg = "transparent"
  }) {
    const str = String(Math.max(0, Math.floor(Number(value) || 0)));
    const raw = str.split("");
    const totalW = digits * slotW + (digits - 1) * gap;
    const slotAlignY = valign === "bottom" ? "flex-end" : "center";
    const slotAlignX = halign === "left" ? "flex-start" : halign === "right" ? "flex-end" : "center";
    if (align === "center-shrink") {
      const usedW = raw.length * slotW + Math.max(0, raw.length - 1) * gap;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            display: "inline-flex",
            width: totalW,
            height: slotH,
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
            ...style
          }
        },
        showGuides && /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              outline: "1px dashed rgba(255,195,0,.25)",
              pointerEvents: "none"
            }
          },
          /* @__PURE__ */ React.createElement(
            "span",
            {
              style: {
                position: "absolute",
                top: 2,
                left: 4,
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 8,
                color: "rgba(255,195,0,.6)",
                letterSpacing: ".15em"
              }
            },
            "RAIL \xB7 ",
            digits,
            "D \xB7 SHRINK"
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: { display: "inline-flex", gap, width: usedW, height: slotH }
          },
          raw.map((d, i) => /* @__PURE__ */ React.createElement(
            "div",
            {
              key: i,
              style: {
                position: "relative",
                width: slotW,
                height: slotH,
                background: slotBg,
                outline: showGuides ? "1px dashed rgba(255,255,255,.28)" : "none",
                display: "flex",
                alignItems: slotAlignY,
                justifyContent: slotAlignX,
                overflow: "hidden"
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  fontFamily: "'Chakra Petch', sans-serif",
                  fontWeight: 700,
                  fontSize: Math.round(slotH * 0.92),
                  color,
                  textShadow: glow,
                  letterSpacing: 0,
                  fontVariantNumeric: "tabular-nums",
                  ...digitStyle
                }
              },
              d
            )
          ))
        )
      );
    }
    let cells = [];
    if (align === "right") {
      const pad = Math.max(0, digits - raw.length);
      for (let i = 0; i < pad; i++) cells.push(null);
      for (const d of raw) cells.push(d);
    } else if (align === "left") {
      for (const d of raw) cells.push(d);
      const pad = Math.max(0, digits - raw.length);
      for (let i = 0; i < pad; i++) cells.push(null);
    } else {
      const pad = Math.max(0, digits - raw.length);
      const padL = Math.floor(pad / 2);
      const padR = pad - padL;
      for (let i = 0; i < padL; i++) cells.push(null);
      for (const d of raw) cells.push(d);
      for (let i = 0; i < padR; i++) cells.push(null);
    }
    if (cells.length > digits) {
      cells = cells.slice(cells.length - digits);
    }
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          display: "inline-flex",
          width: totalW,
          height: slotH,
          gap,
          lineHeight: 1,
          ...style
        }
      },
      cells.map((d, i) => {
        const isBlank = d === null;
        let shown = d;
        let opacity = 1;
        if (isBlank) {
          if (blank === "zero") {
            shown = "0";
            opacity = 0.25;
          } else if (blank === "dim") {
            shown = "0";
            opacity = 0.15;
          } else {
            shown = "";
            opacity = 0;
          }
        }
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: i,
            style: {
              position: "relative",
              width: slotW,
              height: slotH,
              background: slotBg,
              outline: showGuides ? "1px dashed rgba(255,255,255,.18)" : "none",
              display: "flex",
              alignItems: slotAlignY,
              justifyContent: slotAlignX,
              overflow: "hidden"
            }
          },
          showGuides && /* @__PURE__ */ React.createElement(
            "span",
            {
              style: {
                position: "absolute",
                top: 2,
                left: 4,
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 8,
                color: "rgba(255,255,255,.35)",
                letterSpacing: ".15em"
              }
            },
            "D",
            digits - i
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                fontFamily: "'Chakra Petch', sans-serif",
                fontWeight: 700,
                fontSize: Math.round(slotH * 0.92),
                color,
                textShadow: glow,
                opacity,
                letterSpacing: 0,
                fontVariantNumeric: "tabular-nums",
                ...digitStyle
              }
            },
            shown
          )
        );
      })
    );
  }
  function NumSep({
    ch = "/",
    slotW = 60,
    slotH = 180,
    color = "#555",
    style = {},
    size
  }) {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          width: slotW,
          height: slotH,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Chakra Petch', sans-serif",
          fontWeight: 700,
          fontSize: size || Math.round(slotH * 0.7),
          color,
          lineHeight: 1,
          ...style
        }
      },
      ch
    );
  }
  function NumCounter({
    value,
    max,
    valueDigits = 2,
    maxDigits = 2,
    slotW = 100,
    slotH = 160,
    gap = 0,
    sepGap = 20,
    color = "#fff",
    maxColor,
    glow,
    sepChar = "/",
    align = "right",
    blank = "hide",
    showGuides = false,
    showMax = true
  }) {
    return /* @__PURE__ */ React.createElement("div", { style: { display: "inline-flex", alignItems: "center" } }, /* @__PURE__ */ React.createElement(
      NumSlot,
      {
        value,
        digits: valueDigits,
        slotW,
        slotH,
        gap,
        color,
        glow,
        align,
        blank,
        showGuides
      }
    ), showMax && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
      NumSep,
      {
        ch: sepChar,
        slotW: sepGap,
        slotH,
        color: maxColor || "#555"
      }
    ), /* @__PURE__ */ React.createElement(
      NumSlot,
      {
        value: max,
        digits: maxDigits,
        slotW: Math.round(slotW * 0.7),
        slotH: Math.round(slotH * 0.7),
        gap,
        color: maxColor || "#555",
        align: "left",
        blank: "hide",
        showGuides,
        style: {
          alignSelf: "flex-end",
          marginBottom: Math.round((slotH - slotH * 0.7) * 0.1)
        }
      }
    )));
  }
  window.NumSlot = NumSlot;
  window.NumSep = NumSep;
  window.NumCounter = NumCounter;
  function Altar({
    state = "activated",
    hunterScore = 3,
    maxLives = 10,
    lang = "ko"
  }) {
    const EN = lang === "en";
    const pad = String(maxLives).length;
    return /* @__PURE__ */ React.createElement(Screen, { w: 800, h: 480, variant: "violet" }, !/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
      state
    ) && /* @__PURE__ */ React.createElement(
      DeviceLabel,
      {
        en: "ALTAR",
        ko: "\uC81C\uB2E8",
        id: "A01",
        variant: "violet",
        side: "left",
        w: 800,
        lang
      }
    ), /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 60,
          right: 72,
          fontFamily: "'JetBrains Mono',monospace",
          fontSize: "var(--fs-meta)",
          color: "var(--screen-meta)",
          letterSpacing: ".25em",
          zIndex: 36
        }
      },
      "SYNC \xB7 0.92"
    ), state === "ready" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "ready",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-ready-blink",
          style: {
            position: "absolute",
            top: 120,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-violet)",
            letterSpacing: ".4em",
            textTransform: "uppercase"
          }
        },
        EN ? "READY \xB7 EXPLORE MAP" : "READY \xB7 \uB9F5 \uD0D0\uC0C9"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "ambient-glow-violet",
          style: {
            position: "absolute",
            top: 158,
            left: 0,
            width: "100%",
            textAlign: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          GlitchText,
          {
            size: 56,
            weight: 700,
            color: "#fff",
            split: 2.2,
            style: {
              letterSpacing: ".04em",
              textShadow: "0 0 24px rgba(165,59,255,.6)"
            }
          },
          EN ? "ALTAR" : "\uC81C\uB2E8"
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 240,
            left: 80,
            width: 640,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 20,
            color: "#fff",
            lineHeight: 1.5
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Taggers tag here at game start to activate their glove,", /* @__PURE__ */ React.createElement("br", null), "and sacrifice captured lives here to empower themselves.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uC220\uB798\uB294 \uAC8C\uC784 \uC2DC\uC791\uC2DC \uC774\uACF3\uC5D0 \uD0DC\uADF8\uD558\uC5EC \uAE00\uB7EC\uBE0C\uB97C \uD65C\uC131\uD654\uD558\uACE0,", /* @__PURE__ */ React.createElement("br", null), "\uBE7C\uC557\uC740 \uC0DD\uBA85\uC744 \uC774\uACF3\uC5D0 \uBC14\uCCD0 \uC790\uC2E0\uC744 \uAC15\uD654\uD569\uB2C8\uB2E4.")
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 340,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em",
            textTransform: "uppercase"
          }
        },
        "SYS://ALTAR.LINK \xB7 SYNC 0xA53B \xB7 CH.03 ONLINE"
      )
    ), state === "waiting" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "waiting",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            left: 80,
            top: 180,
            width: 640,
            textAlign: "center",
            fontFamily: "'Chakra Petch','Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 32,
            color: "#fff",
            lineHeight: 1.4
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(GlitchText, { size: 32, split: 1.2 }, "TAGGER"), ", tag the", " ", /* @__PURE__ */ React.createElement(
          "img",
          {
            src: "assets/has-logo-white.png",
            alt: "altar",
            style: {
              height: "1em",
              verticalAlign: "-0.18em",
              margin: "0 .15em",
              filter: "drop-shadow(0 0 8px rgba(255,255,255,.55))"
            }
          }
        ), /* @__PURE__ */ React.createElement("br", null), "to activate your glove") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(GlitchText, { size: 32, split: 1.2 }, "\uC220\uB798"), "\uB294", " ", /* @__PURE__ */ React.createElement(
          "img",
          {
            src: "assets/has-logo-white.png",
            alt: "\uC81C\uB2E8",
            style: {
              height: "1em",
              verticalAlign: "-0.18em",
              margin: "0 .15em",
              filter: "drop-shadow(0 0 8px rgba(255,255,255,.55))"
            }
          }
        ), "\uC5D0 \uCE74\uB4DC\uB97C \uD0DC\uADF8\uD558\uC5EC", /* @__PURE__ */ React.createElement("br", null), "\uC790\uC2E0\uC758 \uAE00\uB7EC\uBE0C\uB97C \uD65C\uC131\uD654\uD558\uC138\uC694")
      )
    ), state === "activated" && (() => {
      const SY = 350;
      const H = 200;
      const MH = 140;
      const DW_V = 108;
      const DW_M = 78;
      const SW = 56;
      const gapL = 6;
      const gapR = 6;
      const valueStr = String(Math.min(hunterScore, maxLives));
      const maxStr = String(maxLives);
      const valueDigits = maxStr.length;
      const maxW = maxStr.length * DW_M;
      const valueW = valueDigits * DW_V;
      const groupW = valueW + gapL + SW + gapR + maxW;
      const groupLeft = Math.round((800 - groupW) / 2);
      const valueLeft = groupLeft;
      const SX = valueLeft + valueW + gapL;
      const maxLeft = SX + SW + gapR;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "activated",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              top: 120,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-violet)",
              letterSpacing: ".35em",
              textTransform: "uppercase"
            }
          },
          "SACRIFICE COUNT"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            "data-nx-export": "number",
            "data-nx-shared": true,
            "data-nx-name": "02_altar_03_activated_score",
            "data-nx-number-min": "0",
            "data-nx-number-max": "30",
            "data-nx-neon-pad": "10 50 0 90",
            style: {
              position: "absolute",
              left: valueLeft,
              top: SY - H,
              width: valueW,
              height: H,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              fontFamily: "'Chakra Petch',sans-serif",
              fontWeight: 700,
              fontSize: Math.round(H * 1.02),
              color: "#A53BFF",
              textShadow: "0 0 32px rgba(165,59,255,.7)",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
              letterSpacing: 0
            }
          },
          valueStr
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              left: SX,
              top: SY - H,
              width: SW,
              height: H,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              fontFamily: "'Chakra Petch',sans-serif",
              fontWeight: 400,
              fontSize: Math.round(H * 0.85),
              color: "#3a3a3a",
              lineHeight: 0.9
            }
          },
          "/"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            "data-nx-export": "number",
            "data-nx-shared": true,
            "data-nx-name": "02_altar_03_activated_max",
            "data-nx-number-min": "1",
            "data-nx-number-max": "30",
            "data-nx-neon-pad": "10 30 0 0",
            style: {
              position: "absolute",
              left: maxLeft,
              top: SY - H,
              width: maxW,
              height: H,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-start",
              fontFamily: "'Chakra Petch',sans-serif",
              fontWeight: 700,
              fontSize: Math.round(MH * 1.02),
              color: "#5a5a5a",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
              letterSpacing: 0,
              outline: window.__NUMSLOT_GUIDES__ ? "1px dashed rgba(255,255,255,.2)" : "none"
            }
          },
          maxStr
        ),
        /* @__PURE__ */ React.createElement(BottomHint, { variant: "violet", label: "HINT", w: 800 }, EN ? "Tag while holding a life" : "\uC0DD\uBA85\uC744 \uC18C\uC9C0\uD55C \uCC44 \uC81C\uB2E8\uC5D0 \uD0DC\uADF8\uD558\uC138\uC694")
      );
    })(), state === "hunter-victory" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "hv",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, rgba(165,59,255,.28) 0%, #000 72%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24
        }
      },
      /* @__PURE__ */ React.createElement("div", { className: "result-slam" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 96,
          split: 3.5,
          color: "#A53BFF",
          style: {
            letterSpacing: ".05em",
            textShadow: "0 0 32px rgba(165,59,255,.9)",
            textAlign: "center",
            display: "block",
            width: "100%"
          }
        },
        EN ? "TAGGER WINS" : "\uC220\uB798 \uC2B9\uB9AC"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff",
            animationDelay: ".3s"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      )
    ), state === "survivor-victory" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "sv",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "#A80606",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24
        }
      },
      /* @__PURE__ */ React.createElement("div", { className: "result-slam alert-shake-once" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 96,
          split: 3.5,
          color: "#fff",
          style: { letterSpacing: ".05em", textAlign: "center" }
        },
        EN ? "TAGGER LOSE" : "\uC220\uB798 \uD328\uBC30"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff",
            animationDelay: ".3s"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      )
    ));
  }
  window.Altar = Altar;
  function Generator({
    state = "battery-charging",
    batteries = 3,
    starterGauge = 65,
    id = "G01",
    fixedCount = 2,
    lang = "ko"
  }) {
    const EN = lang === "en";
    const W = 800, H = 480;
    return /* @__PURE__ */ React.createElement(Screen, { w: W, h: H, variant: "amber" }, !/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
      state
    ) && /* @__PURE__ */ React.createElement(
      DeviceLabel,
      {
        en: "GENERATOR",
        ko: "\uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58",
        id,
        variant: "amber",
        side: "left",
        w: W,
        lang
      }
    ), state === "ready" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "ready",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-ready-blink",
          style: {
            position: "absolute",
            top: 120,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-amber)",
            letterSpacing: ".4em",
            textTransform: "uppercase"
          }
        },
        EN ? "READY \xB7 EXPLORE MAP" : "READY \xB7 \uB9F5 \uD0D0\uC0C9"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "ambient-glow-amber",
          style: {
            position: "absolute",
            top: 158,
            left: 0,
            width: "100%",
            textAlign: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          GlitchText,
          {
            size: 50,
            weight: 700,
            color: "#fff",
            split: 2.2,
            style: {
              letterSpacing: ".04em",
              textShadow: "0 0 24px rgba(255,195,0,.6)"
            }
          },
          EN ? "GENERATOR" : "\uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58"
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 240,
            left: 80,
            width: 640,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 20,
            color: "#fff",
            lineHeight: 1.5
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Install 4 batteries, then pull the starter", /* @__PURE__ */ React.createElement("br", null), "to repair this generator and power the exit.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uBC30\uD130\uB9AC 4\uAC1C\uB97C \uCDA9\uC804\uD55C \uD6C4 \uC2A4\uD0C0\uD130\uB97C \uB2F9\uACA8", /* @__PURE__ */ React.createElement("br", null), "\uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58\uB97C \uC218\uB9AC\uD558\uC5EC \uD0C8\uCD9C\uC7A5\uCE58\uB97C \uD65C\uC131\uD654\uD558\uC138\uC694.")
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 340,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em",
            textTransform: "uppercase"
          }
        },
        EN ? "CELL BAY EMPTY \xB7 IGNITION COLD" : "\uC140 \uBCA0\uC774 \uBE44\uC6C0 \xB7 \uC810\uD654 \uD734\uBA74",
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: { color: "var(--screen-section-amber)", margin: "0 10px" }
          },
          "\u25C6"
        ),
        "NODE G-01 \xB7 GRID SYNC OK"
      )
    ), state === "waiting-altar" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "waiting-altar",
        className: "anim-slam waiting-fade",
        style: {
          position: "absolute",
          left: 80,
          top: 180,
          width: 640,
          textAlign: "center",
          fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
          fontWeight: 700,
          fontSize: 26,
          color: "var(--screen-meta)",
          lineHeight: 1.45
        }
      },
      EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Unavailable until", /* @__PURE__ */ React.createElement("br", null), "the altar is activated") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uC81C\uB2E8\uC774 \uD65C\uC131\uD654\uB418\uAE30 \uC804\uAE4C\uC9C0", /* @__PURE__ */ React.createElement("br", null), "\uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4")
    ), state === "battery-charging" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "battery-charging",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 120,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-amber)",
            letterSpacing: ".35em",
            textTransform: "uppercase"
          }
        },
        "BATTERY"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 160,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 20
          }
        },
        [0, 1, 2, 3].map((i) => {
          const on = i < batteries;
          return /* @__PURE__ */ React.createElement(
            "div",
            {
              key: i,
              "data-nx-export": "anim",
              "data-nx-name": `04_generator_03_battery_${i + 1}_anim`,
              className: on ? "battery-cell-on" : "battery-cell-off",
              style: {
                width: 96,
                height: 170,
                position: "relative",
                animationDelay: on ? `${i * 0.12}s` : "0s"
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 34,
                  height: 12,
                  boxSizing: "border-box",
                  background: on ? "#FFC300" : "transparent",
                  border: on ? "none" : "2px solid #555"
                }
              }
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              {
                className: on ? "battery-body" : "",
                style: {
                  position: "absolute",
                  top: 12,
                  left: 0,
                  width: 96,
                  height: 158,
                  boxSizing: "border-box",
                  border: "3px solid " + (on ? "#FFC300" : "#555"),
                  background: "transparent",
                  boxShadow: on ? "0 0 18px rgba(255,195,0,.55)" : "none",
                  overflow: "hidden"
                }
              },
              on && /* @__PURE__ */ React.createElement(
                "div",
                {
                  className: "battery-fill-steps",
                  style: { position: "absolute", inset: 0 }
                },
                [0, 1, 2, 3, 4, 5].map((seg) => /* @__PURE__ */ React.createElement(
                  "div",
                  {
                    key: seg,
                    className: `battery-fill-seg battery-fill-seg-${seg}`,
                    style: {
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: `${seg * (100 / 6)}%`,
                      height: `calc(${100 / 6}% + 1px)`,
                      background: "#FFC300",
                      borderTop: seg < 5 ? "1px solid rgba(0,0,0,.25)" : "none",
                      animationDelay: `${seg * 0.18}s`
                    }
                  }
                ))
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                {
                  style: {
                    position: "absolute",
                    inset: 0,
                    zIndex: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Chakra Petch',sans-serif",
                    fontWeight: 700,
                    fontSize: 42,
                    color: on ? "#000" : "#555",
                    mixBlendMode: on ? "difference" : "normal",
                    filter: on ? "invert(1)" : "none"
                  }
                },
                on ? i + 1 : "\u2014"
              )
            )
          );
        })
      ),
      /* @__PURE__ */ React.createElement(BottomHint, { variant: "amber", label: "HINT", w: W }, EN ? "Install batteries" : "\uBC30\uD130\uB9AC\uB97C \uCDA9\uC804\uD558\uC138\uC694")
    ), state === "starter-charging" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "starter-charging",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 120,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-amber)",
            letterSpacing: ".35em",
            textTransform: "uppercase"
          }
        },
        "STARTER \xB7 IGNITION"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 140,
            left: "50%",
            transform: "translateX(-50%)",
            width: 240,
            height: 220
          }
        },
        /* @__PURE__ */ React.createElement(
          "svg",
          {
            "data-nx-export": "anim",
            "data-nx-name": "04_generator_05_starter_pull_anim",
            viewBox: "0 0 360 340",
            width: "240",
            height: "226",
            preserveAspectRatio: "xMidYMid meet",
            style: { display: "block", overflow: "visible", height: 193 }
          },
          /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(
            "filter",
            {
              id: "amberGlow",
              x: "-20%",
              y: "-20%",
              width: "140%",
              height: "140%"
            },
            /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "0.9", result: "b" }),
            /* @__PURE__ */ React.createElement("feMerge", null, /* @__PURE__ */ React.createElement("feMergeNode", { in: "b" }), /* @__PURE__ */ React.createElement("feMergeNode", { in: "SourceGraphic" }))
          )),
          /* @__PURE__ */ React.createElement(
            "g",
            {
              stroke: "#FFC300",
              strokeWidth: "1.3",
              fill: "none",
              strokeLinejoin: "miter",
              strokeLinecap: "square",
              filter: "url(#amberGlow)"
            },
            /* @__PURE__ */ React.createElement("path", { d: "M 30 50 L 230 50 L 230 62 L 30 62 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 50 L 268 32 L 268 44 L 230 62" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 268 32 L 68 32 L 30 50" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 42 50 L 42 42 L 62 42 L 62 50" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 78 50 L 78 42 L 98 42 L 98 50" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 114 50 L 114 42 L 134 42 L 134 50" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 150 50 L 150 42 L 170 42 L 170 50" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 186 50 L 186 42 L 206 42 L 206 50" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 62 42 L 62 28 L 82 28 L 82 42", opacity: ".75" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 130 42 L 130 28 L 150 28 L 150 42", opacity: ".75" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 198 42 L 198 28 L 218 28 L 218 42", opacity: ".75" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 74 28 L 224 28", opacity: ".5" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 62 L 30 88 L 52 88 L 64 76 L 64 62 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 52 88 L 52 98" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 62 L 230 88 L 208 88 L 196 76 L 196 62 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 88 L 208 98" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 88 L 268 68 L 268 44", opacity: ".75" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 88 L 52 88 L 52 172 L 30 172 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 88 L 230 88 L 230 172 L 208 172 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 52 98 L 72 86 L 188 86 L 208 98", opacity: ".55" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 98 L 208 162", opacity: ".5" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 88 L 268 68" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 172 L 268 152 L 268 68" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 64 108 L 196 108", opacity: ".45" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 64 152 L 196 152", opacity: ".45" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 102 L 52 102" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 106 L 52 106", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 150 L 52 150" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 154 L 52 154", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 102 L 230 102" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 106 L 230 106", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 150 L 230 150" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 154 L 230 154", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 18 172 L 242 172 L 242 198 L 18 198 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 18 172 L 40 158 L 280 158 L 242 172" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 242 172 L 280 158 L 280 184 L 242 198" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 24 180 L 236 180", opacity: ".65" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 24 188 L 236 188", opacity: ".5" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 70 172 L 78 180 L 78 188 L 86 196" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 182 172 L 174 180 L 174 188 L 166 196" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 18 176 L 6 180 L 6 192 L 18 194 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 6 186 L 0 186", opacity: ".75" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 242 176 L 256 180 L 256 192 L 242 194 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 198 L 52 198 L 52 282 L 30 282 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 198 L 230 198 L 230 282 L 208 282 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 52 208 L 72 198 L 188 198 L 208 208", opacity: ".5" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 208 L 208 272", opacity: ".5" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 198 L 268 178" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 230 282 L 268 262 L 268 178" }),
            /* @__PURE__ */ React.createElement(
              "path",
              {
                d: "M 64 268 L 88 252 L 110 252 L 118 260 L 142 260 L 150 252 L 172 252 L 196 268",
                opacity: ".7"
              }
            ),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 216 L 52 216" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 220 L 52 220", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 252 L 52 252" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 30 256 L 52 256", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 216 L 230 216" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 220 L 230 220", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 252 L 230 252" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 208 256 L 230 256", opacity: ".7" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 18 226 L 6 230 L 6 242 L 18 244 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 242 226 L 256 230 L 256 242 L 242 244 Z" }),
            /* @__PURE__ */ React.createElement("circle", { cx: "42", cy: "122", r: "1.6", fill: "#FFC300" }),
            /* @__PURE__ */ React.createElement("circle", { cx: "218", cy: "122", r: "1.6", fill: "#FFC300" }),
            /* @__PURE__ */ React.createElement("circle", { cx: "42", cy: "236", r: "1.6", fill: "#FFC300" }),
            /* @__PURE__ */ React.createElement("circle", { cx: "218", cy: "236", r: "1.6", fill: "#FFC300" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 282 L 238 282 L 238 302 L 22 302 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 282 L 44 268 L 260 268 L 238 282" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 238 282 L 260 268 L 260 288 L 238 302" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 28 292 L 232 292", opacity: ".6" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 40 302 L 40 314 L 66 314 L 66 302" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 194 302 L 194 314 L 220 314 L 220 302" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 260 288 L 260 300", opacity: ".5" })
          ),
          /* @__PURE__ */ React.createElement(
            "g",
            {
              stroke: "#FFC300",
              strokeWidth: "1.3",
              fill: "none",
              filter: "url(#amberGlow)"
            },
            /* @__PURE__ */ React.createElement("path", { d: "M 256 236 C 268 238, 276 240, 282 242" }, /* @__PURE__ */ React.createElement(
              "animate",
              {
                attributeName: "d",
                dur: "1.68s",
                repeatCount: "indefinite",
                calcMode: "discrete",
                keyTimes: "0; 0.167; 0.333; 0.5; 0.667; 0.833; 1",
                values: "M 256 236 C 268 238, 276 240, 282 242;\r\n                                   M 256 236 C 270 238, 282 241, 296 243;\r\n                                   M 256 236 C 274 239, 296 243, 318 245;\r\n                                   M 256 236 C 278 240, 310 245, 340 247;\r\n                                   M 256 236 C 276 240, 300 244, 324 246;\r\n                                   M 256 236 C 270 238, 286 242, 300 244;\r\n                                   M 256 236 C 268 238, 276 240, 282 242"
              }
            ))
          ),
          /* @__PURE__ */ React.createElement(
            "g",
            {
              stroke: "#FFC300",
              strokeWidth: "1.25",
              fill: "none",
              strokeLinejoin: "miter",
              strokeLinecap: "square",
              filter: "url(#amberGlow)"
            },
            /* @__PURE__ */ React.createElement(
              "animateTransform",
              {
                attributeName: "transform",
                attributeType: "XML",
                type: "translate",
                dur: "1.68s",
                repeatCount: "indefinite",
                calcMode: "discrete",
                keyTimes: "0; 0.167; 0.333; 0.5; 0.667; 0.833; 1",
                values: "0 0; 14 2; 36 3; 58 4; 42 3; 20 2; 0 0"
              }
            ),
            /* @__PURE__ */ React.createElement("path", { d: "M 278 234 L 298 234 L 298 248 L 278 248 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 278 234 L 284 228 L 304 228 L 298 234" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 298 234 L 304 228 L 304 242 L 298 248" }),
            /* @__PURE__ */ React.createElement("circle", { cx: "302", cy: "241", r: "2.5", fill: "#FFC300", opacity: ".9" })
          ),
          /* @__PURE__ */ React.createElement(
            "g",
            {
              stroke: "#FFC300",
              strokeWidth: "1.4",
              fill: "none",
              strokeLinejoin: "round",
              strokeLinecap: "round",
              filter: "url(#amberGlow)"
            },
            /* @__PURE__ */ React.createElement(
              "animate",
              {
                attributeName: "opacity",
                dur: "1.68s",
                repeatCount: "indefinite",
                calcMode: "discrete",
                keyTimes: "0; 0.167; 0.333; 0.5; 0.667; 0.833; 1",
                values: "0; 0.5; 0.9; 1; 0.6; 0.2; 0"
              }
            ),
            /* @__PURE__ */ React.createElement("path", { d: "M 290 220 L 318 210" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 310 208 L 320 210 L 317 220" })
          ),
          /* @__PURE__ */ React.createElement(
            "g",
            {
              fill: "#FFC300",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "7",
              letterSpacing: "1.5",
              opacity: ".55"
            },
            /* @__PURE__ */ React.createElement("text", { x: "12", y: "14" }, "G01 \xB7 PULL"),
            /* @__PURE__ */ React.createElement("text", { x: "332", y: "14" }, "\u2192")
          )
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "starter-pull-march",
          style: {
            position: "absolute",
            top: 370,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-amber)",
            letterSpacing: ".4em",
            textTransform: "uppercase"
          }
        },
        "PULL \xB7 PULL \xB7 PULL"
      ),
      /* @__PURE__ */ React.createElement(BottomHint, { variant: "amber", label: "ACTION", w: W }, EN ? "Pull the starter to fix the generator" : "\uD0DC\uADF8\uB97C \uC720\uC9C0\uD55C \uCC44\uB85C \uC2A4\uD0C0\uD130\uB97C \uB2F9\uAE30\uC138\uC694")
    ), state === "fixed" && (() => {
      const LW = 220, RW = 360, GAP = 44, DIV = 2;
      const total = LW + GAP + DIV + GAP + RW;
      const leftX = Math.round((800 - total) / 2);
      const divX = leftX + LW + GAP;
      const rightX = divX + DIV + GAP;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          key: `fixed-${fixedCount}`,
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              left: leftX,
              top: 170,
              width: LW,
              display: "flex",
              flexDirection: "column",
              alignItems: "center"
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: "var(--fs-meta)",
                color: "var(--screen-meta)",
                letterSpacing: ".3em",
                whiteSpace: "nowrap",
                textAlign: "center"
              }
            },
            EN ? "GENERATORS FIXED" : "\uC218\uB9AC\uD55C \uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58 \uC218"
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              className: "anim-count-impact",
              key: fixedCount,
              style: {
                marginTop: 8,
                display: "flex",
                justifyContent: "center"
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                "data-nx-export": "number",
                "data-nx-name": "04_generator_06_fixed_count",
                "data-nx-number-min": "0",
                "data-nx-number-max": "5",
                "data-nx-neon-pad": "10, 12, 10, 12",
                style: {
                  width: 70,
                  height: 96,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Chakra Petch', sans-serif",
                  fontWeight: 700,
                  fontSize: 88,
                  color: "#FFC300",
                  textShadow: "0 0 16px rgba(255,195,0,.6)",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1
                },
                "data-nx-quality": "93"
              },
              fixedCount
            )
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              left: divX,
              top: 170,
              width: DIV,
              height: 120,
              background: "#FFC300",
              opacity: 0.5
            }
          }
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              left: rightX,
              top: 170,
              width: RW,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              height: 120
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                fontFamily: "'Chakra Petch',sans-serif",
                fontWeight: 700,
                fontSize: 44,
                color: "#FFC300",
                letterSpacing: ".02em",
                textShadow: "0 0 24px rgba(255,195,0,.55)",
                lineHeight: 1.05
              }
            },
            EN ? "GENERATOR REPAIRED" : "\uC218\uB9AC\uC644\uB8CC"
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              top: 340,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-meta)",
              color: "var(--screen-meta)",
              letterSpacing: ".35em"
            }
          },
          "FIXED \xB7 AWAITING OTHERS"
        )
      );
    })(), state === "all-fixed" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "all-fixed",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "#FFC300",
          color: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16
        }
      },
      /* @__PURE__ */ React.createElement("div", { className: "result-slam" }, /* @__PURE__ */ React.createElement(GlitchText, { size: 80, color: "#000", split: 2.5 }, EN ? "EXIT ACTIVATED" : "\uD0C8\uCD9C\uC7A5\uCE58 \uD65C\uC131\uD654")),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            animationDelay: ".3s"
          }
        },
        EN ? "Gather at the active exit and escape" : "\uD65C\uC131\uD654\uB41C \uD0C8\uCD9C\uC7A5\uCE58\uB85C \uBAA8\uC5EC \uD0C8\uCD9C\uD558\uC138\uC694"
      )
    ), state === "survivor-victory" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "sv",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, rgba(59,255,114,.24) 0%, #000 72%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            letterSpacing: ".5em",
            color: "var(--screen-section-green)"
          }
        },
        EN ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 96,
          color: "var(--screen-section-green)",
          split: 3.5,
          style: {
            letterSpacing: ".04em",
            textShadow: "0 0 32px rgba(59,255,114,.7)",
            textAlign: "center"
          }
        },
        EN ? "SURVIVORS WIN" : "\uC0DD\uC874\uC790 \uC2B9\uB9AC"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff",
            animationDelay: ".3s"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-section-green)",
            letterSpacing: ".4em",
            opacity: 0.7,
            marginTop: 4
          }
        },
        "POWER \xB7 RESTORED"
      )
    ), state === "survivor-defeat" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "sd",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "#A80606",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            letterSpacing: ".5em",
            color: "#fff",
            opacity: 0.7
          }
        },
        EN ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam alert-shake-once" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 96,
          color: "#fff",
          split: 3.5,
          style: { letterSpacing: ".04em", textAlign: "center" }
        },
        EN ? "SURVIVORS LOSE" : "\uC0DD\uC874\uC790 \uD328\uBC30"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "#fff",
            letterSpacing: ".4em",
            opacity: 0.6,
            marginTop: 4
          }
        },
        "POWER \xB7 OFFLINE"
      )
    ));
  }
  window.Generator = Generator;
  function OpenedContent({ batteryCount: initialCount, EN, exportCount = true }) {
    const [count, setCount] = React.useState(initialCount);
    const numRef = React.useRef(null);
    React.useEffect(() => {
      const el = numRef.current;
      if (!el) return;
      const obs = new MutationObserver(() => {
        const v = parseInt(el.textContent, 10);
        if (Number.isFinite(v)) setCount(v);
      });
      obs.observe(el, { childList: true, characterData: true, subtree: true });
      return () => obs.disconnect();
    }, []);
    React.useEffect(() => {
      window.__nx_count_ready = true;
    });
    const shown = Math.min(4, Math.max(0, count));
    const LW = 220, RW = 360, GAP = 48;
    const VISIBLE_R = 170;
    const visibleTotal = LW + GAP + VISIBLE_R;
    const leftX = Math.round((800 - visibleTotal) / 2);
    const rightX = leftX + LW + GAP;
    return /* @__PURE__ */ React.createElement("div", { className: "anim-slam", style: { position: "absolute", inset: 0 } }, /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          left: leftX,
          top: 150,
          width: LW,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-end",
            gap: 10,
            minWidth: 130,
            justifyContent: "center"
          }
        },
        Array.from({ length: shown }).map((_, idx) => /* @__PURE__ */ React.createElement(
          "div",
          {
            key: idx,
            className: "box-battery-bounce",
            style: {
              position: "relative",
              width: 62,
              height: 118,
              animationDelay: `${idx * 0.1}s`
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                position: "absolute",
                top: 0,
                left: "50%",
                transform: "translateX(-50%)",
                width: 22,
                height: 9,
                background: "#3BFF72",
                boxShadow: "0 0 8px rgba(59,255,114,.65)"
              }
            }
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              className: "box-battery-glow",
              style: {
                position: "absolute",
                top: 9,
                left: 0,
                width: 62,
                height: 109,
                border: "2px solid #3BFF72",
                background: "rgba(59,255,114,.08)",
                boxShadow: "0 0 14px rgba(59,255,114,.45), inset 0 0 10px rgba(59,255,114,.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  width: 42,
                  height: 74,
                  background: "#3BFF72",
                  boxShadow: "0 0 6px rgba(59,255,114,.75)"
                }
              }
            )
          )
        ))
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-section-green)",
            letterSpacing: ".3em"
          }
        },
        "BATTERY ",
        count > 4 ? "\xB7 4+" : `\xD7 ${shown}`
      )
    ), /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          left: rightX,
          top: 150,
          width: RW
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 0,
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em"
          }
        },
        EN ? "ACQUIRED" : "ACQUIRED \xB7 \uD68D\uB4DD"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "count-shine anim-count-impact",
          style: {
            position: "absolute",
            top: 24,
            display: "flex",
            alignItems: "flex-end",
            gap: 10
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            ref: numRef,
            ...exportCount ? {
              "data-nx-export": "number-static",
              "data-nx-name": "03_itembox_05_opened_count",
              "data-nx-number-min": "1",
              "data-nx-number-max": "4",
              "data-nx-neon-pad": "55 160 80 360"
            } : {},
            style: {
              width: 100,
              height: 150,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Chakra Petch', sans-serif",
              fontWeight: 700,
              fontSize: 138,
              color: "#3BFF72",
              textShadow: "0 0 24px rgba(59,255,114,.6)",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1
            }
          },
          count
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              width: 60,
              height: 150,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-start",
              paddingBottom: 16
            }
          },
          /* @__PURE__ */ React.createElement(
            "span",
            {
              style: {
                fontFamily: "'Chakra Petch',sans-serif",
                fontWeight: 700,
                fontSize: 42,
                color: "var(--screen-meta)",
                lineHeight: 1
              }
            },
            "EA"
          )
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 184,
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "#fff"
          }
        },
        EN ? "Tag to acquire batteries" : "\uD0DC\uADF8\uD558\uC5EC \uBC30\uD130\uB9AC \uD68D\uB4DD"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 214,
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 500,
            fontSize: 14,
            color: "var(--screen-meta)"
          }
        },
        EN ? "Charge at the generator" : "\uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58\uC5D0 \uCDA9\uC804\uD558\uC138\uC694"
      )
    ));
  }
  function ItemBox({
    state = "opened",
    puzzleProgress = 2,
    batteryCount = 1,
    lifeChips = 7,
    id = "I01",
    lang = "ko"
  }) {
    const EN = lang === "en";
    return /* @__PURE__ */ React.createElement(Screen, { w: 800, h: 480, variant: "green" }, !/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
      state
    ) && /* @__PURE__ */ React.createElement(
      DeviceLabel,
      {
        en: "ITEM BOX",
        ko: "\uC544\uC774\uD15C \uBC15\uC2A4",
        id,
        variant: "green",
        side: "left",
        w: 800,
        lang
      }
    ), /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 60,
          right: 72,
          fontFamily: "'JetBrains Mono',monospace",
          fontSize: "var(--fs-meta)",
          color: "var(--screen-section-green)",
          letterSpacing: ".25em",
          zIndex: 36
        }
      },
      "LOCK \xB7",
      state === "idle" ? "ON" : state === "unlocking" ? "\u2026" : "OFF"
    ), state === "ready" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "ready",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-ready-blink",
          style: {
            position: "absolute",
            top: 120,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-green)",
            letterSpacing: ".4em",
            textTransform: "uppercase"
          }
        },
        EN ? "READY \xB7 EXPLORE MAP" : "READY \xB7 \uB9F5 \uD0D0\uC0C9"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "ambient-glow-green",
          style: {
            position: "absolute",
            top: 158,
            left: 0,
            width: "100%",
            textAlign: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          GlitchText,
          {
            size: 52,
            weight: 700,
            color: "#fff",
            split: 2.2,
            style: {
              letterSpacing: ".04em",
              textShadow: "0 0 24px rgba(59,255,114,.6)"
            }
          },
          EN ? "ITEM BOX" : "\uC544\uC774\uD15C \uBC15\uC2A4"
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 240,
            left: 80,
            width: 640,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 20,
            color: "#fff",
            lineHeight: 1.5
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Solve a puzzle to unlock, then open", /* @__PURE__ */ React.createElement("br", null), "for batteries needed to repair generators.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uD37C\uC990\uC744 \uD480\uC5B4 \uC7A0\uAE08\uC744 \uD574\uC81C\uD558\uBA74", /* @__PURE__ */ React.createElement("br", null), "\uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58 \uC218\uB9AC\uC5D0 \uD544\uC694\uD55C \uBC30\uD130\uB9AC\uB97C \uC5BB\uC2B5\uB2C8\uB2E4.")
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 340,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em",
            textTransform: "uppercase"
          }
        },
        EN ? "SEAL ENGAGED \xB7 CIPHER DORMANT" : "\uBD09\uC778 \uC7A0\uAE08 \xB7 \uC554\uD638 \uD734\uBA74",
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: {
              color: "var(--screen-section-green)",
              margin: "0 10px"
            }
          },
          "\u25C6"
        ),
        "NODE I-01 \xB7 VAULT SYNC OK"
      )
    ), state === "idle" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "idle",
        className: "anim-slam itembox-idle-breathe",
        style: {
          position: "absolute",
          left: 80,
          top: 180,
          width: 640,
          textAlign: "center",
          fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
          fontWeight: 700,
          fontSize: 32,
          color: "#fff",
          lineHeight: 1.4
        }
      },
      EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Tag to", " ", /* @__PURE__ */ React.createElement(GlitchText, { size: 32, color: "#3BFF72", split: 1 }, "UNLOCK")) : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uD0DC\uADF8\uD558\uC5EC", " ", /* @__PURE__ */ React.createElement(GlitchText, { size: 32, color: "#3BFF72", split: 1 }, "\uC7A0\uAE08"), "\uC744 \uD574\uC81C\uD558\uC138\uC694")
    ), state === "unlocking" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "unlocking",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 120,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-green)",
            letterSpacing: ".35em"
          }
        },
        "PUZZLE \xB7 ",
        puzzleProgress,
        "/3"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 170,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 36
          }
        },
        [0, 1, 2].map((i) => {
          const done = i < puzzleProgress;
          return /* @__PURE__ */ React.createElement(
            "div",
            {
              key: i,
              className: done ? "puzzle-tick-pop puzzle-tick-glow" : "puzzle-pending-pulse",
              style: {
                width: 140,
                height: 140,
                border: "3px solid " + (done ? "#3BFF72" : "#2a2a2a"),
                background: done ? "rgba(59,255,114,.15)" : "transparent",
                boxShadow: done ? "0 0 14px rgba(59,255,114,.55)" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Chakra Petch',sans-serif",
                fontWeight: 700,
                fontSize: 84,
                color: done ? "#3BFF72" : "#2a2a2a",
                position: "relative",
                animationDelay: done ? `${i * 0.15}s` : "0s"
              }
            },
            done ? "\u2713" : i + 1,
            /* @__PURE__ */ React.createElement(
              "span",
              {
                style: {
                  position: "absolute",
                  inset: 6,
                  border: "1px solid " + (done ? "rgba(59,255,114,.5)" : "#1a1a1a"),
                  pointerEvents: "none"
                }
              }
            )
          );
        })
      ),
      /* @__PURE__ */ React.createElement(BottomHint, { variant: "green", label: "HINT", w: 800 }, EN ? "Solve the puzzle to unlock" : "\uD37C\uC990\uC744 \uD480\uC5B4 \uC7A0\uAE08\uC744 \uD574\uC81C\uD558\uC138\uC694")
    ), state === "unlocked" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "unlocked",
        className: "anim-slam",
        style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16
        }
      },
      /* @__PURE__ */ React.createElement("div", { className: "unlock-burst" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 80,
          color: "#3BFF72",
          split: 2.5,
          style: { textShadow: "0 0 24px rgba(59,255,114,.6)" }
        },
        EN ? "UNLOCKED" : "\uC7A0\uAE08 \uD574\uC81C"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 24,
            color: "#fff",
            animationDelay: ".3s"
          }
        },
        EN ? "Tag to open the box" : "\uD0DC\uADF8\uD558\uC5EC \uBC15\uC2A4\uB97C \uC5EC\uC138\uC694"
      )
    ), state === "opened" && /* @__PURE__ */ React.createElement(OpenedContent, { batteryCount, EN }), state === "warn" && /* @__PURE__ */ React.createElement("div", { key: "warn", style: { position: "absolute", inset: 0 } }, /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", inset: 0, opacity: 0.35 } }, /* @__PURE__ */ React.createElement(
      OpenedContent,
      {
        batteryCount,
        EN,
        exportCount: false
      }
    )), /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 620,
          padding: "26px 32px 30px",
          background: "#000 radial-gradient(circle at 50% 50%, rgba(168,6,6,1) 0%, rgba(50,2,2,1) 70%, rgba(0,0,0,1) 100%)",
          border: "2px solid var(--has-signal-red)",
          boxShadow: "0 0 24px rgba(255,0,4,.55), inset 0 0 16px rgba(255,0,4,.25)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: -14,
            left: 24,
            background: "var(--has-signal-red)",
            color: "#000",
            padding: "4px 10px",
            fontFamily: "'JetBrains Mono',monospace",
            fontWeight: 700,
            fontSize: 11,
            letterSpacing: ".35em"
          }
        },
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: {
              display: "inline-block",
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#000",
              marginRight: 6,
              verticalAlign: "middle"
            }
          }
        ),
        "SYS WARN"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 36,
            color: "#fff",
            textAlign: "center",
            lineHeight: 1.25
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Cannot carry more", /* @__PURE__ */ React.createElement("br", null), "batteries") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uB354 \uC774\uC0C1 \uBC30\uD130\uB9AC\uB97C", /* @__PURE__ */ React.createElement("br", null), "\uD68D\uB4DD \uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4")
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            marginTop: 6,
            paddingTop: 12,
            width: "100%",
            borderTop: "1px solid rgba(255,0,4,.45)",
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 500,
            fontSize: 18,
            color: "#fff",
            opacity: 0.9
          }
        },
        EN ? "Charge at the generator to free up space" : "\uC804\uC6D0\uACF5\uAE09\uC7A5\uCE58\uC5D0 \uCDA9\uC804\uD558\uC5EC \uACF5\uAC04\uC744 \uD655\uBCF4\uD558\uC138\uC694"
      )
    )), state === "life-chips" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 124,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
          fontWeight: 700,
          fontSize: 16,
          color: "#fff",
          letterSpacing: ".12em"
        }
      },
      /* @__PURE__ */ React.createElement("span", { style: { color: "#3BFF72", marginRight: 8 } }, "\u25B8"),
      EN ? "Captured life chips" : "\uD604\uC7AC \uBE7C\uC557\uC740 \uC0DD\uBA85\uCE69"
    ), /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 160,
          left: "50%",
          transform: "translateX(-50%)",
          display: "grid",
          gridTemplateColumns: "repeat(5, 100px)",
          gap: 22
        }
      },
      Array.from({ length: 10 }).map((_, i) => {
        const on = i < lifeChips;
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: i,
            style: {
              width: 100,
              height: 86,
              position: "relative",
              opacity: on ? 1 : 0.22
            }
          },
          /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 100 86", width: "100", height: "86" }, /* @__PURE__ */ React.createElement(
            "g",
            {
              fill: "none",
              stroke: on ? "#3BFF72" : "#555",
              strokeWidth: "1.6"
            },
            /* @__PURE__ */ React.createElement("path", { d: "M 12 22 L 22 14 L 82 14 L 92 22 L 92 60 L 82 68 L 22 68 L 12 60 Z" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 26 L 78 26" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 32 L 78 32" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 38 L 78 38" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 46 L 62 46 L 66 50 L 66 58" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 22 52 L 56 52" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 28 18 L 76 18" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 42 10 L 42 14" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 50 10 L 50 14" }),
            /* @__PURE__ */ React.createElement("path", { d: "M 58 10 L 58 14" })
          ), /* @__PURE__ */ React.createElement(
            "text",
            {
              x: "28",
              y: "22",
              fill: on ? "#3BFF72" : "#444",
              style: {
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 5,
                letterSpacing: ".1em"
              }
            },
            "LIFE"
          ))
        );
      })
    ), /* @__PURE__ */ React.createElement(BottomHint, { variant: "green", label: "STATUS", w: 800 }, EN ? `CAPTURED \xB7 ${lifeChips} / 10 life chips taken` : `CAPTURED \xB7 ${lifeChips} / 10 \uBE7C\uC557\uC740 \uC0DD\uBA85\uCE69`)), state === "used" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "used",
        className: "anim-slam empty-ghost",
        style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }
      },
      /* @__PURE__ */ React.createElement(GlitchText, { size: 72, color: "#555", split: 1.5 }, EN ? "USED" : "\uC0AC\uC6A9 \uC644\uB8CC")
    ), state === "survivor-victory" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "sv",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, rgba(59,255,114,.24) 0%, #000 72%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            letterSpacing: ".5em",
            color: "var(--screen-section-green)"
          }
        },
        EN ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 96,
          color: "var(--screen-section-green)",
          split: 3.5,
          style: {
            letterSpacing: ".04em",
            textShadow: "0 0 32px rgba(59,255,114,.7)",
            textAlign: "center"
          }
        },
        EN ? "SURVIVOR WIN" : "\uC0DD\uC874\uC790 \uC2B9\uB9AC"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-section-green)",
            letterSpacing: ".4em",
            opacity: 0.7,
            marginTop: 4
          }
        },
        "LOCK \xB7 RELEASED"
      )
    ), state === "survivor-defeat" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "sd",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "#A80606",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            letterSpacing: ".5em",
            color: "#fff",
            opacity: 0.7
          }
        },
        EN ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam alert-shake-once" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 96,
          color: "#fff",
          split: 3.5,
          style: { letterSpacing: ".04em", textAlign: "center" }
        },
        EN ? "SURVIVOR LOSE" : "\uC0DD\uC874\uC790 \uD328\uBC30"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "#fff",
            letterSpacing: ".4em",
            opacity: 0.6,
            marginTop: 4
          }
        },
        "BOX \xB7 SEALED"
      )
    ));
  }
  window.ItemBox = ItemBox;
  function SubAltar({
    state = "idle",
    sacrificed = 7,
    maxLives = 13,
    lang = "ko"
  }) {
    const EN = lang === "en";
    const isUsed = state === "used";
    const isRedTheme = isUsed || state === "ready" || state === "blink";
    const themeVariant = isRedTheme ? "red" : "violet";
    const themeColor = isRedTheme ? "var(--has-signal-red)" : "#A53BFF";
    const themeSectionColor = isRedTheme ? "var(--screen-section-red)" : "var(--screen-section-violet)";
    const themeGlow = isRedTheme ? "rgba(255,0,4,.5)" : "rgba(165,59,255,.5)";
    const themeGlowInset = isRedTheme ? "rgba(255,0,4,.25)" : "rgba(165,59,255,.25)";
    return /* @__PURE__ */ React.createElement(Screen, { w: 480, h: 800, variant: themeVariant }, !/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
      state
    ) && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 92,
          left: 48,
          width: 384,
          height: 74,
          zIndex: 36,
          background: "rgba(0,0,0,.82)",
          border: `1px solid ${themeColor}`,
          boxShadow: `0 0 14px ${themeGlow}, inset 0 0 10px ${themeGlowInset}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center"
        }
      },
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            top: -1,
            left: -1,
            width: 10,
            height: 10,
            borderTop: `2px solid ${themeColor}`,
            borderLeft: `2px solid ${themeColor}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            top: -1,
            right: -1,
            width: 10,
            height: 10,
            borderTop: `2px solid ${themeColor}`,
            borderRight: `2px solid ${themeColor}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            bottom: -1,
            left: -1,
            width: 10,
            height: 10,
            borderBottom: `2px solid ${themeColor}`,
            borderLeft: `2px solid ${themeColor}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            position: "absolute",
            bottom: -1,
            right: -1,
            width: 10,
            height: 10,
            borderBottom: `2px solid ${themeColor}`,
            borderRight: `2px solid ${themeColor}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: 9,
            color: themeSectionColor,
            letterSpacing: ".4em",
            textTransform: "uppercase"
          }
        },
        EN ? "SUB \xB7 ALTAR" : "SUB ALTAR \xB7 \uC18C\uC81C\uB2E8"
      ),
      /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          family: "'Major Mono Display', monospace",
          size: 16,
          color: "#fff",
          letterSpacing: ".08em",
          split: 1.2,
          style: { marginTop: 8 }
        },
        "UmV2aXZhbF9NYWNoaW5lCg=="
      )
    )), state === "ready" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "ready",
        className: "anim-slam",
        style: { position: "absolute", inset: 0, top: 70, height: 730 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-ready-blink",
          style: {
            position: "absolute",
            top: 321,
            left: 1,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-red)",
            letterSpacing: ".4em",
            textTransform: "uppercase"
          }
        },
        EN ? "READY \xB7 EXPLORE MAP" : "READY \xB7 \uB9F5 \uD0D0\uC0C9"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "ambient-glow-crimson",
          style: {
            position: "absolute",
            top: 252,
            left: 0,
            width: "100%",
            textAlign: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          GlitchText,
          {
            size: 44,
            weight: 700,
            color: "#fff",
            split: 2.2,
            style: {
              letterSpacing: ".04em",
              textShadow: "0 0 24px rgba(255,0,4,.7)"
            }
          },
          EN ? "SUB ALTAR" : "\uC18C\uC81C\uB2E8"
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 366,
            left: 42,
            width: 400,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 24,
            color: "#fff",
            lineHeight: 1.55
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "A device to quickly offer", /* @__PURE__ */ React.createElement("br", null), "captured lives.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uC220\uB798\uB294 \uC18C\uC81C\uB2E8\uC744 \uD65C\uC6A9\uD574 \uBE7C\uC557\uC740 \uC0DD\uBA85\uC744", /* @__PURE__ */ React.createElement("br", null), "\uBE60\uB974\uAC8C \uBC14\uCE60 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            bottom: 200,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em",
            textTransform: "uppercase"
          }
        },
        EN ? "STANDBY" : "STANDBY",
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: { color: "var(--screen-section-red)", margin: "0 8px" }
          },
          "\u25C6"
        ),
        "NODE R-03 \xB7 LINK OK"
      )
    ), state === "blink" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "blink",
        className: "anim-slam",
        style: { position: "absolute", inset: 0, top: 14, height: 730 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "ambient-glow-crimson",
          style: {
            position: "absolute",
            top: 258,
            left: 0,
            width: "100%",
            display: "flex",
            justifyContent: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          "svg",
          {
            viewBox: "0 0 201 167",
            width: 160,
            height: 134,
            style: {
              display: "block",
              filter: "drop-shadow(0 0 6px rgba(255,0,4,.7))"
            },
            xmlns: "http://www.w3.org/2000/svg"
          },
          [0, 1, 2].map((i) => /* @__PURE__ */ React.createElement(
            "polyline",
            {
              key: i,
              fill: "none",
              stroke: "#FF0004",
              strokeWidth: "4",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              opacity: 0.4 + i * 0.2,
              points: `72,${10 + i * 14} 100.5,${28 + i * 14} 129,${10 + i * 14}`
            }
          )),
          /* @__PURE__ */ React.createElement(
            "polygon",
            {
              fill: "#FF0004",
              fillOpacity: "0.22",
              stroke: "#FF0004",
              strokeWidth: "3",
              strokeLinejoin: "round",
              points: "46,86 155,86 175,100 26,100"
            }
          ),
          /* @__PURE__ */ React.createElement(
            "polygon",
            {
              fill: "#FF0004",
              fillOpacity: "0.10",
              stroke: "#FF0004",
              strokeWidth: "3",
              strokeLinejoin: "round",
              points: "26,100 175,100 165,150 36,150"
            }
          ),
          /* @__PURE__ */ React.createElement(
            "polygon",
            {
              fill: "#FF0004",
              fillOpacity: "0.6",
              stroke: "#FF0004",
              strokeWidth: "2",
              points: "100.5,72 110,82 100.5,92 91,82"
            }
          ),
          /* @__PURE__ */ React.createElement("circle", { cx: "100.5", cy: "82", r: "2.2", fill: "#fff" }),
          /* @__PURE__ */ React.createElement(
            "line",
            {
              x1: "20",
              y1: "78",
              x2: "42",
              y2: "92",
              stroke: "#FF0004",
              strokeWidth: "1.5",
              strokeDasharray: "3 3",
              opacity: "0.7"
            }
          ),
          /* @__PURE__ */ React.createElement(
            "line",
            {
              x1: "181",
              y1: "78",
              x2: "159",
              y2: "92",
              stroke: "#FF0004",
              strokeWidth: "1.5",
              strokeDasharray: "3 3",
              opacity: "0.7"
            }
          )
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 420,
            left: 42,
            width: 400,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 24,
            color: "#fff",
            lineHeight: 1.55
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Tag the altar first", /* @__PURE__ */ React.createElement("br", null), "to activate your glove") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uC220\uB798\uB294 \uC81C\uB2E8\uC5D0 \uD0DC\uADF8\uD558\uC5EC", /* @__PURE__ */ React.createElement("br", null), "\uAE00\uB7EC\uBE0C\uB97C \uBA3C\uC800 \uD65C\uC131\uD654\uD558\uC138\uC694")
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            bottom: 200,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em",
            textTransform: "uppercase",
            height: 16,
            top: 571
          }
        },
        EN ? "STANDBY" : "STANDBY",
        /* @__PURE__ */ React.createElement(
          "span",
          {
            style: { color: "var(--screen-section-red)", margin: "0 8px" }
          },
          "\u25C6"
        ),
        "NODE R-03 \xB7 LINK OK"
      )
    ), state === "idle" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "idle",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 230,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-violet)",
            letterSpacing: ".4em"
          }
        },
        "TOTAL SACRIFICED"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "sa-ring-breath",
          style: {
            position: "absolute",
            top: 270,
            left: "50%",
            transform: "translateX(-50%)",
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(165,59,255,.18) 0%, #000 78%)",
            border: "3px solid #A53BFF",
            boxShadow: "0 0 36px rgba(165,59,255,.45), inset 0 0 36px rgba(165,59,255,.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "sa-idle-breath anim-count-impact",
            key: sacrificed,
            style: {
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              "data-nx-export": "number",
              "data-nx-shared": true,
              "data-nx-name": "05_sub_altar_02_idle_sacrificed",
              "data-nx-number-min": "0",
              "data-nx-number-max": "30",
              "data-nx-neon-pad": "20 30 0 30",
              style: {
                width: 140,
                height: 130,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Chakra Petch', sans-serif",
                fontWeight: 700,
                fontSize: 120,
                color: "#fff",
                textShadow: "0 0 24px rgba(165,59,255,.9)",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
                letterSpacing: 0
              }
            },
            sacrificed
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 4
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  width: 24,
                  height: 1,
                  background: "#A53BFF",
                  opacity: 0.6
                }
              }
            ),
            /* @__PURE__ */ React.createElement(
              "span",
              {
                style: {
                  fontFamily: "'JetBrains Mono',monospace",
                  fontWeight: 500,
                  fontSize: 22,
                  color: "#A53BFF",
                  letterSpacing: ".1em",
                  textShadow: "0 0 8px rgba(165,59,255,.5)"
                }
              },
              "MAX",
              " ",
              /* @__PURE__ */ React.createElement(
                "span",
                {
                  "data-nx-export": "number",
                  "data-nx-shared": true,
                  "data-nx-name": "05_sub_altar_02_idle_max",
                  "data-nx-number-min": "1",
                  "data-nx-number-max": "30",
                  "data-nx-neon-pad": "5",
                  style: {
                    display: "inline-block",
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1
                  }
                },
                maxLives
              )
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  width: 24,
                  height: 1,
                  background: "#A53BFF",
                  opacity: 0.6
                }
              }
            )
          )
        )
      )
    ), state === "tagging" && /* @__PURE__ */ React.createElement("div", { key: "tagging", style: { position: "absolute", inset: 0 } }, /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          top: 220,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: "'JetBrains Mono',monospace",
          fontSize: "var(--fs-section-label)",
          color: "var(--screen-section-violet)",
          letterSpacing: ".35em"
        }
      },
      "SACRIFICING\u2026"
    ), /* @__PURE__ */ React.createElement(
      "div",
      {
        "data-nx-export": "anim",
        "data-nx-name": "05_sub_altar_03_tagging_ring_anim",
        "data-nx-frame-range": "12-22",
        style: {
          position: "absolute",
          top: 266,
          left: 100,
          width: 280,
          height: 280
        }
      },
      /* @__PURE__ */ React.createElement(
        "svg",
        {
          viewBox: "0 0 280 280",
          width: "280",
          height: "280",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement("g", { stroke: "#A53BFF", strokeWidth: "2", fill: "none" }, /* @__PURE__ */ React.createElement("path", { d: "M 0 18 L 0 0 L 18 0" }), /* @__PURE__ */ React.createElement("path", { d: "M 262 0 L 280 0 L 280 18" }), /* @__PURE__ */ React.createElement("path", { d: "M 280 262 L 280 280 L 262 280" }), /* @__PURE__ */ React.createElement("path", { d: "M 18 280 L 0 280 L 0 262" })),
        /* @__PURE__ */ React.createElement("g", { stroke: "#A53BFF", strokeWidth: "1.5" }, /* @__PURE__ */ React.createElement("line", { x1: "140", y1: "8", x2: "140", y2: "22" }), /* @__PURE__ */ React.createElement("line", { x1: "140", y1: "258", x2: "140", y2: "272" }), /* @__PURE__ */ React.createElement("line", { x1: "8", y1: "140", x2: "22", y2: "140" }), /* @__PURE__ */ React.createElement("line", { x1: "258", y1: "140", x2: "272", y2: "140" })),
        /* @__PURE__ */ React.createElement("g", { stroke: "#6B00FF", strokeWidth: "1", opacity: "0.7" }, /* @__PURE__ */ React.createElement("line", { x1: "48", y1: "48", x2: "58", y2: "58" }), /* @__PURE__ */ React.createElement("line", { x1: "232", y1: "48", x2: "222", y2: "58" }), /* @__PURE__ */ React.createElement("line", { x1: "48", y1: "232", x2: "58", y2: "222" }), /* @__PURE__ */ React.createElement("line", { x1: "232", y1: "232", x2: "222", y2: "222" })),
        /* @__PURE__ */ React.createElement(
          "circle",
          {
            cx: "140",
            cy: "140",
            r: "130",
            stroke: "#6B00FF",
            strokeWidth: "1",
            fill: "none",
            opacity: "0.5"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "circle",
          {
            cx: "140",
            cy: "140",
            r: "118",
            stroke: "#A53BFF",
            strokeWidth: "1",
            fill: "none",
            strokeDasharray: "4 6",
            opacity: "0.6"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "circle",
          {
            cx: "140",
            cy: "140",
            r: "88",
            stroke: "#A53BFF",
            strokeWidth: "2",
            fill: "#120022"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "circle",
          {
            cx: "140",
            cy: "140",
            r: "78",
            stroke: "#6B00FF",
            strokeWidth: "1",
            fill: "none",
            opacity: "0.6"
          }
        ),
        /* @__PURE__ */ React.createElement(
          "g",
          {
            transform: "translate(140 140)",
            strokeLinejoin: "round",
            strokeLinecap: "round"
          },
          /* @__PURE__ */ React.createElement(
            "path",
            {
              d: "M 0 -18\r\n                         C 0 -26, -8 -32, -18 -32\r\n                         C -30 -32, -36 -22, -36 -12\r\n                         C -36 2, -22 12, 0 26\r\n                         C 22 12, 36 2, 36 -12\r\n                         C 36 -22, 30 -32, 18 -32\r\n                         C 8 -32, 0 -26, 0 -18 Z",
              stroke: "#A53BFF",
              strokeWidth: "2.5",
              fill: "rgba(165,59,255,.18)"
            }
          ),
          /* @__PURE__ */ React.createElement(
            "path",
            {
              d: "M -3 -22\r\n                         L -7 -10\r\n                         L 2 -2\r\n                         L -4 8\r\n                         L 3 16\r\n                         L 0 26\r\n                         L 3 16\r\n                         L -4 8\r\n                         L 2 -2\r\n                         L -7 -10 Z",
              fill: "#120022",
              stroke: "none",
              opacity: "0.95"
            }
          ),
          /* @__PURE__ */ React.createElement(
            "path",
            {
              d: "M 0 -22\r\n                         L -5 -10\r\n                         L 4 -2\r\n                         L -3 8\r\n                         L 5 16\r\n                         L 0 26",
              stroke: "#fff",
              strokeWidth: "1.8",
              fill: "none",
              opacity: "0.95"
            }
          ),
          /* @__PURE__ */ React.createElement("circle", { cx: "-10", cy: "-4", r: "1.2", fill: "#A53BFF", opacity: "0.7" }),
          /* @__PURE__ */ React.createElement("circle", { cx: "8", cy: "12", r: "1.2", fill: "#A53BFF", opacity: "0.7" }),
          /* @__PURE__ */ React.createElement("circle", { cx: "-14", cy: "6", r: "0.9", fill: "#6B00FF", opacity: "0.6" })
        ),
        /* @__PURE__ */ React.createElement(
          "text",
          {
            x: "140",
            y: "180",
            fill: "#A53BFF",
            textAnchor: "middle",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "11",
            letterSpacing: "4"
          },
          "HOLD"
        )
      ),
      Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30 - 90;
        const rad = angle * Math.PI / 180;
        const r = 103;
        const cx = 140 + Math.cos(rad) * r;
        const cy = 140 + Math.sin(rad) * r;
        const rot = angle + 90;
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: i,
            className: `nx-ring-seg nx-ring-seg-${i}`,
            style: {
              position: "absolute",
              left: cx - 3,
              top: cy - 10,
              width: 6,
              height: 20,
              background: "#A53BFF",
              transform: `rotate(${rot}deg)`,
              transformOrigin: "center"
            }
          }
        );
      })
    ), /* @__PURE__ */ React.createElement(BottomHint, { variant: "violet", label: "HOLD", w: 480, bottom: 88 }, EN ? "Keep the tag in place" : "\uD0DC\uADF8\uB97C \uB5BC\uC9C0 \uB9C8\uC138\uC694")), state === "alert" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "alert",
        className: "alert-shake-once",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement("div", { className: "sa-alert-stripes" }),
      /* @__PURE__ */ React.createElement("div", { className: "sa-alert-flash" }),
      /* @__PURE__ */ React.createElement("div", { className: "sa-alert-vignette" }),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 180,
            left: 16,
            right: 16,
            height: 28,
            overflow: "hidden",
            zIndex: 20,
            display: "flex",
            alignItems: "stretch",
            background: "rgba(168,6,6,.15)",
            borderTop: "1px solid rgba(255,0,4,.6)",
            borderBottom: "1px solid rgba(255,0,4,.6)",
            boxShadow: "0 0 10px rgba(255,0,4,.35), inset 0 0 8px rgba(255,0,4,.2)"
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              flex: "0 0 auto",
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "0 10px",
              background: "var(--has-signal-red)",
              color: "#000",
              fontFamily: "'JetBrains Mono',monospace",
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: ".3em",
              textTransform: "uppercase",
              zIndex: 2,
              boxShadow: "2px 0 6px rgba(0,0,0,.6)"
            }
          },
          /* @__PURE__ */ React.createElement(
            "span",
            {
              className: "sa-alert-badge-dot",
              style: {
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#000"
              }
            }
          ),
          /* @__PURE__ */ React.createElement("span", null, "SYS ALERT")
        ),
        /* @__PURE__ */ React.createElement("div", { style: { flex: 1, position: "relative", overflow: "hidden" } }, /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "sa-alert-marquee-inner",
            style: {
              whiteSpace: "nowrap",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: 11,
              lineHeight: "28px",
              color: "var(--has-signal-red)",
              letterSpacing: ".35em",
              textTransform: "uppercase",
              textShadow: "0 0 6px rgba(255,0,4,.6)"
            }
          },
          /* @__PURE__ */ React.createElement("span", null, "\u25B8 \uC704\uD5D8 \xB7 \uC0DD\uBA85 \uBBF8\uC18C\uC9C0 \uAC10\uC9C0 \xB7 SACRIFICE FAILED \xB7 \uC190\uC5D0 \uC0DD\uBA85\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 \xB7 CAPTURE A LIFE FIRST \xB7 \uACBD\uACE0 \xB7 ALERT \xB7 \uC2DC\uC2A4\uD15C \xB7 SYS ERR 0x4F4 \xB7 \uC81C\uB2E8\uC5D0\uC11C \uC7AC\uC2DC\uB3C4 \xB7 RETRY AT ALTAR \xB7\xA0"),
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u25B8 \uC704\uD5D8 \xB7 \uC0DD\uBA85 \uBBF8\uC18C\uC9C0 \uAC10\uC9C0 \xB7 SACRIFICE FAILED \xB7 \uC190\uC5D0 \uC0DD\uBA85\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 \xB7 CAPTURE A LIFE FIRST \xB7 \uACBD\uACE0 \xB7 ALERT \xB7 \uC2DC\uC2A4\uD15C \xB7 SYS ERR 0x4F4 \xB7 \uC81C\uB2E8\uC5D0\uC11C \uC7AC\uC2DC\uB3C4 \xB7 RETRY AT ALTAR \xB7\xA0")
        )),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "sa-alert-ts",
            style: {
              flex: "0 0 auto",
              display: "flex",
              alignItems: "center",
              padding: "0 10px",
              background: "rgba(0,0,0,.7)",
              borderLeft: "1px solid rgba(255,0,4,.6)",
              color: "var(--has-signal-red)",
              fontFamily: "'JetBrains Mono',monospace",
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: ".2em"
            }
          },
          "NOW"
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "sa-alert-dot",
          style: {
            position: "absolute",
            top: 280,
            left: 110,
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "var(--has-signal-red)",
            zIndex: 10
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "sa-alert-bang",
          style: {
            position: "absolute",
            top: 360,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'Chakra Petch',sans-serif",
            fontWeight: 700,
            fontSize: 72,
            color: "#fff",
            letterSpacing: ".05em",
            zIndex: 15
          }
        },
        "!"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "sa-alert-text",
          style: {
            position: "absolute",
            bottom: 160,
            left: 40,
            width: 400,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "var(--has-signal-red)",
            letterSpacing: ".04em",
            zIndex: 20
          }
        },
        EN ? "A life must be held" : "\uC0DD\uBA85\uC744 \uC18C\uC9C0\uD574\uC57C\uD569\uB2C8\uB2E4"
      ),
      /* @__PURE__ */ React.createElement(BottomHint, { variant: "red", label: "ALERT", w: 480, bottom: 88 }, EN ? "Capture a life first" : "\uC0DD\uBA85\uC744 \uBA3C\uC800 \uBE7C\uC557\uC73C\uC138\uC694.")
    ), state === "used" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "used",
        className: "anim-slam",
        style: { position: "absolute", inset: 0 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 230,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            color: "var(--screen-section-red)",
            letterSpacing: ".4em"
          }
        },
        "TOTAL SACRIFICED"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "sa-ring-breath",
          style: {
            position: "absolute",
            top: 270,
            left: "50%",
            transform: "translateX(-50%)",
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,0,4,.18) 0%, #000 78%)",
            border: "3px solid var(--has-signal-red)",
            boxShadow: "0 0 36px rgba(255,0,4,.45), inset 0 0 36px rgba(255,0,4,.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "sa-idle-breath anim-count-impact",
            key: sacrificed,
            style: {
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              "data-nx-export": "number",
              "data-nx-shared": true,
              "data-nx-name": "05_sub_altar_04_used_sacrificed",
              "data-nx-number-min": "0",
              "data-nx-number-max": "30",
              "data-nx-neon-pad": "20 30 0 30",
              style: {
                width: 140,
                height: 130,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Chakra Petch', sans-serif",
                fontWeight: 700,
                fontSize: 120,
                color: "#fff",
                textShadow: "0 0 24px rgba(255,0,4,.9)",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
                letterSpacing: 0
              }
            },
            sacrificed
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 4
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  width: 24,
                  height: 1,
                  background: "var(--has-signal-red)",
                  opacity: 0.6
                }
              }
            ),
            /* @__PURE__ */ React.createElement(
              "span",
              {
                style: {
                  fontFamily: "'JetBrains Mono',monospace",
                  fontWeight: 500,
                  fontSize: 22,
                  color: "var(--has-signal-red)",
                  letterSpacing: ".1em",
                  textShadow: "0 0 8px rgba(255,0,4,.5)"
                }
              },
              "MAX",
              " ",
              /* @__PURE__ */ React.createElement(
                "span",
                {
                  "data-nx-export": "number",
                  "data-nx-shared": true,
                  "data-nx-name": "05_sub_altar_04_used_max",
                  "data-nx-number-min": "1",
                  "data-nx-number-max": "30",
                  "data-nx-neon-pad": "5",
                  style: {
                    display: "inline-block",
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1
                  }
                },
                maxLives
              )
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  width: 24,
                  height: 1,
                  background: "var(--has-signal-red)",
                  opacity: 0.6
                }
              }
            )
          )
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 596,
            left: 42,
            width: 396,
            textAlign: "center",
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "#fff",
            lineHeight: 1.34,
            textShadow: "0 0 12px rgba(255,0,4,.65)"
          }
        },
        EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Already used.", /* @__PURE__ */ React.createElement("br", null), "Offer life at another sub altar or the main altar.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uC774\uBBF8 \uC0AC\uC6A9\uB41C \uC18C\uC81C\uB2E8\uC785\uB2C8\uB2E4", /* @__PURE__ */ React.createElement("br", null), "\uB2E4\uB978 \uC18C\uC81C\uB2E8 \uD639\uC740 \uB300\uC81C\uB2E8\uC5D0", /* @__PURE__ */ React.createElement("br", null), "\uC0DD\uBA85\uC744 \uBC14\uCCD0\uC8FC\uC138\uC694")
      )
    ), state === "hunter-victory" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "hv",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 40%, rgba(165,59,255,.32) 0%, #000 78%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 24,
          padding: "0 32px",
          textAlign: "center"
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            letterSpacing: ".5em",
            color: "var(--screen-section-violet)"
          }
        },
        EN ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 80,
          color: "var(--screen-section-violet)",
          split: 3,
          style: {
            letterSpacing: ".04em",
            textShadow: "0 0 32px rgba(165,59,255,.9)",
            textAlign: "center",
            display: "block",
            width: "100%"
          }
        },
        EN ? "TAGGER WINS" : "\uC220\uB798 \uC2B9\uB9AC"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      )
    ), state === "hunter-defeat" && /* @__PURE__ */ React.createElement(
      "div",
      {
        key: "hd",
        className: "result-panel-flash",
        style: {
          position: "absolute",
          inset: 0,
          background: "#A80606",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 24,
          padding: "0 32px",
          textAlign: "center"
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-section-label)",
            letterSpacing: ".5em",
            color: "#fff",
            opacity: 0.7
          }
        },
        EN ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam alert-shake-once" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 80,
          color: "#fff",
          split: 2.5,
          style: { letterSpacing: ".04em" }
        },
        EN ? "TAGGER LOSES" : "\uC220\uB798 \uD328\uBC30"
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: "var(--fs-result-sub)",
            color: "#fff"
          }
        },
        EN ? "Regroup at the altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "#fff",
            letterSpacing: ".4em",
            opacity: 0.6,
            marginTop: 8
          }
        },
        "DEVICE \xB7 TERMINATED"
      )
    ));
  }
  window.SubAltar = SubAltar;
  const GLOVE_COLORS = {
    violet: { main: "#A53BFF", dim: "rgba(165,59,255,.45)" },
    green: { main: "#3BFF72", dim: "rgba(59,255,114,.45)" },
    cyan: { main: "#3BD8FF", dim: "rgba(59,216,255,.45)" },
    red: { main: "#FF0004", dim: "rgba(255,0,4,.45)" },
    white: { main: "#FFFFFF", dim: "rgba(255,255,255,.40)" }
  };
  function GloveHintMini({ children, lang = "ko" }) {
    const EN = lang === "en";
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          left: 18,
          right: 18,
          top: 183,
          height: 20,
          zIndex: 36,
          textAlign: "center",
          fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
          fontWeight: 500,
          fontSize: 13,
          color: "#fff",
          letterSpacing: ".02em",
          lineHeight: 1.2
        }
      },
      children
    );
  }
  const TAGGER_HEART = { w: 110, h: 92, top: (240 - 92) / 2 };
  function HeartIcon({ color = "#FFFFFF", w = 130, h = 110, empty = false, emphasis = false }) {
    const HEART_D = `M100.5 162
           C 78 142, 50 122, 30 100
           C 10 78, 4 56, 14 36
           C 24 16, 50 8, 72 16
           C 86 21, 96 32, 100.5 44
           C 105 32, 115 21, 129 16
           C 151 8, 177 16, 187 36
           C 197 56, 191 78, 171 100
           C 151 122, 123 142, 100.5 162 Z`;
    if (empty) {
      return /* @__PURE__ */ React.createElement(
        "svg",
        {
          viewBox: "0 0 201 167",
          width: w,
          height: h,
          style: { display: "block" },
          xmlns: "http://www.w3.org/2000/svg"
        },
        /* @__PURE__ */ React.createElement(
          "path",
          {
            fill: "#1a1a1a",
            fillOpacity: "0.55",
            stroke: "#6A6A6A",
            strokeWidth: "3",
            strokeDasharray: "6 4",
            strokeLinejoin: "round",
            d: HEART_D
          }
        ),
        /* @__PURE__ */ React.createElement(
          "line",
          {
            x1: "56",
            y1: "78",
            x2: "145",
            y2: "78",
            stroke: "#5A5A5A",
            strokeWidth: "1",
            strokeDasharray: "2 4",
            opacity: "0.6"
          }
        )
      );
    }
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: "0 0 201 167",
        width: w,
        height: h,
        style: { display: "block", filter: `drop-shadow(0 0 ${emphasis ? 10 : 5}px ${color})` },
        xmlns: "http://www.w3.org/2000/svg"
      },
      /* @__PURE__ */ React.createElement(
        "path",
        {
          fill: color,
          fillOpacity: emphasis ? "0.38" : "0.18",
          stroke: color,
          strokeWidth: emphasis ? "5" : "4",
          strokeLinejoin: "round",
          d: HEART_D
        }
      ),
      /* @__PURE__ */ React.createElement(
        "path",
        {
          fill: "none",
          stroke: color,
          strokeWidth: "1.5",
          opacity: emphasis ? "0.82" : "0.5",
          d: "M 88 38 C 96 42, 100.5 50, 100.5 58"
        }
      )
    );
  }
  function AltarBeckonIcon({ color = "#A53BFF", w = 130, h = 110 }) {
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: "0 0 201 167",
        width: w,
        height: h,
        style: { display: "block", filter: `drop-shadow(0 0 5px ${color})` },
        xmlns: "http://www.w3.org/2000/svg"
      },
      [0, 1, 2].map((i) => /* @__PURE__ */ React.createElement(
        "polyline",
        {
          key: i,
          fill: "none",
          stroke: color,
          strokeWidth: "4",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          opacity: 0.4 + i * 0.2,
          points: `72,${10 + i * 14} 100.5,${28 + i * 14} 129,${10 + i * 14}`
        }
      )),
      /* @__PURE__ */ React.createElement(
        "polygon",
        {
          fill: color,
          fillOpacity: "0.22",
          stroke: color,
          strokeWidth: "3",
          strokeLinejoin: "round",
          points: "46,86 155,86 175,100 26,100"
        }
      ),
      /* @__PURE__ */ React.createElement(
        "polygon",
        {
          fill: color,
          fillOpacity: "0.10",
          stroke: color,
          strokeWidth: "3",
          strokeLinejoin: "round",
          points: "26,100 175,100 165,150 36,150"
        }
      ),
      /* @__PURE__ */ React.createElement(
        "polygon",
        {
          fill: color,
          fillOpacity: "0.6",
          stroke: color,
          strokeWidth: "2",
          points: "100.5,72 110,82 100.5,92 91,82"
        }
      ),
      /* @__PURE__ */ React.createElement("circle", { cx: "100.5", cy: "82", r: "2.2", fill: "#fff" }),
      /* @__PURE__ */ React.createElement(
        "line",
        {
          x1: "20",
          y1: "78",
          x2: "42",
          y2: "92",
          stroke: color,
          strokeWidth: "1.5",
          strokeDasharray: "3 3",
          opacity: "0.7"
        }
      ),
      /* @__PURE__ */ React.createElement(
        "line",
        {
          x1: "181",
          y1: "78",
          x2: "159",
          y2: "92",
          stroke: color,
          strokeWidth: "1.5",
          strokeDasharray: "3 3",
          opacity: "0.7"
        }
      )
    );
  }
  function BatteryRow({
    color = "#3BFF72",
    count = 4,
    w = 264,
    h = 86,
    filledLevel = 1,
    cellW = 48,
    cellH = 76,
    capW = 16,
    capH = 6
  }) {
    const fillW = cellW * 0.625, fillH = cellH * 0.62;
    const total = cellH + capH;
    const gap = (w - cellW * count) / (count + 1);
    const top = (h - total) / 2;
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: `0 0 ${w} ${h}`,
        width: w,
        height: h,
        style: { display: "block", filter: `drop-shadow(0 0 3px ${color})` },
        xmlns: "http://www.w3.org/2000/svg"
      },
      Array.from({ length: count }).map((_, i) => {
        const cx = gap + i * (cellW + gap);
        const bodyY = top + capH;
        const capX = cx + (cellW - capW) / 2;
        const fillX = cx + (cellW - fillW) / 2;
        const fillY = bodyY + (cellH - fillH) / 2;
        return /* @__PURE__ */ React.createElement("g", { key: i }, /* @__PURE__ */ React.createElement("rect", { x: capX, y: top, width: capW, height: capH, fill: color }), /* @__PURE__ */ React.createElement(
          "rect",
          {
            x: cx,
            y: bodyY,
            width: cellW,
            height: cellH,
            fill: color,
            fillOpacity: "0.08",
            stroke: color,
            strokeWidth: "1.5"
          }
        ), i / count < filledLevel && /* @__PURE__ */ React.createElement(
          "rect",
          {
            x: fillX,
            y: fillY,
            width: fillW,
            height: fillH,
            fill: color
          }
        ));
      })
    );
  }
  function BatteryHeldDisplay({
    color,
    exportName,
    w = 264,
    h = 86,
    cellW,
    cellH,
    capW,
    capH,
    initialCount = 4
  }) {
    const [count, setCount] = React.useState(initialCount);
    const numRef = React.useRef(null);
    React.useEffect(() => {
      setCount(initialCount);
    }, [initialCount]);
    React.useEffect(() => {
      const el = numRef.current;
      if (!el) return;
      const obs = new MutationObserver(() => {
        const v = parseInt(el.textContent, 10);
        if (Number.isFinite(v)) setCount(v);
      });
      obs.observe(el, { childList: true, characterData: true, subtree: true });
      return () => obs.disconnect();
    }, []);
    React.useEffect(() => {
      window.__nx_count_ready = true;
    });
    const filledLevel = Math.min(4, Math.max(0, count)) / 4;
    return /* @__PURE__ */ React.createElement("div", { style: { position: "relative", width: w, height: h } }, /* @__PURE__ */ React.createElement(
      BatteryRow,
      {
        color,
        count: 4,
        w,
        h,
        cellW,
        cellH,
        capW,
        capH,
        filledLevel
      }
    ), /* @__PURE__ */ React.createElement(
      "span",
      {
        ref: numRef,
        "data-nx-export": "number-static",
        "data-nx-name": exportName,
        "data-nx-number-min": "0",
        "data-nx-number-max": "4",
        style: {
          position: "absolute",
          inset: 0,
          opacity: 0,
          color: "transparent",
          fontSize: 1,
          pointerEvents: "none"
        }
      },
      count
    ));
  }
  function GloveResultBanner({ title, sub, color, alert, en }) {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        className: `result-panel-flash ${alert ? "alert-shake-once" : ""}`,
        style: {
          position: "absolute",
          inset: 0,
          background: alert ? "#A80606" : `radial-gradient(circle at 50% 45%, ${color}33 0%, #000 72%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          zIndex: 30
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "var(--fs-meta)",
            letterSpacing: ".4em",
            color: alert ? "rgba(255,255,255,.7)" : color
          }
        },
        en ? "RESULT" : "RESULT \xB7 \uACB0\uACFC"
      ),
      /* @__PURE__ */ React.createElement("div", { className: "result-slam" }, /* @__PURE__ */ React.createElement(
        GlitchText,
        {
          size: 36,
          split: 2,
          color: alert ? "#fff" : color,
          style: {
            letterSpacing: ".04em",
            textShadow: alert ? "none" : `0 0 8px ${color}66`,
            textAlign: "center"
          }
        },
        title
      )),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            fontFamily: en ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 14,
            color: "#fff",
            animationDelay: ".3s"
          }
        },
        sub
      )
    );
  }
  function SkullIcon({ color = "#FF0004", w = 14, h = 12 }) {
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: "0 0 100 90",
        width: w,
        height: h,
        style: { display: "block", filter: `drop-shadow(0 0 3px ${color})` },
        xmlns: "http://www.w3.org/2000/svg"
      },
      /* @__PURE__ */ React.createElement(
        "path",
        {
          fill: color,
          stroke: color,
          strokeWidth: "2",
          strokeLinejoin: "round",
          d: "M50 6\r\n           C 18 6, 10 38, 18 60\r\n           C 22 68, 28 70, 28 80\r\n           L 36 80 L 36 72 L 44 72 L 44 80 L 56 80 L 56 72 L 64 72 L 64 80 L 72 80\r\n           C 72 70, 78 68, 82 60\r\n           C 90 38, 82 6, 50 6 Z"
        }
      ),
      /* @__PURE__ */ React.createElement("ellipse", { cx: "34", cy: "44", rx: "11", ry: "13", fill: "#000" }),
      /* @__PURE__ */ React.createElement("ellipse", { cx: "66", cy: "44", rx: "11", ry: "13", fill: "#000" }),
      /* @__PURE__ */ React.createElement("polygon", { points: "50,56 44,68 56,68", fill: "#000" })
    );
  }
  function BatteryIcon({ color, w = 18, h = 30 }) {
    const capH = 3;
    const cellH = h - capH;
    const capW = w * 0.45;
    const fillW = w * 0.6;
    const fillH = cellH * 0.62;
    const capX = (w - capW) / 2;
    const fillX = (w - fillW) / 2;
    const fillY = capH + (cellH - fillH) / 2;
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: `0 0 ${w} ${h}`,
        width: w,
        height: h,
        style: {
          display: "block",
          filter: `drop-shadow(0 0 3px ${color})`
        },
        xmlns: "http://www.w3.org/2000/svg"
      },
      /* @__PURE__ */ React.createElement("rect", { x: capX, y: 0, width: capW, height: capH, fill: color }),
      /* @__PURE__ */ React.createElement(
        "rect",
        {
          x: 0,
          y: capH,
          width: w,
          height: cellH,
          fill: color,
          fillOpacity: "0.08",
          stroke: color,
          strokeWidth: "1.5"
        }
      ),
      /* @__PURE__ */ React.createElement("rect", { x: fillX, y: fillY, width: fillW, height: fillH, fill: color })
    );
  }
  function IconGrid({
    Icon,
    count,
    rows: maxRows,
    cols: maxCols,
    color,
    w: baseW,
    h: baseH,
    rowGap = 2,
    containerW = 156,
    maxScale = 3,
    // base 의 최대 N 배까지 확대
    centerVertical = true
  }) {
    const containerH = maxRows * (baseH + rowGap);
    const N = Math.max(0, Math.min(maxRows * maxCols, count));
    if (N === 0) {
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          style: { position: "relative", width: containerW, height: containerH }
        }
      );
    }
    let effectiveCols, effectiveRows;
    if (N <= maxCols) {
      effectiveCols = N;
      effectiveRows = 1;
    } else {
      effectiveRows = Math.min(maxRows, Math.ceil(N / maxCols));
      effectiveCols = Math.ceil(N / effectiveRows);
    }
    const cellH = containerH / effectiveRows;
    const cellW = containerW / effectiveCols;
    const aspect = baseW / baseH;
    let h = Math.min(cellH - rowGap, baseH * maxScale);
    let w = h * aspect;
    if (w > cellW * 0.95) {
      w = Math.min(cellW * 0.95, baseW * maxScale);
      h = w / aspect;
    }
    if (h < baseH) {
      h = baseH;
      w = baseW;
    }
    const rowH = h + rowGap;
    const step = effectiveCols > 1 ? Math.min(w, (containerW - w) / (effectiveCols - 1)) : 0;
    const offsetX = 0;
    const offsetY = 0;
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: { position: "relative", width: containerW, height: containerH }
      },
      Array.from({ length: N }).map((_, i) => {
        const r = Math.floor(i / effectiveCols);
        const c = i % effectiveCols;
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: i,
            style: {
              position: "absolute",
              left: offsetX + c * step,
              top: offsetY + r * rowH,
              zIndex: c
            }
          },
          /* @__PURE__ */ React.createElement(Icon, { color, w, h })
        );
      })
    );
  }
  function BigLevel({ value, color }) {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: ".5em",
            color,
            textShadow: `0 0 6px ${color}66`,
            paddingLeft: ".5em"
          }
        },
        "LEVEL"
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            fontFamily: "'Major Mono Display', monospace",
            fontSize: 80,
            fontWeight: 400,
            lineHeight: 0.9,
            color: "#fff",
            textShadow: `0 0 14px ${color}cc, 0 0 4px ${color}, 0 0 2px #fff`,
            letterSpacing: "-.04em"
          }
        },
        value
      )
    );
  }
  function NumStat({
    type = "number-static",
    name,
    min,
    max,
    pad,
    initial,
    padBottom = 0,
    className,
    containerStyle,
    children
  }) {
    const [count, setCount] = React.useState(initial);
    const numRef = React.useRef(null);
    React.useEffect(() => {
      setCount(initial);
    }, [initial]);
    React.useEffect(() => {
      const el = numRef.current;
      if (!el) return;
      const obs = new MutationObserver(() => {
        const v = parseInt(el.textContent, 10);
        if (Number.isFinite(v)) setCount(v);
      });
      obs.observe(el, { childList: true, characterData: true, subtree: true });
      return () => obs.disconnect();
    }, []);
    React.useEffect(() => {
      window.__nx_count_ready = true;
    });
    const tagAttrs = {
      "data-nx-export": type,
      "data-nx-name": name,
      "data-nx-number-min": String(min),
      "data-nx-number-max": String(max)
    };
    if (pad != null) tagAttrs["data-nx-number-pad"] = String(pad);
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        className,
        style: {
          position: "relative",
          paddingBottom: padBottom,
          ...containerStyle
        }
      },
      typeof children === "function" ? children(count) : children,
      /* @__PURE__ */ React.createElement(
        "span",
        {
          ref: numRef,
          ...tagAttrs,
          style: {
            position: "absolute",
            inset: 0,
            opacity: 0,
            color: "transparent",
            fontSize: 1,
            pointerEvents: "none"
          }
        },
        count
      )
    );
  }
  function StatBlock({ label, en, children }) {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          gap: 6
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            height: 18,
            overflow: "hidden",
            fontFamily: en ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 13,
            color: "rgba(255,255,255,.92)",
            letterSpacing: en ? ".1em" : ".04em",
            textTransform: en ? "uppercase" : "none"
          }
        },
        label
      ),
      children
    );
  }
  function GloveStatsScreen({
    color,
    en,
    role,
    level = 7,
    livesTaken = 6,
    // 술래: 빼앗은 생명 (0~30)
    livesLost = 2,
    // 생존자: 빼앗긴 생명 (0~30)
    batteriesGained = 4
    // 생존자: 얻은 배터리 (0~20)
  }) {
    const isTagger = role === "tagger";
    const LEVEL = String(level).padStart(2, "0");
    const stateName = isTagger ? "tagger-result" : "player-result";
    const baseName = `06_glove_${stateName}`;
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "anim-slam",
        style: {
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 28% 55%, ${color}33 0%, #000 72%)`,
          zIndex: 30
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: 36,
            bottom: 8,
            left: 142,
            width: 1,
            background: `linear-gradient(180deg, transparent 0%, ${color}88 20%, ${color}88 80%, transparent 100%)`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        NumStat,
        {
          type: "number",
          name: `${baseName}_level`,
          min: 0,
          max: 99,
          pad: 2,
          initial: level,
          className: "anim-fade-up",
          containerStyle: {
            position: "absolute",
            top: 36,
            bottom: 8,
            left: 0,
            width: 142,
            animationDelay: ".1s"
          }
        },
        (c) => /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }
          },
          /* @__PURE__ */ React.createElement(BigLevel, { value: String(c).padStart(2, "0"), color })
        )
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "anim-fade-up",
          style: {
            position: "absolute",
            top: 36,
            bottom: 8,
            left: 152,
            right: 12,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            paddingLeft: 6,
            animationDelay: ".2s"
          }
        },
        isTagger ? /* @__PURE__ */ React.createElement(
          NumStat,
          {
            name: `${baseName}_lives_taken`,
            min: 0,
            max: 30,
            initial: livesTaken
          },
          (c) => /* @__PURE__ */ React.createElement(StatBlock, { label: en ? "Lives taken" : "\uBE7C\uC557\uC740 \uC0DD\uBA85", en }, /* @__PURE__ */ React.createElement(
            IconGrid,
            {
              Icon: HeartIcon,
              count: c,
              rows: 5,
              cols: 6,
              color,
              w: 22,
              h: 19,
              rowGap: 3,
              containerW: 156
            }
          ))
        ) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
          NumStat,
          {
            name: `${baseName}_lives_lost`,
            min: 0,
            max: 30,
            initial: livesLost
          },
          (c) => /* @__PURE__ */ React.createElement(StatBlock, { label: en ? "Lives lost" : "\uBE7C\uC557\uAE34 \uC0DD\uBA85", en }, /* @__PURE__ */ React.createElement(
            IconGrid,
            {
              Icon: SkullIcon,
              count: c,
              rows: 3,
              cols: 10,
              color: "#FF4D4D",
              w: 14,
              h: 12,
              rowGap: 2,
              containerW: 156
            }
          ))
        ), /* @__PURE__ */ React.createElement(
          NumStat,
          {
            name: `${baseName}_batteries_gained`,
            min: 0,
            max: 20,
            initial: batteriesGained,
            padBottom: 20
          },
          (c) => /* @__PURE__ */ React.createElement(StatBlock, { label: en ? "Batteries" : "\uC5BB\uC740 \uBC30\uD130\uB9AC", en }, /* @__PURE__ */ React.createElement(
            IconGrid,
            {
              Icon: BatteryIcon,
              count: c,
              rows: 3,
              cols: 7,
              color,
              w: 14,
              h: 20,
              rowGap: 2,
              containerW: 156
            }
          ))
        ))
      )
    );
  }
  function GloveProgressRibbon({ pct, color }) {
    const filled = Math.round(320 * Math.min(100, Math.max(0, pct)) / 100);
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          height: 6,
          background: "rgba(255,255,255,.06)",
          borderBottom: `1px solid ${color}`,
          zIndex: 35
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            width: filled,
            height: "100%",
            background: color,
            boxShadow: `0 0 6px ${color}`
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            right: 6,
            top: 8,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 9,
            color,
            letterSpacing: ".25em"
          }
        },
        pct,
        "%"
      )
    );
  }
  function Glove({
    state = "ready",
    reviveProgress = 52,
    batteryCount = 4,
    lang = "ko",
    id = "GL01",
    // 결과 통계 화면 (tagger-result / player-result) prop
    level = 7,
    livesTaken = 6,
    // 술래: 빼앗은 생명 (0~30)
    livesLost = 2,
    // 생존자: 빼앗긴 생명 (0~30)
    batteriesGained = 4
    // 생존자: 얻은 배터리 (0~20)
  }) {
    const EN = lang === "en";
    const variant = state.startsWith("tagger") ? "violet" : state.startsWith("player") ? "green" : state.startsWith("revival") ? "cyan" : "red";
    const roleColor = GLOVE_COLORS[variant].main;
    return /* @__PURE__ */ React.createElement(
      Screen,
      {
        w: 320,
        h: 240,
        variant,
        intensity: "light",
        crash: "subtle",
        decor: "off"
      },
      state === "ready" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "ready",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "anim-ready-blink",
            style: {
              position: "absolute",
              top: 66,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-red)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
              height: 20
            }
          },
          EN ? "EXPLORING" : "\uB9F5 \uD0D0\uC0C9"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              top: 104,
              left: 24,
              width: 272,
              textAlign: "center",
              fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: "#fff",
              lineHeight: 1.4,
              height: 46
            }
          },
          EN ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Tagger has not been chosen yet.", /* @__PURE__ */ React.createElement("br", null), "Please explore the map thoroughly.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "\uC220\uB798\uAC00 \uC544\uC9C1 \uACB0\uC815\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.", /* @__PURE__ */ React.createElement("br", null), "\uB9F5\uC744 \uAF3C\uAF3C\uD788 \uD0D0\uC0C9\uD574\uC8FC\uC138\uC694.")
        )
      ),
      state === "tagger-idle" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "tagger-idle",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              top: TAGGER_HEART.top,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center"
            }
          },
          /* @__PURE__ */ React.createElement(HeartIcon, { empty: true, w: TAGGER_HEART.w, h: TAGGER_HEART.h })
        )
      ),
      state === "tagger-blink" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "tagger-blink",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "ambient-glow-violet",
            style: {
              position: "absolute",
              top: TAGGER_HEART.top,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center"
            }
          },
          /* @__PURE__ */ React.createElement(
            AltarBeckonIcon,
            {
              color: roleColor,
              w: TAGGER_HEART.w,
              h: TAGGER_HEART.h
            }
          )
        ),
        /* @__PURE__ */ React.createElement(GloveHintMini, { lang }, EN ? "Tag the altar to activate." : "\uC81C\uB2E8\uC5D0 \uD0DC\uADF8\uD558\uC5EC \uAE00\uB7EC\uBE0C\uB97C \uD65C\uC131\uD654")
      ),
      state === "tagger-hold" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "tagger-hold",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "ambient-glow-violet",
            style: {
              position: "absolute",
              top: TAGGER_HEART.top,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center"
            }
          },
          /* @__PURE__ */ React.createElement(
            HeartIcon,
            {
              color: "#C95CFF",
              w: TAGGER_HEART.w,
              h: TAGGER_HEART.h,
              emphasis: true
            }
          )
        ),
        /* @__PURE__ */ React.createElement(GloveHintMini, { lang }, EN ? "Sacrifice a life to take it back." : "\uC0DD\uBA85\uC744 \uBC14\uCCD0\uC57C \uB2E4\uC2DC \uBE7C\uC557\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4")
      ),
      state === "tagger-catche" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "tagger-catche",
          className: "anim-slam",
          style: {
            position: "absolute",
            inset: 0,
            zIndex: 40,
            background: "radial-gradient(circle at 30% 40%, #A53BFF 0%, #000 70%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9,
              color: roleColor,
              letterSpacing: ".4em",
              opacity: 0.8
            }
          },
          "0xCATCHE \xB7 LIFE_TAKEN"
        ),
        /* @__PURE__ */ React.createElement(
          GlitchText,
          {
            size: 32,
            split: 3,
            color: "#fff",
            style: {
              letterSpacing: ".06em",
              textShadow: "0 0 10px rgba(165,59,255,.6)"
            }
          },
          EN ? "CAPTURED" : "\uD3EC\uD68D"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 12,
              color: "#fff",
              opacity: 0.85
            }
          },
          EN ? "Life transferring.." : "\uC0DD\uBA85\uC744 \uBE7C\uC557\uACE0 \uC788\uC2B5\uB2C8\uB2E4.."
        )
      ),
      state === "player-idle" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "player-idle",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "ambient-glow-green",
            style: {
              position: "absolute",
              top: 74,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center"
            }
          },
          /* @__PURE__ */ React.createElement(
            BatteryHeldDisplay,
            {
              color: roleColor,
              w: 264,
              h: 86,
              exportName: "06_glove_player-idle_battery_count",
              initialCount: batteryCount
            }
          )
        ),
        /* @__PURE__ */ React.createElement(GloveHintMini, { lang }, EN ? "Hide. Survive. Escape.." : "\uC228\uACE0, \uB3C4\uB9DD\uCE58\uACE0, \uD0C8\uCD9C\uD558\uC138\uC694..")
      ),
      state === "revival-idle" && (() => {
        const cols = 32, rows = 8;
        const rand = (n) => {
          const t = Math.sin(7 + n * 12.9898) * 43758.5453;
          return t - Math.floor(t);
        };
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: "revival-idle",
            className: "anim-slam",
            style: { position: "absolute", inset: 0 }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                position: "absolute",
                top: 74,
                left: 24,
                right: 24,
                height: 86,
                overflow: "hidden"
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }
              },
              /* @__PURE__ */ React.createElement(
                BatteryHeldDisplay,
                {
                  color: roleColor,
                  w: 264,
                  h: 86,
                  exportName: "06_glove_revival-idle_battery_count",
                  initialCount: batteryCount
                }
              )
            ),
            /* @__PURE__ */ React.createElement(
              "svg",
              {
                viewBox: `0 0 ${cols * 8} ${rows * 8}`,
                preserveAspectRatio: "none",
                width: "100%",
                height: "100%",
                style: {
                  position: "absolute",
                  inset: 0,
                  display: "block",
                  opacity: 0.65,
                  mixBlendMode: "screen",
                  pointerEvents: "none"
                }
              },
              Array.from({ length: cols * rows }).map((_, i) => {
                const r = rand(i);
                if (r < 0.65) return null;
                const cc = i % cols, rr = Math.floor(i / cols);
                const fill = r > 0.92 ? "#FF0004" : r > 0.84 ? "#fff" : roleColor;
                const op = 0.55 + rand(i * 1.7) * 0.4;
                return /* @__PURE__ */ React.createElement(
                  "rect",
                  {
                    key: i,
                    x: cc * 8,
                    y: rr * 8,
                    width: "6",
                    height: "6",
                    fill,
                    fillOpacity: op
                  }
                );
              })
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  position: "absolute",
                  top: 4,
                  left: 4,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 8,
                  color: "#FF0004",
                  letterSpacing: ".25em",
                  textShadow: "0 0 3px rgba(0,0,0,.9)",
                  zIndex: 4
                }
              },
              "0xDEAD"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              {
                style: {
                  position: "absolute",
                  bottom: 4,
                  right: 4,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 8,
                  color: "#fff",
                  letterSpacing: ".25em",
                  textShadow: "0 0 3px rgba(0,0,0,.9)",
                  zIndex: 4
                }
              },
              "BUF \xB7 CORRUPT"
            )
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                position: "absolute",
                top: 106,
                left: "50%",
                transform: "translateX(-50%) rotate(-3deg)",
                padding: "4px 12px",
                background: "#0A3D62",
                border: `1px solid ${GLOVE_COLORS.cyan.main}`,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: ".25em",
                color: "#fff",
                boxShadow: `0 0 10px ${GLOVE_COLORS.cyan.dim}`,
                zIndex: 6,
                whiteSpace: "nowrap"
              }
            },
            "\u26A0 CELL \xB7 DEAD"
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              "data-nx-gauge": "revival-idle",
              style: {
                position: "absolute",
                top: 38,
                left: 24,
                right: 24,
                height: 18,
                border: `1px solid ${roleColor}`,
                background: "rgba(0,0,0,.6)",
                boxShadow: `0 0 6px ${GLOVE_COLORS.cyan.dim}, inset 0 0 4px ${GLOVE_COLORS.cyan.dim}`,
                padding: 2
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                "data-nx-gauge-fill": true,
                style: {
                  width: `${Math.max(0, Math.min(100, reviveProgress))}%`,
                  height: "100%",
                  background: roleColor,
                  boxShadow: `0 0 6px ${roleColor}`
                }
              }
            )
          ),
          /* @__PURE__ */ React.createElement(GloveHintMini, { lang }, EN ? "Find a survivor. Scan their sensor." : "\uC0DD\uC874\uC790\uB97C \uCC3E\uC544 \uC13C\uC11C\uB97C \uC778\uC2DD\uD558\uC138\uC694")
        );
      })(),
      state === "revival-connect" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "revival-connect",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(GloveProgressRibbon, { pct: reviveProgress, color: roleColor }),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              top: 68,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
              opacity: 0.35
            }
          },
          /* @__PURE__ */ React.createElement(
            BatteryRow,
            {
              color: roleColor,
              w: 264,
              h: 86,
              filledLevel: reviveProgress / 100
            }
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "result-slam",
            style: {
              position: "absolute",
              top: 27,
              left: 22,
              right: 22,
              background: "rgba(0,0,0,.92)",
              border: `2px solid ${roleColor}`,
              boxShadow: `0 0 8px ${GLOVE_COLORS.cyan.dim}, inset 0 0 6px ${GLOVE_COLORS.cyan.dim}`,
              padding: "14px 14px 16px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              zIndex: 38,
              height: 163
            }
          },
          [
            { t: -3, l: -3, bt: 1, bl: 1 },
            { t: -3, r: -3, bt: 1, br: 1 },
            { b: -3, l: -3, bb: 1, bl: 1 },
            { b: -3, r: -3, bb: 1, br: 1 }
          ].map((p, i) => /* @__PURE__ */ React.createElement(
            "span",
            {
              key: i,
              style: {
                position: "absolute",
                width: 8,
                height: 8,
                top: p.t,
                bottom: p.b,
                left: p.l,
                right: p.r,
                borderTop: p.bt ? `2px solid ${roleColor}` : void 0,
                borderBottom: p.bb ? `2px solid ${roleColor}` : void 0,
                borderLeft: p.bl ? `2px solid ${roleColor}` : void 0,
                borderRight: p.br ? `2px solid ${roleColor}` : void 0
              }
            }
          )),
          /* @__PURE__ */ React.createElement(
            "svg",
            {
              viewBox: "0 0 180 100",
              width: 96,
              height: 54,
              style: {
                display: "block",
                filter: `drop-shadow(0 0 6px ${roleColor})`
              },
              xmlns: "http://www.w3.org/2000/svg"
            },
            Array.from({ length: 12 }).map((_, i) => {
              const a = i * 30 * Math.PI / 180;
              const r1 = 22, r2 = 32;
              return /* @__PURE__ */ React.createElement(
                "line",
                {
                  key: i,
                  x1: 90 + Math.cos(a) * r1,
                  y1: 50 + Math.sin(a) * r1,
                  x2: 90 + Math.cos(a) * r2,
                  y2: 50 + Math.sin(a) * r2,
                  stroke: roleColor,
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  opacity: "0.7"
                }
              );
            }),
            /* @__PURE__ */ React.createElement("circle", { cx: "90", cy: "50", r: "9", fill: roleColor, opacity: "0.45" }),
            /* @__PURE__ */ React.createElement("circle", { cx: "90", cy: "50", r: "4.5", fill: "#fff", opacity: "0.95" }),
            /* @__PURE__ */ React.createElement("g", { transform: "rotate(-25 90 50)" }, /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "20",
                y: "38",
                width: "44",
                height: "36",
                rx: "8",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "22",
                y: "14",
                width: "9",
                height: "28",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "33",
                y: "8",
                width: "9",
                height: "34",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "44",
                y: "8",
                width: "9",
                height: "34",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "55",
                y: "14",
                width: "9",
                height: "28",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "60",
                y: "48",
                width: "20",
                height: "10",
                rx: "5",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            )),
            /* @__PURE__ */ React.createElement("g", { transform: "translate(180 0) scale(-1 1) rotate(-25 90 50)" }, /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "20",
                y: "38",
                width: "44",
                height: "36",
                rx: "8",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "22",
                y: "14",
                width: "9",
                height: "28",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "33",
                y: "8",
                width: "9",
                height: "34",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "44",
                y: "8",
                width: "9",
                height: "34",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "55",
                y: "14",
                width: "9",
                height: "28",
                rx: "4",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ), /* @__PURE__ */ React.createElement(
              "rect",
              {
                x: "60",
                y: "48",
                width: "20",
                height: "10",
                rx: "5",
                fill: `${roleColor}26`,
                stroke: roleColor,
                strokeWidth: "2.5"
              }
            ))
          ),
          /* @__PURE__ */ React.createElement("div", { style: { height: 4 } }),
          /* @__PURE__ */ React.createElement(
            GlitchText,
            {
              size: 22,
              split: 1.4,
              color: "#fff",
              style: {
                letterSpacing: ".05em",
                textShadow: `0 0 6px ${GLOVE_COLORS.cyan.dim}`
              }
            },
            EN ? "CONNECTED" : "\uCEE8\uD0DD \uC131\uACF5"
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                fontFamily: EN ? "'Chakra Petch',sans-serif" : "'Noto Sans KR',sans-serif",
                fontWeight: 500,
                fontSize: 12,
                color: "#fff",
                textAlign: "center"
              }
            },
            EN ? "Revive cooldown decreasing." : "\uBD80\uD65C \uB300\uAE30\uC2DC\uAC04\uC774 \uAC10\uC18C\uD569\uB2C8\uB2E4"
          )
        )
      ),
      state === "revival-revive" && /* @__PURE__ */ React.createElement(
        "div",
        {
          key: "revival-revive",
          className: "anim-slam",
          style: { position: "absolute", inset: 0 }
        },
        /* @__PURE__ */ React.createElement(GloveProgressRibbon, { pct: 100, color: roleColor }),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              position: "absolute",
              top: 38,
              left: 24,
              right: 24,
              height: 18,
              border: `1px solid ${roleColor}`,
              background: "rgba(0,0,0,.6)",
              boxShadow: `0 0 6px ${GLOVE_COLORS.cyan.dim}, inset 0 0 4px ${GLOVE_COLORS.cyan.dim}`,
              padding: 2
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                width: "100%",
                height: "100%",
                background: roleColor,
                boxShadow: `0 0 6px ${roleColor}`
              }
            }
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            {
              style: {
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingTop: 1
              }
            },
            /* @__PURE__ */ React.createElement(
              GlitchText,
              {
                size: 12,
                split: 1.4,
                color: "#000",
                style: {
                  letterSpacing: ".06em",
                  fontWeight: 700
                }
              },
              EN ? "REVIVING" : "\uBD80\uD65C \uB300\uAE30\uC911"
            )
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "ambient-glow-cyan",
            style: {
              position: "absolute",
              top: 74,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center"
            }
          },
          /* @__PURE__ */ React.createElement(
            BatteryHeldDisplay,
            {
              color: roleColor,
              w: 264,
              h: 86,
              exportName: "06_glove_revival-revive_battery_count",
              initialCount: batteryCount
            }
          )
        ),
        /* @__PURE__ */ React.createElement(GloveHintMini, { lang }, EN ? "Stand by \u2014 returning to play soon." : "\uACE7 \uC0DD\uC874\uC790\uB85C \uBCF5\uADC0\uD569\uB2C8\uB2E4")
      ),
      state === "tagger-win" && /* @__PURE__ */ React.createElement(
        GloveResultBanner,
        {
          color: "#A53BFF",
          title: EN ? "TAGGER WINS" : "\uC220\uB798 \uC2B9\uB9AC",
          sub: EN ? "Regroup at altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694",
          en: EN
        }
      ),
      state === "tagger-lose" && /* @__PURE__ */ React.createElement(
        GloveResultBanner,
        {
          color: "#fff",
          alert: true,
          title: EN ? "TAGGER LOSE" : "\uC220\uB798 \uD328\uBC30",
          sub: EN ? "Regroup at altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694",
          en: EN
        }
      ),
      state === "player-win" && /* @__PURE__ */ React.createElement(
        GloveResultBanner,
        {
          color: "#3BFF72",
          title: EN ? "SURVIVORS WIN" : "\uC0DD\uC874\uC790 \uC2B9\uB9AC",
          sub: EN ? "Regroup at altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694",
          en: EN
        }
      ),
      state === "player-lose" && /* @__PURE__ */ React.createElement(
        GloveResultBanner,
        {
          color: "#fff",
          alert: true,
          title: EN ? "SURVIVORS LOSE" : "\uC0DD\uC874\uC790 \uD328\uBC30",
          sub: EN ? "Regroup at altar" : "\uC81C\uB2E8\uC73C\uB85C \uBAA8\uC5EC\uC8FC\uC138\uC694",
          en: EN
        }
      ),
      state === "tagger-result" && /* @__PURE__ */ React.createElement(
        GloveStatsScreen,
        {
          color: "#A53BFF",
          en: EN,
          role: "tagger",
          level,
          livesTaken
        }
      ),
      state === "player-result" && /* @__PURE__ */ React.createElement(
        GloveStatsScreen,
        {
          color: "#3BFF72",
          en: EN,
          role: "player",
          level,
          livesLost,
          batteriesGained
        }
      )
    );
  }
  window.Glove = Glove;
})();
