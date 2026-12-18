import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface LoginPasswordInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function LoginPasswordInput({ value, onChange }: LoginPasswordInputProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium"
        style={{ fontFamily: 'Poppins', color: '#4c4c4c' }}
      >
        Password
      </label>
      <div className="relative">
        <input
          id={id}
          name="password"
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          className="h-12 w-full rounded-lg border border-[#e3e3e3] py-3 pl-4 pr-14 transition-colors focus:outline-none focus:ring-2 focus:ring-[#f30100]/20"
          style={{ fontFamily: 'Poppins' }}
        />
        <button
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-1 my-1 flex w-10 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f30100]"
        >
          <Icon aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
