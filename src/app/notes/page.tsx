import type { Metadata } from "next";
import { Nav, SmoothScroll } from "@/components/Chrome";
import { Footer } from "@/components/Sections";
import { NoteCard } from "@/components/Notes";
import { allNotes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "notes, by jhan modi",
  description: "how jhan modi thinks about ai agents and the systems around them.",
};

export default function NotesIndex() {
  const notes = allNotes();
  return (
    <>
      <SmoothScroll />
      <Nav base="/" />
      <main id="top" className="note-page">
        <section className="wrap notes-index" aria-labelledby="notes-title">
          <div className="section-head">
            <h1 id="notes-title" className="h2">
              notes.
            </h1>
            <p className="lede">how i think about agents and the systems around them. longer than a readme, shorter than a paper.</p>
          </div>
          <ul className="nlist">
            {notes.map((n) => (
              <li key={n.slug}>
                <NoteCard note={n} />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
