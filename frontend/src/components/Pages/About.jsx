import { Link } from 'react-router-dom'
import PageHeading from '../utils/PageHeading'

const steps = [
    { title: '1. Create your profile', text: 'Sign up and list the skills you can teach and the skills you want to learn.' },
    { title: '2. Swipe to find partners', text: 'We show you people who can teach what you want to learn. Swipe right to connect, left to pass.' },
    { title: '3. Match', text: 'When two people swipe right on each other, it is a match, and you both get notified.' },
    { title: '4. Swap skills', text: 'Open your Matches, get in touch, and agree on a time to teach each other.' },
]

export default function About() {
    return (
        <div className="flex flex-col items-center px-4 my-5 text-gray-900 dark:text-white">
            <PageHeading>About SkillSwap</PageHeading>
            <p className="max-w-2xl text-center text-lg text-gray-700 dark:text-gray-300 mb-8">
                SkillSwap is a peer-to-peer platform where everyone is both a teacher and a student.
                You share what you know, learn what you want, and nobody pays a fee. It is just people learning from each other.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 max-w-3xl w-full">
                {steps.map(s => (
                    <div key={s.title} className="border-2 border-blue-600 dark:border-blue-500 rounded-lg bg-slate-200 dark:bg-gray-900 p-5">
                        <h2 className="text-xl font-bold mb-2">{s.title}</h2>
                        <p className="text-gray-700 dark:text-gray-300">{s.text}</p>
                    </div>
                ))}
            </div>
            <Link to="/user/register" className="mt-8 px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">
                Get started
            </Link>
        </div>
    )
}
