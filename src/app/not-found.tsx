import Link from "next/link";
export default function NotFound() {
  return (<><h1>No box here</h1><p><Link href="/" prefetch={false}>Pick a box to rip</Link>.</p></>);
}
