import { Input } from "@components/ui/input";
import { Field, FieldError } from "@components/ui/field";
import { useFieldContext } from "@hooks/use-field-context";

interface FormInputProps {
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
}

function FormInput({
  type = "text",
  placeholder,
  disabled,
  autoComplete = "off",
}: FormInputProps) {
  const field = useFieldContext<string>();

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid} data-disabled={disabled}>
      <Input
        id={field.name}
        name={field.name}
        type={type}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
      />
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

export default FormInput;
