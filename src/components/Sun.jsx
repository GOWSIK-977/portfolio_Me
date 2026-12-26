import ShaderSun from '../../sun/Sun.jsx';

export default function Sun({ onClick, isDimmed }) {
  const styling = `
    .sun-body {
      position: absolute;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: transparent;
      transform: translate(-50%, -50%);
      cursor: pointer;
      z-index: 10;
      transition: filter 0.3s ease, opacity 0.3s ease;
      opacity: ${isDimmed ? 0.35 : 1};
    }
  `;

  return (
    <>
      <style>{styling}</style>
      <div
        id="sun"
        className="sun-body"
        onClick={onClick}
        title="Open Guide"
      >
        <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
          <ShaderSun quality="auto" intensity={1.08} />
        </div>
      </div>
    </>
  );
}
