import '../stylesheets/page.css';
import '../stylesheets/directory.css'; // the download button's style
import { RESUME_PATH } from '../lib/resume';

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
          minHeight: '70svh', // keeps it visible when the panels stack on phones
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.15)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        }}
      >
        <p style={{ textAlign: 'center' }}>
          Your browser can&apos;t display the PDF here.{' '}
          <a href="/resume/open" target="_blank" rel="noopener noreferrer">Open the resume</a>
        </p>
      </object>
      <a
        // Goes through /resume/download so the server can count it
        href="/resume/download"
        download="Dean_Ramirez_Resume.pdf"
        className="resume-download-btn"
        style={{ alignSelf: 'center' }}
      >
        ⬇ Download Resume
      </a>
    </div>
  );
}
