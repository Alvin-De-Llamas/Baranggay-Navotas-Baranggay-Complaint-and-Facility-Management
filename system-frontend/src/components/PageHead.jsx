export default function PageHead({ title, subtitle }) {
  return (
    <section className="pagehead">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </section>
  );
}
