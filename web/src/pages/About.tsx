import { Link } from 'react-router-dom'

const steps = [
  { title: 'Create your profile', text: 'Sign up and list the skills you can teach and the skills you want to learn.' },
  { title: 'Swipe to find partners', text: 'We rank people by how well your skills fit, and show you exactly what each of you could offer.' },
  { title: 'Match', text: 'When two people swipe right on each other, it’s a match, and you can see each other’s contact.' },
  { title: 'Swap skills', text: 'Get in touch, agree on a time, and teach each other. Everyone is both a teacher and a student.' },
]

const faqs = [
  { q: 'Does it cost anything?', a: 'No. SkillSwap is a free exchange: your time and knowledge are the currency.' },
  { q: 'Who can see my email?', a: 'Only people you have matched with. It is never shown on your public profile or in Discover.' },
  { q: 'What if I am a beginner?', a: 'Pick skills you can comfortably explain to someone starting out. Everyone knows something worth teaching.' },
]

export default function About() {
  return (
    <div className="page max-w-3xl">
      <h1 className="page-title">About SkillSwap</h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
        SkillSwap is a peer-to-peer platform where everyone is both a teacher and a student. You share what you know, learn what you want, and nobody pays a fee. It’s just people learning from each other.
      </p>

      <h2 className="mt-12 text-2xl font-bold">How it works</h2>
      <ol className="mt-6 space-y-4">
        {steps.map((s, i) => (
          <li key={s.title} className="card flex gap-4 p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 font-extrabold text-white">{i + 1}</span>
            <div>
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1 text-slate-600 dark:text-slate-400">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-2xl font-bold">Questions</h2>
      <dl className="mt-6 space-y-5">
        {faqs.map((f) => (
          <div key={f.q}>
            <dt className="font-semibold">{f.q}</dt>
            <dd className="mt-1 text-slate-600 dark:text-slate-400">{f.a}</dd>
          </div>
        ))}
      </dl>

      <Link to="/register" className="btn-primary btn-lg mt-10">Get started</Link>
    </div>
  )
}
