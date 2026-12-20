import { Loader, Nav, SmoothScroll } from "@/components/Chrome";
import { Contact, Experience, Footer, Hero, Ticker } from "@/components/Sections";
import { Projects, Shelf } from "@/components/Projects";
import { HowIWork } from "@/components/HowIWork";
import { KnowledgeGraph } from "@/components/KnowledgeGraph";
import { Notes } from "@/components/Notes";
import { allNotes } from "@/lib/notes";

export default function Home() {
  return (
    <>
      <a className="skip" href="#projects">
        skip to projects
      </a>
      <Loader />
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <Projects />
        <Shelf />
        <Experience />
        <HowIWork />
        <KnowledgeGraph />
        <Notes notes={allNotes()} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
