export default function ToggleSwitch({ label, checked, onClick }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={onClick}
      className="flex h-8 min-w-10 cursor-pointer items-center justify-end rounded-md focus-visible:outline focus-visible:outline-gold-light"
    >
      <span className={`relative block h-5 w-9 rounded-full border border-wood-border transition-colors ${checked ? 'bg-gold' : 'bg-wood-dark'}`}>
        <span className={`absolute top-0.5 left-0.5 size-3.5 rounded-full shadow transition-transform ${checked ? 'translate-x-4 bg-wood-dark' : 'bg-gold-muted'}`} />
      </span>
    </button>
  )
}
