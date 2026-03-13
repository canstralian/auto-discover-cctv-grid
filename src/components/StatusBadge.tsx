type Props = Readonly<{ status: string }>;

export default function StatusBadge({ status }: Props) {
  return <span className={`badge badge-${status}`}>{status.replaceAll("_", " ")}</span>;
}
