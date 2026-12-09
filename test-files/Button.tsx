import { useState, type ReactNode } from "react";
import clsx from "clsx";

interface ButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary";
  onClick?: () => void;
}

const colorVariants = {
  primary: "bg-blue-600 hover:bg-blue-500",
  secondary: "bg-red-600 hover:bg-red-500",
} as const;

export function Button({ children, variant = "primary", onClick }: ButtonProps) {
  const [count, setCount] = useState(0);

  return (
    <button
      type="button"
      className={clsx("rounded-md px-3 py-2 text-sm font-semibold", colorVariants[variant])}
      onClick={() => {
        setCount((c) => c + 1);
        onClick?.();
      }}
    >
      {children} ({count})
    </button>
  );
}

export default function People({ people }: { people: { name: string; email: string }[] }) {
  return (
    <ul role="list" className="divide-y divide-gray-100">
      {people.map((person) => (
        <li key={person.email} className="flex py-4">
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-medium text-gray-900">{person.name}</p>
            <p className="truncate text-sm text-gray-500">{person.email}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
