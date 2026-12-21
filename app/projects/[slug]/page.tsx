import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CoverImage from "@/components/CoverImage";
import ProjectPreview from "@/components/ProjectPreview";
import Reveal from "@/components/Reveal";
import { projects } from "@/lib/data";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  return { title: projects.find((p) => p.slug === slug)?.title ?? "Project" };
}

// ---- inline-embed helpers: keep visitors on the site ----
function youTubeId(href: string) {
  return href.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{6,})/)?.[1] ?? null;
}
function slidesEmbedUrl(href: string) {
  const id = href.match(/docs\.google\.com\/presentation\/d\/([\w-]+)/)?.[1];
  return id ? `https://docs.google.com/presentation/d/${id}/embed?start=false&loop=false` : null;
}
const isPdf = (href: string) => href.toLowerCase().endsWith(".pdf");

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const study = project.study;

  const external = [
    ...(project.live ? [{ label: "Live site", href: project.live }] : []),
    ...(project.source ? [{ label: "Source", href: project.source }] : []),
    ...(project.links ?? []),
  ];
  type Embed = { label: string; kind: "video" | "slides" | "pdf"; src: string; href: string };
  const embeds = (project.links ?? []).flatMap((l): Embed[] => {
    const yt = youTubeId(l.href);
    if (yt) return [{ label: l.label, kind: "video", src: `https://www.youtube-nocookie.com/embed/${yt}`, href: l.href }];
    const slides = slidesEmbedUrl(l.href);
    if (slides) return [{ label: l.label, kind: "slides", src: slides, href: l.href }];
    if (isPdf(l.href)) return [{ label: l.label, kind: "pdf", src: l.href, href: l.href }];
    return [];
  });
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="mx-auto max-w-6xl px-6 pt-32 pb-24 md:pt-36">
      <Reveal>
        <Link
          href="/projects"
          className="link-sweep font-mono text-xs tracking-[0.18em] text-muted uppercase transition-colors hover:text-foreground"
        >
          ← All projects
        </Link>

        <h1 className="mt-12 max-w-4xl text-5xl font-light tracking-tight md:text-7xl">{project.title}</h1>

        {/* facts at a glance */}
        <dl className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-[1fr_1fr_1.4fr]">
          {project.year && (
            <div>
              <dt className="label">Year</dt>
              <dd className="mt-3 text-lg">{project.year}</dd>
            </div>
          )}
          <div>
            <dt className="label">Type</dt>
            <dd className="mt-3 text-lg lowercase">{project.tags.join(" · ")}</dd>
          </div>
          <div>
            <dt className="label">Stack</dt>
            <dd className="mt-3 text-lg leading-relaxed">{project.tech.join(" · ")}</dd>
          </div>
          {project.collaborators && project.collaborators.length > 0 && (
            <div className="sm:col-span-3">
              <dt className="label">With</dt>
              <dd className="mt-3 text-lg leading-relaxed">{project.collaborators.join(" · ")}</dd>
            </div>
          )}
        </dl>

        {external.length > 0 && (
          <div className="mt-10">
            <p className="label">Links</p>
            <ul className="mt-3 flex flex-col items-start gap-3">
              {external.map((l) => (
                <li key={l.label + l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block border-b border-line pb-1 text-lg tracking-wide text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>

      <Reveal delay={0.1}>
        <div className="card-glow relative mt-14 aspect-[16/9] overflow-hidden rounded-2xl">
          <ProjectPreview project={project} sizes="(min-width: 1152px) 1104px, 100vw" />
          {study && (
            <>
              <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" />
              <p className="absolute right-6 bottom-6 left-6 text-2xl font-light tracking-wide text-white md:right-10 md:bottom-9 md:left-10 md:text-4xl">
                {study.tagline}
              </p>
            </>
          )}
        </div>
      </Reveal>

      <Reveal>
        <p className="mt-12 max-w-3xl text-xl leading-relaxed md:text-2xl">{study?.lead ?? project.description}</p>
      </Reveal>

      {study?.stats && study.stats.length > 0 && (
        <Reveal>
          <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 border-y border-line py-10 md:grid-cols-4">
            {study.stats.map((st) => (
              <div key={st.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-sm text-muted">{st.label}</dt>
                <dd className="text-4xl font-light tracking-tight md:text-5xl">{st.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      )}

      {study?.sections.map((sec) => (
        <Reveal key={sec.heading}>
          <section className="mt-20">
            <h2 className="text-2xl font-light tracking-tight md:text-3xl">{sec.heading}</h2>
            <div className="mt-5 max-w-3xl space-y-4 text-lg leading-relaxed text-muted">
              {sec.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
            {sec.code && (
              <pre className="mt-6 max-w-3xl overflow-x-auto rounded-2xl border border-line bg-surface p-5 font-mono text-[13px] leading-relaxed text-foreground/85">
                <code>{sec.code}</code>
              </pre>
            )}
            {sec.images && sec.images.length > 0 && (
              <div className={`mt-8 grid items-start gap-6 ${sec.images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {sec.images.map((img, i) => (
                  <figure key={i}>
                    {img.src && img.w && img.h ? (
                      // a chart, table or drawing: shown whole, on white (or dark)
                      <div
                        className={`overflow-hidden rounded-2xl ${
                          img.dark ? "border border-line bg-[#0b0b0c] p-1" : "bg-white p-4 md:p-6"
                        }`}
                        // never stretch a small figure past its own size
                        style={{ maxWidth: img.w + 48 }}
                      >
                        <Image
                          src={img.src}
                          alt={img.caption ?? `${project.title}: ${sec.heading}`}
                          width={img.w}
                          height={img.h}
                          sizes="(min-width: 1152px) 1056px, 100vw"
                          className="h-auto w-full"
                        />
                      </div>
                    ) : img.src ? (
                      <div className="card-glow relative aspect-[16/10] overflow-hidden rounded-2xl">
                        <CoverImage src={img.src} alt={img.caption ?? `${project.title}: ${sec.heading}`} sizes="(min-width: 768px) 50vw, 100vw" />
                      </div>
                    ) : (
                      <div
                        className={`flex items-center justify-center rounded-2xl border border-dashed border-line bg-surface font-mono text-xs tracking-[0.25em] text-muted/70 uppercase ${
                          sec.images!.length > 1 ? "aspect-[16/10]" : "aspect-[16/8]"
                        }`}
                      >
                        Placeholder image
                      </div>
                    )}
                    {img.caption && <figcaption className="mt-3 text-sm text-muted">{img.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      ))}

      {project.gallery && project.gallery.length > 0 && (
        <Reveal>
          <div className={`mt-16 grid gap-6 ${project.gallery.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {project.gallery.map((src, i) => (
              <div key={src} className="card-glow relative aspect-[16/10] overflow-hidden rounded-2xl">
                <CoverImage src={src} alt={`${project.title} — image ${i + 2}`} sizes="(min-width: 768px) 50vw, 100vw" />
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {embeds.map((e) => (
        <Reveal key={e.src}>
          <div className="mt-16">
            <div className="mb-4 flex items-baseline justify-between">
              <p className="label">{e.label}</p>
              <a
                href={e.href}
                target="_blank"
                rel="noreferrer"
                className="link-sweep font-mono text-[10px] tracking-[0.2em] text-muted uppercase hover:text-foreground"
              >
                open ↗
              </a>
            </div>
            <iframe
              src={e.src}
              title={e.label}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className={`w-full border border-line bg-surface ${e.kind === "pdf" ? "h-[75vh]" : "aspect-video"}`}
            />
          </div>
        </Reveal>
      ))}

      <div className="mt-20 grid grid-cols-2 border-t border-line pt-8 font-mono text-xs tracking-[0.18em] uppercase">
        <Link href={`/projects/${prev.slug}`} className="link-sweep text-muted transition-colors hover:text-foreground">
          ← {prev.title}
        </Link>
        <Link href={`/projects/${next.slug}`} className="link-sweep justify-self-end text-right text-muted transition-colors hover:text-foreground">
          {next.title} →
        </Link>
      </div>
    </main>
  );
}
