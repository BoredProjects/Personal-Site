import '../stylesheets/directory.css';
import { SECTIONS, type Section } from '../sections';
import { CONTACT_LINKS } from '../lib/contact';

interface DirectoryProps {
  current: Section; // the open section, marked in the menu
  updateSelection: (section: Section) => void;
}

export default function Directory({ current, updateSelection }: DirectoryProps) {
  return (
    <div className='directory-container'>
      <div className='sections-container'>
        <header className='intro'>
          <h1 className='intro-name'>Dean Ramirez</h1>
          <p className='intro-title'>Full Stack &amp; ERP Developer</p>
          <p className='intro-focus'>Data conversion · Integrations · Reporting · SQL</p>
        </header>

        <nav className='content-list-container' aria-label='Sections'>
          <ul className='content-list'>
            {SECTIONS.map((section) => (
              <li key={section.title} className='content-item'>
                <button
                  className='page-button'
                  aria-current={section.title === current.title ? 'true' : undefined}
                  data-umami-event='Section viewed'
                  data-umami-event-section={section.title}
                  onClick={() => updateSelection(section)}
                >
                  {section.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <footer className='contact'>
          <a
            className='contact-resume'
            href='/resume/download'
            download='Dean_Ramirez_Resume.pdf'
          >
            ⬇ Download Resume
          </a>
          <ul className='contact-links'>
            {CONTACT_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel='noopener noreferrer'
                  data-umami-event='Contact clicked'
                  data-umami-event-type={link.label}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </div>
  );
}
