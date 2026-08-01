import { stats } from "@/data/mockData";

export default function StatsSection() {
  return (
    <section className="stats">
      {stats.map((stat) => (
        <article key={stat.id}>
          <strong>{stat.value}</strong>
          <span>{stat.label}</span>
        </article>
      ))}
    </section>
  );
}