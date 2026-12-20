import { formatDate, type NoteMeta } from "@/lib/notes";
import { FIGURES } from "./figures/AgentAnatomy";
import { Icon } from "./Icon";

export function NoteCard({ note }: { note: NoteMeta }) {
  const Cover = note.cover ? FIGURES[note.cover] : undefined;
  return (
    <a className={`ncard frame notch-2 ${Cover ? "" : "ncard--plain"}`} href={`/notes/${note.slug}`}>
      <div className="frame-in notch-2 ncard-in">
        {Cover ? (
          <div className="ncard-vis" aria-hidden="true">
            <Cover markers={false} />
          </div>
        ) : null}
        <div className="ncard-body">
          <p className="ncard-meta">
            <time dateTime={note.date}>{formatDate(note.date)}</time>, {note.minutes} min read
          </p>
          <h3 className="ncard-title">{note.title}</h3>
          <p className="ncard-sum">{note.summary}</p>
          <span className="ncard-go">
            read the note <Icon name="right" />
          </span>
        </div>
      </div>
    </a>
  );
}

/** The home-page section: the newest notes, with a link to all of them once there are more. */
export function Notes({ notes }: { notes: NoteMeta[] }) {
  if (!notes.length) return null;
  const shown = notes.slice(0, 3);
  return (
    <section id="notes" className="section" aria-labelledby="notes-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="notes-title" className="h2">
            notes.
          </h2>
          <p className="lede">how i think about agents and the systems around them. longer than a readme, shorter than a paper.</p>
        </div>
        <ul className="nlist">
          {shown.map((n) => (
            <li key={n.slug}>
              <NoteCard note={n} />
            </li>
          ))}
        </ul>
        {notes.length > shown.length ? (
          <p className="nmore">
            <a className="textlink" href="/notes">
              all {notes.length} notes <Icon name="right" />
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
