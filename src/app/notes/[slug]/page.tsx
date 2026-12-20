import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav, SmoothScroll } from "@/components/Chrome";
import { Footer } from "@/components/Sections";
import { NoteBody } from "@/components/NoteBody";
import { NoteCard } from "@/components/Notes";
import { Icon } from "@/components/Icon";
import { allNotes, formatDate, getNote, noteSlugs } from "@/lib/notes";

export const dynamicParams = false;

export function generateStaticParams() {
  return noteSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return {};
  return {
    title: `${note.title.replace(/\.$/, "")}, a note by jhan modi`,
    description: note.summary,
    openGraph: { title: note.title, description: note.summary, type: "article", publishedTime: note.date },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();
  const others = allNotes().filter((n) => n.slug !== slug).slice(0, 2);

  return (
    <>
      <SmoothScroll />
      <Nav base="/" />
      <main id="top" className="note-page">
        <article className="wrap note">
          <header className="note-head">
            <p className="note-crumb">
              <a className="textlink" href="/notes">
                <Icon name="right" className="icon--flip" /> all notes
              </a>
            </p>
            <h1 className="note-title">{note.title}</h1>
            <p className="note-meta">
              <time dateTime={note.date}>{formatDate(note.date)}</time>, {note.minutes} min read
            </p>
            <p className="note-summary">{note.summary}</p>
          </header>
          <div className="note-body">
            <NoteBody blocks={note.blocks} />
          </div>
          <footer className="note-end">
            <p className="note-sign">thanks for reading. if this is how you think about agents too, i&apos;d like to hear from you.</p>
            <div className="note-end-links">
              <a className="btn btn--solid frame notch-2" href="/#contact">
                <span className="frame-in notch-2">
                  say hi <Icon name="right" />
                </span>
              </a>
              <a className="textlink" href="/#projects">
                see the projects <Icon name="right" />
              </a>
            </div>
          </footer>
        </article>
        {others.length ? (
          <section className="section section--alt note-more" aria-labelledby="more-title">
            <div className="wrap">
              <h2 id="more-title" className="h3">
                more notes
              </h2>
              <ul className="nlist">
                {others.map((n) => (
                  <li key={n.slug}>
                    <NoteCard note={n} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
