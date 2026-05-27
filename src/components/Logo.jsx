export default function Logo({ name = 'Bella Vista' }) {
  return (
    <a href="#home" className="logo" aria-label={`${name} home`}>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" />
          <path
            d="M14 30c2-8 6-12 10-12s8 4 10 12M18 22h12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="16" r="3" fill="currentColor" />
        </svg>
      </span>
      <span className="logo-text">
        <span className="logo-name">{name}</span>
        <span className="logo-tag">RESTAURANT</span>
      </span>
    </a>
  )
}
