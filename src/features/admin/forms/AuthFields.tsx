"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { IconButton } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import type { FieldErrors } from "@/lib/validation";

interface FormState<Name extends string> {
  values: Record<Name, string>;
  errors: FieldErrors;
  setValue: (name: Name, value: string) => void;
}

type Props<Name extends string> = Omit<InputHTMLAttributes<HTMLInputElement>, "form" | "name"> & {
  form: FormState<Name>;
  name: NoInfer<Name>;
  label: string;
  help?: string;
};

export function TextField<Name extends string>({ form, name, label, help, className = "", ...input }: Props<Name>) {
  const id = useId();
  return (
    <FormField id={id} label={label} required help={help} error={form.errors[name]}>
      {(props) => (
        <input
          {...props}
          {...input}
          name={name}
          required
          value={form.values[name]}
          onChange={(event) => form.setValue(name, event.target.value)}
          className={`field ${className}`}
        />
      )}
    </FormField>
  );
}

export function PasswordField<Name extends string>(props: Props<Name>) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <TextField {...props} type={visible ? "text" : "password"} maxLength={128} className="pr-12!" />
      <IconButton
        icon="eye"
        label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="absolute top-8 right-1.5 text-muted"
      />
    </div>
  );
}
