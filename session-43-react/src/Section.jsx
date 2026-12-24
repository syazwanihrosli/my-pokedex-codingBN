export default function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-center">{title}</h2>
      {children}
    </section>
  );
}
