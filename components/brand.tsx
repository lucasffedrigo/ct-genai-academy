import { GraduationCap } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark"><GraduationCap aria-hidden="true" size={23} /></span>
      <span>CT-GenAI <small>ACADEMY</small></span>
    </Link>
  );
}
