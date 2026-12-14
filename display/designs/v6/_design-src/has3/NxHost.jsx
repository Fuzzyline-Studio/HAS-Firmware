// Nextion export host helpers — shared across every device HTML.
//
// Exposes (via window.NxHost):
//   Slot({ name, size, children })
//     Outer exporter-tagged wrapper. Always emits:
//       data-nx-export="jpg"           → captured as JPG by default
//       data-nx-anim-detect            → auto-promotes to anim when CSS
//                                        animations run inside the subtree
//       data-nx-auto-root              → lets the exporter size the
//                                        capture rect from the content
//     and a visible host-label above it so humans can skim the output.
//
//   mount(specs, { size, rootId })
//     Given [{ name, size?, content }, ...], renders each inside a Slot
//     and signals window.__nxReady once React has painted. Defaults:
//       size   = "800x480"
//       rootId = "root"

window.NxHost = (() => {
  function Slot({ name, size = "800x480", children }) {
    return (
      <div className="slot-outer">
        <div className="host-label">{name}</div>
        <div
          data-nx-export="jpg"
          data-nx-anim-detect
          data-nx-name={name}
          data-nx-size={size}
          data-nx-auto-root
          style={{ display: "inline-block" }}
        >
          {children}
        </div>
      </div>
    );
  }

  function mount(specs, { size = "800x480", rootId = "root" } = {}) {
    const slots = specs.map((spec, i) => (
      <Slot
        key={spec.key ?? spec.name ?? i}
        name={spec.name}
        size={spec.size ?? size}
      >
        {spec.content}
      </Slot>
    ));
    ReactDOM.createRoot(document.getElementById(rootId)).render(<>{slots}</>);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        window.__nxReady = true;
      }),
    );
  }

  return { Slot, mount };
})();
