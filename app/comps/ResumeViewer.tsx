import '../stylesheets/page.css';

const RESUME_PATH = '/Dean_Ramirez_Resume.pdf';

export default function ResumeViewer() {
  return (
    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', overflow: 'hidden' }}>
      {/* Browsers that can't show PDFs inline (most phones) get the fallback link instead */}
      <object
        data={`${RESUME_PATH}#view=FitH`}
        type="application/pdf"
        aria-label="Resume"
        style={{
          flex: 1,
          width: '100%',
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.15)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        }}
      >
        <p style={{ textAlign: 'center' }}>
          Your browser can&apos;t display the PDF here.{' '}
          <a href={RESUME_PATH} target="_blank" rel="noopener noreferrer">Open the resume</a>
        </p>
      </object>
      <a
        href={RESUME_PATH}
        download="Dean_Ramirez_Resume.pdf"
        className="resume-download-btn"
        style={{ alignSelf: 'center' }}
      >
        ⬇ Download Resume
      </a>
    </div>
  );
}
