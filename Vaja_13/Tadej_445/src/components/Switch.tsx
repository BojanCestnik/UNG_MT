type SwitchProps = {
  checked: boolean;
  label: string;
  onChange: () => void;
};

function Switch({ checked, label, onChange }: SwitchProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className="flex min-h-11 min-w-14 items-center justify-center"
    >
      <span
        className={`flex h-7 w-12 items-center rounded-full p-0.5 ${
          checked ? "justify-end bg-accent" : "justify-start bg-gray-300"
        }`}
      >
        <span className="h-6 w-6 rounded-full bg-white" />
      </span>
    </button>
  );
}

export default Switch;
