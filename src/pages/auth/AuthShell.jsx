export default function AuthShell({ title, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="panel">
        <h1 className="mb-5 text-2xl">{title}</h1>
        {children}
      </div>
    </div>
  );
}
