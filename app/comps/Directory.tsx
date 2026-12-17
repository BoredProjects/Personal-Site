import '../stylesheets/directory.css';
import { SECTIONS, type Section } from '../sections';

interface DirectoryProps {
  updateSelection: (section: Section) => void;
}

export default function Directory({ updateSelection }: DirectoryProps) {
  return (
    <div className='directory-container'>
      <div className='sections-container'>
        <div className='content-list-container'>
          <ul className='content-list'>
            {SECTIONS.map((section) => (
              <li key={section.title} className='content-item'>
                <button
                  className='page-button'
                  data-umami-event='Section viewed'
                  data-umami-event-section={section.title}
                  onClick={() => updateSelection(section)}
                >
                  {section.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className='chatbot-container'>
        </div>
      </div>
    </div>
  );
}
