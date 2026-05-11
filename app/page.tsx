import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import CodeLifeWithHarsh from "@/components/CodeLifeWithHarsh";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Connect from "@/components/Connect";

export default function Home() {
  return (
    <main>
      <Hero />
      <Stats />
      <CodeLifeWithHarsh />
      <About />
      <Projects />
      <Skills />
      <Connect />
    </main>
  );
}
