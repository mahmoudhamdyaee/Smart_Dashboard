import { Label } from "@/components/ui/label";

export default function CommonLabel({ label, htmlFor, error, children }) {
  return (
    <>
      <Label htmlFor={htmlFor} className={error ? "text-red-600" : ""}>
        {label} {error && "*"}
      </Label>
      {children}
      {error && (
        <Label htmlFor={htmlFor} className="text-red-600 mt-2">
          {error}
        </Label>
      )}
    </>
  );
}
