type AlertProps = {
  message: string;
};

export function Alert({ message }: AlertProps) {
  if (!message) return null;

  return <div className="alert error">{message}</div>;
}
